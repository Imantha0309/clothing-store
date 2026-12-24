import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { StyleguidePage } from './pages/StyleguidePage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminStockPage } from './pages/admin/AdminStockPage';
import { AdminVariantsPage } from './pages/admin/AdminVariantsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/styleguide" element={<StyleguidePage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="variants" element={<AdminVariantsPage />} />
          <Route path="stock" element={<AdminStockPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        </Route>
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
