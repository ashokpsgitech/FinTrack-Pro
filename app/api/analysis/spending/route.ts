import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeSpendingPatterns, analyzeSpendingPattern, detectSpendingAnomaly, generateSpendingInsights } from "@/lib/ml-analysis";

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();
    const supabase = await createClient();

    // Verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get all categories
    const { data: categories } = await supabase
      .from("transaction_categories")
      .select("*")
      .eq("user_id", userId);

    if (!categories || categories.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: "No categories to analyze" 
      });
    }

    const analysisResults = [];

    for (const category of categories) {
      // Get transactions for this category from the last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const { data: transactions } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", userId)
        .eq("category_id", category.id)
        .gte("transaction_date", sixMonthsAgo.toISOString())
        .order("transaction_date", { ascending: true });

      if (!transactions || transactions.length < 5) continue;

      // Group transactions by month
      const monthlyTotals: Record<string, number> = {};
      transactions.forEach(t => {
        const monthKey = t.transaction_date.substring(0, 7); // YYYY-MM
        monthlyTotals[monthKey] = (monthlyTotals[monthKey] || 0) + Math.abs(t.amount);
      });

      const monthlyAmounts = Object.values(monthlyTotals);
      
      if (monthlyAmounts.length < 2) continue;

      // Analyze spending pattern
      const pattern = analyzeSpendingPattern(monthlyAmounts);
      const currentMonth = monthlyAmounts[monthlyAmounts.length - 1];
      const anomaly = detectSpendingAnomaly(monthlyAmounts, currentMonth);

      // Calculate statistics
      const avgSpending = monthlyAmounts.reduce((a, b) => a + b, 0) / monthlyAmounts.length;
      const maxSpending = Math.max(...monthlyAmounts);
      const minSpending = Math.min(...monthlyAmounts);

      // Upsert spending analysis
      const { data: analysis, error } = await supabase
        .from("spending_analysis")
        .upsert({
          user_id: userId,
          category_id: category.id,
          avg_monthly_spending: avgSpending,
          std_deviation: pattern.stdDeviation,
          spending_trend: pattern.trend,
          last_month_spending: currentMonth,
          anomaly_detected: anomaly.isAnomaly,
          anomaly_percentage: anomaly.percentageOver,
          analyzed_at: new Date().toISOString()
        }, {
          onConflict: "user_id,category_id"
        })
        .select()
        .single();

      if (analysis) {
        analysisResults.push({
          ...analysis,
          category_name: category.name
        });

        // Create alert if anomaly detected
        if (anomaly.isAnomaly && anomaly.percentageOver > 20) {
          const insights = generateSpendingInsights({
            categoryName: category.name,
            currentSpending: currentMonth,
            avgSpending,
            percentageOver: anomaly.percentageOver,
            trend: pattern.trend
          });

          await supabase.from("alerts").insert({
            user_id: userId,
            alert_type: "spending",
            entity_type: "transaction",
            entity_symbol: category.name,
            title: `Overspending Alert: ${category.name}`,
            message: insights,
            severity: anomaly.percentageOver > 50 ? "high" : "medium",
            metadata: {
              current_spending: currentMonth,
              avg_spending: avgSpending,
              percentage_over: anomaly.percentageOver,
              trend: pattern.trend
            }
          });
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      analyzed: analysisResults.length,
      analyses: analysisResults 
    });

  } catch (error) {
    console.error("Spending analysis error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const supabase = await createClient();

    // Verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get spending analyses with category names
    const { data: analyses } = await supabase
      .from("spending_analysis")
      .select(`
        *,
        category:transaction_categories(name, icon, color)
      `)
      .eq("user_id", userId)
      .order("analyzed_at", { ascending: false });

    return NextResponse.json({ analyses: analyses || [] });

  } catch (error) {
    console.error("Get spending analysis error:", error);
    return NextResponse.json({ error: "Failed to get analyses" }, { status: 500 });
  }
}
