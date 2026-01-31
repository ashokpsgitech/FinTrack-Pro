import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { analyzeSpendingPattern, detectSpendingAnomaly, generateSpendingInsights } from "@/lib/ml-analysis";

// Test endpoint to demonstrate spending analysis
export async function POST(request: Request) {
  try {
    const { userId } = await request.json();
    const supabase = await createClient();

    // Verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's categories
    const { data: categories } = await supabase
      .from("transaction_categories")
      .select("*")
      .eq("user_id", userId);

    if (!categories || categories.length === 0) {
      return NextResponse.json({ 
        success: true, 
        message: "No categories found. Please add some transactions first." 
      });
    }

    const demoResults = [];

    // Demo analysis for each category
    for (const category of categories) {
      // Simulate different spending scenarios
      const scenarios = [
        { name: "Normal Spending", current: 300, average: 300 },
        { name: "Medium Warning", current: 390, average: 300 }, // +30%
        { name: "High Warning", current: 500, average: 300 },  // +67%
        { name: "Underspending", current: 200, average: 300 }  // -33%
      ];

      const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
      
      // Generate analysis
      const monthlyAmounts = [280, 320, 290, 310, 295, scenario.current]; // 6 months data
      const pattern = analyzeSpendingPattern(monthlyAmounts);
      const anomaly = detectSpendingAnomaly(monthlyAmounts, scenario.current);

      // Generate insights
      const insights = generateSpendingInsights({
        categoryName: category.name,
        currentSpending: scenario.current,
        avgSpending: scenario.average,
        percentageOver: anomaly.percentageOver,
        trend: pattern.trend
      });

      // Create demo alert if anomaly detected
      if (anomaly.isAnomaly && anomaly.percentageOver > 20) {
        await supabase.from("alerts").insert({
          user_id: userId,
          alert_type: "spending",
          entity_type: "transaction",
          entity_symbol: category.name,
          title: `Demo Alert: ${category.name}`,
          message: insights,
          severity: anomaly.percentageOver > 50 ? "high" : "medium",
          metadata: {
            current_spending: scenario.current,
            avg_spending: scenario.average,
            percentage_over: anomaly.percentageOver,
            trend: pattern.trend,
            demo: true
          }
        });
      }

      demoResults.push({
        category: category.name,
        scenario: scenario.name,
        currentSpending: scenario.current,
        averageSpending: scenario.average,
        percentageOver: anomaly.percentageOver,
        isAnomaly: anomaly.isAnomaly,
        trend: pattern.trend,
        insights
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: "Demo spending analysis completed",
      results: demoResults,
      note: "Demo alerts have been created. Check your alerts page to see them."
    });

  } catch (error) {
    console.error("Demo spending analysis error:", error);
    return NextResponse.json({ error: "Demo analysis failed" }, { status: 500 });
  }
}
