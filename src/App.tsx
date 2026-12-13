import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import { useCart } from "@/hooks/useCart";
import { RequireAdmin } from "@/features/auth/RequireAdmin";
import { AuthProvider } from "@/contexts/AuthProvider";
import Index from "./pages/Index";

const Stories = lazy(() => import("./pages/Stories"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const MerchStore = lazy(() => import("./pages/MerchStore"));
const MerchDetail = lazy(() => import("./pages/MerchDetail"));
const SchoolsPortal = lazy(() => import("./pages/SchoolsPortal"));
const GiftClub = lazy(() => import("./pages/GiftClub"));
const TrackOrder = lazy(() => import("./pages/TrackOrder"));
const Auth = lazy(() => import("./pages/Auth"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PrivacyPage = lazy(() => import("./pages/PolicyPages").then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import("./pages/PolicyPages").then((m) => ({ default: m.TermsPage })));
const RefundPage = lazy(() => import("./pages/PolicyPages").then((m) => ({ default: m.RefundPage })));
const ShippingPage = lazy(() => import("./pages/PolicyPages").then((m) => ({ default: m.ShippingPage })));
const ContactPage = lazy(() => import("./pages/PolicyPages").then((m) => ({ default: m.ContactPage })));
const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));
const AdminOrders = lazy(() => import("./pages/admin/AdminOrders"));
const AdminCatalog = lazy(() => import("./pages/admin/AdminCatalog"));
const AdminMerch = lazy(() => import("./pages/admin/AdminMerch"));
const AdminStudio = lazy(() => import("./pages/admin/AdminStudio"));
const AdminBookProduction = lazy(() => import("./pages/admin/AdminBookProduction"));
const NourStory = lazy(() => import("./pages/NourStory"));
const AdminPdfBuilder = lazy(() => import("./pages/admin/AdminPdfBuilder"));
const AdminShowcase = lazy(() => import("./pages/admin/AdminShowcase"));
const AdminGrowth = lazy(() => import("./pages/admin/AdminGrowth"));
const AdminIntegrations = lazy(() => import("./pages/admin/AdminIntegrations"));
const AdminConfig = lazy(() => import("./pages/admin/AdminConfig"));
const NewAdminDashboard = lazy(() => import("./pages/admin/new/NewAdmin").then((m) => ({ default: m.NewAdminDashboard })));
const NewAdminHomepage = lazy(() => import("./pages/admin/new/NewAdmin").then((m) => ({ default: m.NewAdminHomepage })));
const NewAdminMedia = lazy(() => import("./pages/admin/new/NewAdmin").then((m) => ({ default: m.NewAdminMedia })));

const CartDrawer = lazy(() => import("@/components/cart/CartDrawer"));
const GuestCheckoutModal = lazy(() => import("@/components/cart/GuestCheckoutModal"));

// Cart/checkout code loads on first open, not with the landing page.
const CartOverlays = () => {
  const { isOpen, isCheckoutOpen } = useCart();
  const [everOpened, setEverOpened] = useState(false);
  useEffect(() => {
    if (isOpen || isCheckoutOpen) setEverOpened(true);
  }, [isOpen, isCheckoutOpen]);
  if (!everOpened) return null;
  return (
    <Suspense fallback={null}>
      <CartDrawer />
      <GuestCheckoutModal />
    </Suspense>
  );
};

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div role="status" aria-live="polite" className="min-h-screen grid place-items-center px-4 bg-background">
    <div className="glass-card rounded-3xl border border-white/12 px-6 py-5 text-center space-y-2">
      <div aria-hidden="true" className="mx-auto w-10 h-10 rounded-full border-4 border-primary/25 border-t-primary animate-spin motion-reduce:animate-none" />
      <p className="text-sm text-slate-300">جاري التحميل… · Loading…</p>
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <LanguageProvider>
        <TooltipProvider>
          <Sonner />
          <AuthProvider>
            <CartProvider>
              <BrowserRouter>
                <CartOverlays />
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/stories" element={<Stories />} />
                    <Route path="/stories/nour-library-train/read" element={<NourStory />} />
                    <Route path="/products/:id" element={<ProductDetail />} />
                    <Route path="/stories/:id" element={<ProductDetail />} />
                    <Route path="/merch" element={<MerchStore />} />
                    <Route path="/merch/:id" element={<MerchDetail />} />
                    <Route path="/schools" element={<SchoolsPortal />} />
                    <Route path="/club" element={<GiftClub />} />
                    <Route path="/track" element={<TrackOrder />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/refund" element={<RefundPage />} />
                    <Route path="/shipping" element={<ShippingPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route element={<RequireAdmin />}>
                      <Route path="/admin" element={<NewAdminDashboard />} />
                      <Route path="/admin/homepage" element={<NewAdminHomepage />} />
                      <Route path="/admin/media" element={<NewAdminMedia />} />
                      <Route path="/admin/legacy" element={<AdminOverview />} />
                      <Route path="/admin/orders" element={<AdminOrders />} />
                      <Route path="/admin/catalog" element={<AdminCatalog />} />
                      <Route path="/admin/merch" element={<AdminMerch />} />
                      <Route path="/admin/studio" element={<AdminBookProduction />} />
                      <Route path="/admin/studio/advanced" element={<AdminStudio />} />
                      <Route path="/admin/pdf-builder" element={<AdminPdfBuilder />} />
                      <Route path="/admin/showcase" element={<AdminShowcase />} />
                      <Route path="/admin/growth" element={<AdminGrowth />} />
                      <Route path="/admin/integrations" element={<AdminIntegrations />} />
                      <Route path="/admin/config" element={<AdminConfig />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </CartProvider>
          </AuthProvider>
        </TooltipProvider>
      </LanguageProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
