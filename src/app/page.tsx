import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getDeputiesDashboardData } from "@/lib/parliamentary-queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialData = await getDeputiesDashboardData({
    period: "legislature",
  });

  return <DashboardClient initialData={initialData} />;
}
