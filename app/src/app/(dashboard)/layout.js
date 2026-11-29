import { Suspense } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

export default function Layout({ children }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B120E]" />}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
