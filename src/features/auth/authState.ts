import type { Session, User, SupabaseClient } from '@supabase/supabase-js';

export interface AuthState {
  user: User | null;
  session: Session | null;
  isAdmin: boolean;
  isLoading: boolean;
}

export const signedOutState: AuthState = {
  user: null, session: null, isAdmin: false, isLoading: false,
};

// One subscription per application; late responses cannot restore a previous user's role.
// A settled user must never be downgraded to loading/non-admin by a repeat auth
// event (TOKEN_REFRESHED, storage sync from the preview iframe, focus recovery):
// RequireAdmin would unmount the whole admin (and its preview iframe), remount
// it after the role re-check, and the remounted iframe would trigger the next
// auth event — an endless reload loop.
export function observeAuth(
  auth: Pick<SupabaseClient['auth'], 'getSession' | 'onAuthStateChange'>,
  readAdminRole: (userId: string) => Promise<boolean>,
  publish: (state: AuthState) => void,
) {
  let active = true;
  let revision = 0;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let settledUserId: string | null = null;
  let settledAdmin = false;
  let lastToken: string | null = null;

  function apply(session: Session | null) {
    if (!session) {
      revision += 1;
      settledUserId = null;
      settledAdmin = false;
      lastToken = null;
      publish(signedOutState);
      return;
    }
    const token = session.access_token ?? null;
    // Exact duplicate event for the settled user: nothing changed, stay put.
    if (session.user.id === settledUserId && token === lastToken) return;
    lastToken = token;
    const current = ++revision;
    const sameUser = session.user.id === settledUserId;
    if (sameUser) {
      // Keep the settled role on screen; revalidate quietly in the background
      // and publish only if the role actually changed.
      publish({ session, user: session.user, isAdmin: settledAdmin, isLoading: false });
    } else {
      publish({ session, user: session.user, isAdmin: false, isLoading: true });
    }
    // Supabase auth callbacks must return before another authenticated API operation.
    const timer = setTimeout(async () => {
      timers.delete(timer);
      if (!active || current !== revision) return;
      let isAdmin = false;
      try { isAdmin = await readAdminRole(session.user.id); } catch { /* deny by default */ }
      if (!active || current !== revision) return;
      const changed = !sameUser || isAdmin !== settledAdmin;
      settledUserId = session.user.id;
      settledAdmin = isAdmin;
      if (changed) {
        publish({ session, user: session.user, isAdmin, isLoading: false });
      }
    }, 0);
    timers.add(timer);
  }

  const { data: { subscription } } = auth.onAuthStateChange((_event, session) => {
    if (active) apply(session);
  });
  const initialRevision = revision;
  void auth.getSession().then(({ data: { session }, error }) => {
    if (active && revision === initialRevision) apply(error ? null : session);
  }).catch(() => {
    if (active && revision === initialRevision) apply(null);
  });

  return () => {
    active = false;
    for (const timer of timers) clearTimeout(timer);
    subscription.unsubscribe();
  };
}
