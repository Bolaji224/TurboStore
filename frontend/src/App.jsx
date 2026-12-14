import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { AdminAuthProvider } from './context/AdminAuthContext'
import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import VerifyEmail from './pages/auth/VerifyEmail'
import SocialCallback from './pages/auth/SocialCallback'
import AdminRoute from './components/admin/AdminRoute'
import ActivateAccount from './pages/auth/ActivateAccount'
import Seo from './seo/Seo'
import RouteTracker from './analytics/RouteTracker'
import VirtualNumbers from './pages/public/VirtualNumbers'
import SocialMediaServices from './pages/public/SocialMediaServices'
import { GuidesIndex, GuideArticle } from './pages/public/Guides'
import NotFound from './pages/public/NotFound'

// Signed-in areas are code-split so public, indexable pages ship less JavaScript.
const DashboardLayout = lazy(() => import('./components/layout/DashboardLayout'))
const Overview = lazy(() => import('./pages/dashboard/Overview'))
const BuyNumber = lazy(() => import('./pages/dashboard/BuyNumber'))
const Orders = lazy(() => import('./pages/dashboard/Orders'))
const Wallet = lazy(() => import('./pages/dashboard/Wallet'))
const Transactions = lazy(() => import('./pages/dashboard/Transactions'))
const ApiKeys = lazy(() => import('./pages/dashboard/ApiKeys'))
const Referrals = lazy(() => import('./pages/dashboard/Referrals'))
const Rewards = lazy(() => import('./pages/dashboard/Rewards'))
const Profile = lazy(() => import('./pages/dashboard/Profile'))
const Security = lazy(() => import('./pages/dashboard/Security'))
const Settings = lazy(() => import('./pages/dashboard/Settings'))
const MarketplaceLanding = lazy(() => import('./pages/dashboard/marketplace/MarketplaceLanding'))
const MarketplaceServiceDetail = lazy(() => import('./pages/dashboard/marketplace/MarketplaceServiceDetail'))
const MarketplaceOrders = lazy(() => import('./pages/dashboard/marketplace/MarketplaceOrders'))
const MarketplaceOrderDetail = lazy(() => import('./pages/dashboard/marketplace/MarketplaceOrderDetail'))
const VendorDashboard = lazy(() => import('./pages/dashboard/marketplace/VendorDashboard'))
const VendorApply = lazy(() => import('./pages/dashboard/marketplace/VendorApply'))
const EmailOtp = lazy(() => import('./pages/dashboard/EmailOtp'))
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'))
const AdminUserDetail = lazy(() => import('./pages/admin/AdminUserDetail'))
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'))
const AdminTransactions = lazy(() => import('./pages/admin/AdminTransactions'))
const AdminReferrals = lazy(() => import('./pages/admin/AdminReferrals'))
const AdminReports = lazy(() => import('./pages/admin/AdminReports'))
const AdminProviders = lazy(() => import('./pages/admin/AdminProviders'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'))
const AdminMarketplace = lazy(() => import('./pages/admin/AdminMarketplace'))
const AdminMarketplaceVendors = lazy(() => import('./pages/admin/AdminMarketplaceVendors'))
const AdminMarketplaceServices = lazy(() => import('./pages/admin/AdminMarketplaceServices'))
const AdminMarketplaceOrders = lazy(() => import('./pages/admin/AdminMarketplaceOrders'))
const AdminMarketplaceDisputes = lazy(() => import('./pages/admin/AdminMarketplaceDisputes'))
const AdminMarketplacePayouts = lazy(() => import('./pages/admin/AdminMarketplacePayouts'))
const AdminSupplierReports = lazy(() => import('./pages/admin/AdminSupplierReports'))
const AdminLaunchCampaign = lazy(() => import('./pages/admin/AdminLaunchCampaign'))
const SupplierLogin = lazy(() => import('./pages/supplier/SupplierLogin'))
const SupplierRegister = lazy(() => import('./pages/supplier/SupplierRegister'))

function PageSpinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div style={{ width: 32, height: 32, border: '3px solid #E2E8F0', borderTop: '3px solid #16A34A', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <PageSpinner />
  return user ? children : <Navigate to="/login" replace />
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

/**
 * Providers + routes, without a router. Rendered inside <BrowserRouter> in the
 * browser and inside a <StaticRouter> by src/prerender.jsx at build time.
 */
export function AppRoutes() {
  return (
      <ThemeProvider>
        <AuthProvider>
          <AdminAuthProvider>
            {/* Order matters: Seo sets <title> before RouteTracker sends page_view */}
            <Seo />
            <RouteTracker />
            <Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/virtual-numbers" element={<VirtualNumbers />} />
              <Route path="/social-media-services" element={<SocialMediaServices />} />
              <Route path="/guides" element={<GuidesIndex />} />
              <Route path="/guides/:slug" element={<GuideArticle />} />
              <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
              <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
              <Route path="/reset-password" element={<GuestRoute><ResetPassword /></GuestRoute>} />
              {/* Not a GuestRoute: the link must work even if someone else is signed in on this browser */}
              <Route path="/activate-account" element={<ActivateAccount />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/auth/callback" element={<SocialCallback />} />
              <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<Overview />} />
                <Route path="buy-number" element={<BuyNumber />} />
                <Route path="orders" element={<Orders />} />
                <Route path="wallet" element={<Wallet />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="api-keys" element={<ApiKeys />} />
                <Route path="referrals" element={<Referrals />} />
                <Route path="rewards" element={<Rewards />} />
                <Route path="profile" element={<Profile />} />
                <Route path="security" element={<Security />} />
                <Route path="settings" element={<Settings />} />
                <Route path="marketplace" element={<MarketplaceLanding />} />
                <Route path="marketplace/services/:slug" element={<MarketplaceServiceDetail />} />
                <Route path="marketplace/orders" element={<MarketplaceOrders />} />
                <Route path="marketplace/orders/:reference" element={<MarketplaceOrderDetail />} />
                <Route path="marketplace/vendor" element={<VendorDashboard />} />
                <Route path="marketplace/vendor/services" element={<VendorDashboard />} />
                <Route path="marketplace/vendor/orders" element={<VendorDashboard />} />
                <Route path="marketplace/vendor/earnings" element={<VendorDashboard />} />
                <Route path="marketplace/vendor/apply" element={<VendorApply />} />
                <Route path="email-otp" element={<EmailOtp />} />
              </Route>

              {/* Supplier portal */}
              <Route path="/supplier/login"    element={<GuestRoute><SupplierLogin /></GuestRoute>} />
              <Route path="/supplier/register" element={<GuestRoute><SupplierRegister /></GuestRoute>} />

              {/* Admin */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="users/:id" element={<AdminUserDetail />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="wallet" element={<AdminTransactions />} />
                <Route path="transactions" element={<AdminTransactions />} />
                <Route path="referrals" element={<AdminReferrals />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="launch-campaign" element={<AdminLaunchCampaign />} />
                <Route path="providers" element={<AdminProviders />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="marketplace" element={<AdminMarketplace />} />
                <Route path="marketplace/vendors" element={<AdminMarketplaceVendors />} />
                <Route path="marketplace/services" element={<AdminMarketplaceServices />} />
                <Route path="marketplace/orders" element={<AdminMarketplaceOrders />} />
                <Route path="marketplace/disputes" element={<AdminMarketplaceDisputes />} />
                <Route path="marketplace/payouts" element={<AdminMarketplacePayouts />} />
                <Route path="marketplace/supplier-reports" element={<AdminSupplierReports />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </AdminAuthProvider>
        </AuthProvider>
      </ThemeProvider>
  )
}
