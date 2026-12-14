import { useCallback, useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import BillerInfoPage from "./pages/BillerInfoPage";
import BillFetchPayPage from "./pages/BillFetchPayPage";
import TransactionStatusPage from "./pages/TransactionStatusPage";
import ComplaintsPage from "./pages/ComplaintsPage";
import BillerValidationPage from "./pages/BillerValidationPage";
import PlanPullPage from "./pages/PlanPullPage";
import Ccf1Page from "./pages/Ccf1Page";
import DepositEnquiryPage from "./pages/DepositEnquiryPage";
import PushNotificationsPage from "./pages/PushNotificationsPage";
import { bbpsApi } from "./lib/api";

export default function App() {
  const [meta, setMeta] = useState(null);

  const loadMeta = useCallback(async () => {
    const res = await bbpsApi.getMeta();
    if (res.ok) setMeta(res.data);
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  return (
    <Routes>
      <Route element={<Layout meta={meta} />}>
        <Route index element={<DashboardPage meta={meta} onRefreshMeta={loadMeta} />} />
        <Route path="biller-info" element={<BillerInfoPage onRefreshMeta={loadMeta} />} />
        <Route path="bill-fetch-pay" element={<BillFetchPayPage meta={meta} onRefreshMeta={loadMeta} />} />
        <Route path="transaction-status" element={<TransactionStatusPage />} />
        <Route path="complaints" element={<ComplaintsPage meta={meta} onRefreshMeta={loadMeta} />} />
        <Route path="biller-validation" element={<BillerValidationPage meta={meta} />} />
        <Route path="plan-pull" element={<PlanPullPage onRefreshMeta={loadMeta} />} />
        <Route path="ccf1" element={<Ccf1Page />} />
        <Route path="deposit-enquiry" element={<DepositEnquiryPage />} />
        <Route path="push-notifications" element={<PushNotificationsPage onRefreshMeta={loadMeta} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
