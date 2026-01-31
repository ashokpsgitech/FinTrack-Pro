import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { IndividualDashboard } from "@/components/dashboard/individual-dashboard";
import { BusinessDashboard } from "@/components/dashboard/business-dashboard";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const userType = profile?.user_type || "individual";

  // Fetch user's watchlist
  const { data: watchlist } = await supabase
    .from("watchlist")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Fetch user's commodity watchlist
  const { data: commodityWatchlist } = await supabase
    .from("commodity_watchlist")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // Fetch recent transactions
  const { data: transactions } = await supabase
    .from("transactions")
    .select("*, category:transaction_categories(*)")
    .eq("user_id", user.id)
    .order("transaction_date", { ascending: false })
    .limit(5);

  // Fetch unread alerts
  const { data: alerts } = await supabase
    .from("alerts")
    .select("*")
    .eq("user_id", user.id)
    .eq("is_read", false)
    .order("created_at", { ascending: false })
    .limit(5);

  if (userType === "individual") {
    return (
      <IndividualDashboard
        watchlist={watchlist || []}
        transactions={transactions || []}
        alerts={alerts || []}
      />
    );
  }

  return (
    <BusinessDashboard
      commodityWatchlist={commodityWatchlist || []}
      transactions={transactions || []}
      alerts={alerts || []}
    />
  );
}
