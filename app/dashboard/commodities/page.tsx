import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CommoditiesView } from "@/components/dashboard/commodities-view";

export default async function CommoditiesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: commodityWatchlist } = await supabase
    .from("commodity_watchlist")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <CommoditiesView commodityWatchlist={commodityWatchlist || []} userId={user.id} />;
}
