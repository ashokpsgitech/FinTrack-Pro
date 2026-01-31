import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TransactionsView } from "@/components/dashboard/transactions-view";

export default async function TransactionsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Fetch transactions with categories
  const { data: transactions } = await supabase
    .from("transactions")
    .select("*, category:transaction_categories(*)")
    .eq("user_id", user.id)
    .order("transaction_date", { ascending: false });

  // Fetch categories
  const { data: categories } = await supabase
    .from("transaction_categories")
    .select("*")
    .eq("user_id", user.id)
    .order("name", { ascending: true });

  // Fetch spending analysis
  const { data: spendingAnalysis } = await supabase
    .from("spending_analysis")
    .select("*, category:transaction_categories(*)")
    .eq("user_id", user.id);

  return (
    <TransactionsView
      transactions={transactions || []}
      categories={categories || []}
      spendingAnalysis={spendingAnalysis || []}
      userId={user.id}
    />
  );
}
