import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  mergeHomepageContent,
  type HomepageContent,
} from './homepageContent';

export const HOMEPAGE_SECTION_KEY = 'homepage';
export const SITE_MEDIA_BUCKET = 'site-media';

// Tables/RPCs from the Phase 1 admin migration are not in generated types yet.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export async function fetchPublishedHomepage(): Promise<HomepageContent> {
  const { data, error } = await db
    .from('site_content')
    .select('content')
    .eq('section_key', HOMEPAGE_SECTION_KEY)
    .maybeSingle();
  if (error || !data) return DEFAULT_HOMEPAGE_CONTENT;
  return mergeHomepageContent(data.content);
}

export async function fetchDraftHomepage(): Promise<HomepageContent | null> {
  const { data, error } = await db
    .from('site_content_drafts')
    .select('draft_content')
    .eq('section_key', HOMEPAGE_SECTION_KEY)
    .maybeSingle();
  if (error || !data) return null;
  return mergeHomepageContent(data.draft_content);
}

export async function saveHomepageDraft(content: HomepageContent): Promise<void> {
  const { data: auth } = await supabase.auth.getUser();
  const { error } = await db.from('site_content_drafts').upsert({
    section_key: HOMEPAGE_SECTION_KEY,
    draft_content: content,
    updated_by: auth.user?.id ?? null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function publishHomepageDraft(): Promise<void> {
  const { error } = await db.rpc('publish_site_content', { p_section_key: HOMEPAGE_SECTION_KEY });
  if (error) throw new Error(error.message);
}

export async function revertHomepage(): Promise<void> {
  const { error } = await db.rpc('revert_site_content', { p_section_key: HOMEPAGE_SECTION_KEY });
  if (error) throw new Error(error.message);
}

export interface SiteMediaItem { name: string; url: string; updatedAt: string | null }

export async function listSiteMedia(): Promise<SiteMediaItem[]> {
  const { data, error } = await supabase.storage
    .from(SITE_MEDIA_BUCKET)
    .list('', { limit: 200, sortBy: { column: 'updated_at', order: 'desc' } });
  if (error) throw new Error(error.message);
  return (data ?? [])
    .filter((f) => f.name && !f.name.startsWith('.'))
    .map((f) => ({
      name: f.name,
      url: supabase.storage.from(SITE_MEDIA_BUCKET).getPublicUrl(f.name).data.publicUrl,
      updatedAt: f.updated_at ?? null,
    }));
}

async function compressToWebp(file: File, maxSide = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.85));
  return blob ?? file;
}

export async function uploadSiteMedia(file: File): Promise<SiteMediaItem> {
  const blob = await compressToWebp(file).catch(() => file);
  const isWebp = blob.type === 'image/webp';
  const base = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-').slice(0, 60) || 'image';
  const name = `${Date.now()}-${base}.${isWebp ? 'webp' : (file.name.split('.').pop() || 'img')}`;
  const { error } = await supabase.storage
    .from(SITE_MEDIA_BUCKET)
    .upload(name, blob, { contentType: blob.type || file.type, upsert: false });
  if (error) throw new Error(error.message);
  return {
    name,
    url: supabase.storage.from(SITE_MEDIA_BUCKET).getPublicUrl(name).data.publicUrl,
    updatedAt: new Date().toISOString(),
  };
}

export async function deleteSiteMedia(name: string): Promise<void> {
  const { error } = await supabase.storage.from(SITE_MEDIA_BUCKET).remove([name]);
  if (error) throw new Error(error.message);
}

/**
 * Render defaults immediately (identical to seeded DB content, so no CLS),
 * then swap in published content only when it actually differs.
 * `previewDraft` is honoured only for a signed-in admin/operator (RLS enforces).
 */
export function useHomepageContent(previewDraft = false): HomepageContent {
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const next = previewDraft
          ? (await fetchDraftHomepage()) ?? (await fetchPublishedHomepage())
          : await fetchPublishedHomepage();
        if (!cancelled && JSON.stringify(next) !== JSON.stringify(DEFAULT_HOMEPAGE_CONTENT)) {
          setContent(next);
        }
      } catch {
        /* keep defaults */
      }
    })();
    return () => { cancelled = true; };
  }, [previewDraft]);
  return content;
}
