import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './lib/auth';
import { CartProvider } from './lib/CartContext';
import { StoreLayout } from './components/StoreLayout';
import { AccountPage } from './pages/AccountPage';
import { CatalogPage } from './pages/CatalogPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ProductPage } from './pages/ProductPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { StyleguidePage } from './pages/StyleguidePage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminStockPage } from './pages/admin/AdminStockPage';
import { AdminVariantsPage } from './pages/admin/AdminVariantsPage';

function DropPage() {
  return (
    <CatalogPage
      title="Drop 001 — First Light"
      description="The first Catseren drop. Golden-hour pieces in ivory, dune, and ember."
      drop="001-first-light"
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <CartProvider>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/women"
              element={<CatalogPage title="Women" description="Light layers, warm tones, effortless silhouettes." gender="women" />}
            />
            <Route
              path="/men"
              element={<CatalogPage title="Men" description="Relaxed structure in desert-ready fabrics." gender="men" />}
            />
            <Route path="/drop/:slug" element={<DropPage />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
          </Route>
          <Route path="/styleguide" element={<StyleguidePage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="variants" element={<AdminVariantsPage />} />
            <Route path="stock" element={<AdminStockPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
          </Route>
          <Route path="*" element={<HomePage />} />
        </Routes>
      </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
