import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PortalLayout from "./components/PortalLayout";
import HomePage from "./pages/HomePage";
import CategoriesPage from "./pages/CategoriesPage";
import RechargePage from "./pages/RechargePage";
import PaymentsPage from "./pages/PaymentsPage";
import SearchTransactionPage from "./pages/SearchTransactionPage";
import WalletPage from "./pages/WalletPage";
import SupportPage from "./pages/SupportPage";
import CompanyPage from "./pages/CompanyPage";
import LegalPage from "./pages/LegalPage";
import { portalApi } from "./lib/api";

export default function App() {
  const [meta, setMeta] = useState(null);

  const loadMeta = useCallback(async () => {
    const res = await portalApi.getMeta();
    if (res.ok) setMeta(res.data);
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  return (
    <Routes>
      <Route element={<PortalLayout meta={meta} />}>
        <Route index element={<HomePage meta={meta} />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="recharge" element={<RechargePage onRefreshMeta={loadMeta} />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="search-transaction" element={<SearchTransactionPage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="support" element={<SupportPage meta={meta} />} />
        <Route path="company" element={<CompanyPage />} />
        <Route path="privacy-policy" element={<LegalPage docKey="privacy" />} />
        <Route path="terms" element={<LegalPage docKey="terms" />} />
        <Route path="refund-policy" element={<LegalPage docKey="refund" />} />
        <Route path="grievance-policy" element={<LegalPage docKey="grievance" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
