import {
  ShoppingBag,
  Settings,
  Home,
  LogOut,
  Wand2,
  Store,
  LayoutTemplate,
  Images,
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { lockLocalAdmin } from '@/lib/localStore';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

// Grouped pages (catalog/merch/growth/showcase and config/integrations)
// stay reachable via AdminSectionTabs + deep links.
const MENU_ITEMS = [
  {
    url: '/admin',
    icon: Home,
    titleAr: 'الرئيسية',
    titleEn: 'Home',
    match: ['/admin'],
  },
  {
    url: '/admin/orders',
    icon: ShoppingBag,
    titleAr: 'الطلبات',
    titleEn: 'Orders',
    match: ['/admin/orders'],
  },
  {
    url: '/admin/studio',
    icon: Wand2,
    titleAr: 'استوديو القصص',
    titleEn: 'Story Studio',
    match: ['/admin/studio', '/admin/studio/advanced', '/admin/pdf-builder'],
  },
  {
    url: '/admin/catalog',
    icon: Store,
    titleAr: 'المتجر',
    titleEn: 'Store',
    match: ['/admin/catalog', '/admin/merch', '/admin/growth', '/admin/showcase'],
  },
  {
    url: '/admin/homepage',
    icon: LayoutTemplate,
    titleAr: 'محرر الرئيسية',
    titleEn: 'Homepage Editor',
    match: ['/admin/homepage'],
  },
  {
    url: '/admin/media',
    icon: Images,
    titleAr: 'مكتبة الصور',
    titleEn: 'Media Library',
    match: ['/admin/media'],
  },
  {
    url: '/admin/config',
    icon: Settings,
    titleAr: 'الإعدادات',
    titleEn: 'Settings',
    match: ['/admin/config', '/admin/integrations'],
  },
] as const;

export function AdminSidebar() {
  const { user, signOut } = useAuth();
  const { language, isRTL } = useLanguage();
  const isAr = language === 'ar';
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    lockLocalAdmin();
    try {
      await signOut();
    } catch {
      // Ignore if not signed into Supabase
    }
    navigate('/');
  };

  const displayIdentity =
    user?.email || (isAr ? 'مدير الاستوديو' : 'Studio Admin');

  return (
    <Sidebar
      side={isRTL ? 'right' : 'left'}
      className={`${
        isRTL ? 'border-l' : 'border-r'
      } border-white/10 bg-[#090e21]/95 backdrop-blur-xl`}
    >
      <SidebarHeader className="border-b border-white/10 p-4 bg-transparent">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 flex items-center justify-center shadow-[0_0_24px_rgba(0,217,255,0.28)] shrink-0">
            <span className="text-white font-extrabold font-editorial text-base">B</span>
          </div>
          <div className="min-w-0">
            <h2 className="text-white font-bold font-editorial text-sm truncate">
              {isAr ? 'بابل فيرس' : 'Bubbleverse'}
            </h2>
            <p className="text-cyan-300 text-xs font-medium truncate">
              {isAr ? 'لوحة تحكم الاستوديو' : 'Studio Admin Hub'}
            </p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-transparent px-2 py-2 min-h-0 flex-1 overflow-y-auto pb-4">
        <SidebarGroup>
          <SidebarGroupLabel className="text-slate-400 text-xs font-semibold px-3 py-2">
            {isAr ? 'إدارة المتجر والعمليات' : 'Operations'}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {MENU_ITEMS.map((item) => {
                const label = isAr ? item.titleAr : item.titleEn;
                const isActive = (item.match as readonly string[]).includes(location.pathname);
                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        end={item.url === '/admin'}
                        aria-current={isActive ? 'page' : undefined}
                        className={`flex items-center gap-3 px-3.5 py-2.5 min-h-11 text-slate-300 hover:bg-white/5 hover:text-white rounded-2xl transition-all border border-transparent ${
                          isActive
                            ? 'bg-gradient-to-r from-cyan-500/18 via-purple-500/18 to-pink-500/10 text-white border-cyan-400/35 shadow-[0_0_20px_rgba(0,217,255,0.12)]'
                            : ''
                        }`}
                        activeClassName=""
                      >
                        <item.icon className="w-5 h-5 shrink-0 text-cyan-300/90" />
                        <span className="text-sm font-medium truncate">{label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>

      <SidebarFooter className="relative z-10 shrink-0 border-t border-white/10 p-4 bg-[#090e21] space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0 shadow-md">
            <span className="text-white font-bold text-xs">
              {displayIdentity.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate">{displayIdentity}</p>
            <p className="text-slate-400 text-xs truncate">
              {isAr ? 'الوضع المحلي الآمن' : 'Local-First Mode'}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSignOut}
          className="w-full h-11 rounded-full border-white/15 bg-white/5 text-slate-200 hover:bg-red-500/15 hover:text-red-200 hover:border-red-400/40 gap-2"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{isAr ? 'قفل وخروج' : 'Lock & Exit'}</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
