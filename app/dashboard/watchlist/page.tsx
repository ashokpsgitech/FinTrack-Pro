import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WatchlistView } from "@/components/dashboard/watchlist-view";

export default async function WatchlistPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: watchlist } = await supabase
    .from("watchlist")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <WatchlistView watchlist={watchlist || []} userId={user.id} />;
}
