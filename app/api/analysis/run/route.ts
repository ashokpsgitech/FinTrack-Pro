import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { 
  analyzeGrowthTrend, 
  calculateVolatility, 
  detectTrendDirection,
  generateMLInsights 
} from "@/lib/ml-analysis";
import { getMutualFundHistory } from "@/lib/api/mutual-funds-server";

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();
    const supabase = await createClient();

    // Verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.id !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("user_type")
      .eq("id", userId)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const analyses = [];

    if (profile.user_type === "individual") {
      // Analyze mutual funds only
      const { data: watchlist } = await supabase
        .from("watchlist")
        .select("*")
        .eq("user_id", userId);

      if (watchlist) {
        for (const item of watchlist) {
          try {
            const history = await getMutualFundHistory(item.symbol, "5y");
            
            if (history && history.length > 0) {
              const prices = history.map((h: any) => h.close);
              
              const growth5Year = analyzeGrowthTrend(prices);
              const growth1Month = analyzeGrowthTrend(prices.slice(-22)); // Last 22 days
              const volatility = calculateVolatility(prices);
              const trendDirection = detectTrendDirection(prices);
              const confidence = Math.min(0.95, 0.5 + (history.length / 1000));
              
              const insights = generateMLInsights(item.symbol, {
                fiveYearGrowth: growth5Year.growth,
                oneMonthGrowth: growth1Month.growth,
                volatilityScore: volatility,
                trendDirection: trendDirection,
                confidence: confidence
              });

              // Upsert analysis
              const { data: analysis, error } = await supabase
                .from("market_analysis")
                .upsert({
                  user_id: userId,
                  entity_type: "mutual_fund",
                  entity_symbol: item.symbol,
                  entity_name: item.name || item.symbol,
                  five_year_growth: growth5Year.growth,
                  one_month_growth: growth1Month.growth,
                  volatility_score: volatility,
                  is_highly_volatile: volatility > 0.3,
                  trend_direction: trendDirection,
                  confidence: confidence * 100,
                  analyzed_at: new Date().toISOString()
                }, {
                  onConflict: "user_id,entity_symbol"
                })
                .select()
                .single();

              if (analysis) {
                analyses.push(analysis);

                // Create alert if highly volatile
                if (volatility > 0.3) {
                  await supabase.from("alerts").insert({
                    user_id: userId,
                    alert_type: "volatility",
                    entity_type: "mutual_fund",
                    entity_symbol: item.symbol,
                    title: `High Volatility Alert: ${item.symbol}`,
                    message: `${item.name || item.symbol} is showing high volatility (${(volatility * 100).toFixed(1)}%). Consider reviewing your position.`,
                    severity: volatility > 0.5 ? "high" : "medium"
                  });
                }
              }
            }
          } catch (err) {
            console.error(`Failed to analyze ${item.symbol}:`, err);
          }
        }
      }
    } else {
      // For business users, we can add commodity analysis later if needed
      // For now, return empty analysis
      return NextResponse.json({ 
        success: true, 
        analyzed: 0,
        analyses: [],
        message: "Commodity analysis not available in this version"
      });
    }

    return NextResponse.json({ 
      success: true, 
      analyzed: analyses.length,
      analyses 
    });

  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
