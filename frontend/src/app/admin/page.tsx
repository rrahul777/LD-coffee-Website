import { redirect } from "next/navigation";
import { fetchAdminBootstrap } from "@/lib/backend";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const data = await fetchAdminBootstrap();
  if (!data) {
    redirect("/admin/login");
  }

  return (
    <AdminDashboardClient
      adminUser={data.adminUser}
      initialSettings={data.settings}
      initialProducts={data.products}
      initialRates={data.rates}
      initialInquiries={data.inquiries}
      smtpConfigured={data.smtpConfigured}
    />
  );
}
