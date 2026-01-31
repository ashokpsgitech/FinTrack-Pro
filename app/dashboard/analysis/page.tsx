"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  BarChart3, 
  LineChart,
  RefreshCw,
  Calendar,
  Target,
  Activity
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Line,
  ComposedChart
} from "recharts";
import type { Profile, MarketAnalysis } from "@/lib/types";

export default function AnalysisPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [analyses, setAnalyses] = useState<MarketAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const [profileRes, analysisRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("market_analysis").select("*").eq("user_id", user.id).order("analyzed_at", { ascending: false })
    ]);

    if (profileRes.data) setProfile(profileRes.data);
    if (analysisRes.data) setAnalyses(analysisRes.data);
    setLoading(false);
  }

  async function runAnalysis() {
    setAnalyzing(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      const response = await fetch("/api/analysis/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id })
      });

      if (response.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  const volatileItems = analyses.filter(a => a.volatility_score > 0.7);
  const bullishItems = analyses.filter(a => a.trend_direction === "bullish");
  const bearishItems = analyses.filter(a => a.trend_direction === "bearish");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ML Analysis Engine</h1>
          <p className="text-muted-foreground">
            AI-powered trend analysis with 5-year and 1-month insights
          </p>
        </div>
        <Button onClick={runAnalysis} disabled={analyzing}>
          <RefreshCw className={`mr-2 h-4 w-4 ${analyzing ? "animate-spin" : ""}`} />
          {analyzing ? "Analyzing..." : "Run Analysis"}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Analyzed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{analyses.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bullish Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-success" />
              <span className="text-2xl font-bold text-success">{bullishItems.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bearish Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-destructive" />
              <span className="text-2xl font-bold text-destructive">{bearishItems.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">High Volatility</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <span className="text-2xl font-bold text-warning">{volatileItems.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="5year">5-Year Analysis</TabsTrigger>
          <TabsTrigger value="1month">1-Month Analysis</TabsTrigger>
          <TabsTrigger value="volatility">Volatility Report</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <AnalysisOverview analyses={analyses} />
        </TabsContent>

        <TabsContent value="5year" className="space-y-4">
          <LongTermAnalysis analyses={analyses} />
        </TabsContent>

        <TabsContent value="1month" className="space-y-4">
          <ShortTermAnalysis analyses={analyses} />
        </TabsContent>

        <TabsContent value="volatility" className="space-y-4">
          <VolatilityReport analyses={analyses} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AnalysisOverview({ analyses }: { analyses: MarketAnalysis[] }) {
  const chartData = analyses.slice(0, 10).map(a => ({
    name: a.symbol.slice(0, 8),
    growth5y: (a.growth_5_year || 0) * 100,
    growth1m: (a.growth_1_month || 0) * 100,
    volatility: (a.volatility_score || 0) * 100
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LineChart className="h-5 w-5" />
            Growth Comparison
          </CardTitle>
          <CardDescription>5-year vs 1-month growth rates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                  formatter={(value: number) => `${value.toFixed(2)}%`}
                />
                <Legend />
                <Bar dataKey="growth5y" name="5Y Growth %" fill="hsl(var(--chart-1))" />
                <Line type="monotone" dataKey="growth1m" name="1M Growth %" stroke="hsl(var(--chart-2))" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Volatility Scores
          </CardTitle>
          <CardDescription>Risk assessment by asset</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis type="number" domain={[0, 100]} className="text-xs" />
                <YAxis dataKey="name" type="category" className="text-xs" width={80} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                />
                <Bar 
                  dataKey="volatility" 
                  name="Volatility Score"
                  fill="hsl(var(--chart-4))"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Analysis List */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Recent Analyses</CardTitle>
          <CardDescription>Latest ML-powered insights for your watchlist</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p>No analyses yet. Add items to your watchlist and run analysis.</p>
              </div>
            ) : (
              analyses.slice(0, 5).map((analysis) => (
                <AnalysisCard key={analysis.id} analysis={analysis} />
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AnalysisCard({ analysis }: { analysis: MarketAnalysis }) {
  const trendColor = analysis.trend_direction === "bullish" 
    ? "text-success" 
    : analysis.trend_direction === "bearish" 
    ? "text-destructive" 
    : "text-muted-foreground";

  const volatilityLevel = analysis.volatility_score > 0.7 
    ? "High" 
    : analysis.volatility_score > 0.4 
    ? "Medium" 
    : "Low";

  const volatilityColor = analysis.volatility_score > 0.7 
    ? "bg-destructive/10 text-destructive" 
    : analysis.volatility_score > 0.4 
    ? "bg-warning/10 text-warning" 
    : "bg-success/10 text-success";

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-full ${trendColor} bg-current/10`}>
          {analysis.trend_direction === "bullish" ? (
            <TrendingUp className="h-5 w-5" />
          ) : analysis.trend_direction === "bearish" ? (
            <TrendingDown className="h-5 w-5" />
          ) : (
            <Activity className="h-5 w-5" />
          )}
        </div>
        <div>
          <h3 className="font-semibold">{analysis.symbol}</h3>
          <p className="text-sm text-muted-foreground capitalize">{analysis.entity_type}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-sm text-muted-foreground">5Y Growth</p>
          <p className={`font-semibold ${(analysis.growth_5_year || 0) >= 0 ? "text-success" : "text-destructive"}`}>
            {((analysis.growth_5_year || 0) * 100).toFixed(1)}%
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">1M Growth</p>
          <p className={`font-semibold ${(analysis.growth_1_month || 0) >= 0 ? "text-success" : "text-destructive"}`}>
            {((analysis.growth_1_month || 0) * 100).toFixed(1)}%
          </p>
        </div>
        <Badge className={volatilityColor}>
          {volatilityLevel} Volatility
        </Badge>
      </div>
    </div>
  );
}

function LongTermAnalysis({ analyses }: { analyses: MarketAnalysis[] }) {
  const sortedByGrowth = [...analyses].sort((a, b) => (b.growth_5_year || 0) - (a.growth_5_year || 0));
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          5-Year Growth Analysis
        </CardTitle>
        <CardDescription>
          Long-term trend analysis based on historical data patterns
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedByGrowth.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No long-term analysis data available</p>
          ) : (
            sortedByGrowth.map((analysis, index) => (
              <div key={analysis.id} className="flex items-center gap-4 p-4 border rounded-lg">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{analysis.symbol}</h3>
                  <p className="text-sm text-muted-foreground">
                    Trend: <span className="capitalize">{analysis.trend_direction}</span> | 
                    Confidence: {((analysis.confidence_score || 0) * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-xl font-bold ${(analysis.growth_5_year || 0) >= 0 ? "text-success" : "text-destructive"}`}>
                    {(analysis.growth_5_year || 0) >= 0 ? "+" : ""}{((analysis.growth_5_year || 0) * 100).toFixed(2)}%
                  </p>
                  <p className="text-sm text-muted-foreground">5-Year Growth</p>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ShortTermAnalysis({ analyses }: { analyses: MarketAnalysis[] }) {
  const sortedByRecent = [...analyses].sort((a, b) => (b.growth_1_month || 0) - (a.growth_1_month || 0));
  
  const chartData = sortedByRecent.slice(0, 10).map(a => ({
    name: a.symbol.slice(0, 8),
    growth: (a.growth_1_month || 0) * 100,
    fill: (a.growth_1_month || 0) >= 0 ? "hsl(var(--chart-2))" : "hsl(var(--chart-4))"
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            1-Month Performance
          </CardTitle>
          <CardDescription>Recent fluctuations and short-term trends</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))", 
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px"
                  }}
                  formatter={(value: number) => `${value.toFixed(2)}%`}
                />
                <Bar 
                  dataKey="growth" 
                  name="1M Growth %"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Short-Term Insights</CardTitle>
          <CardDescription>AI-generated recommendations based on recent data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sortedByRecent.slice(0, 5).map((analysis) => (
              <div key={analysis.id} className="p-4 border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{analysis.symbol}</h3>
                  <span className={`font-bold ${(analysis.growth_1_month || 0) >= 0 ? "text-success" : "text-destructive"}`}>
                    {(analysis.growth_1_month || 0) >= 0 ? "+" : ""}{((analysis.growth_1_month || 0) * 100).toFixed(2)}%
                  </span>
                </div>
                {analysis.ml_insights && (
                  <p className="text-sm text-muted-foreground">{analysis.ml_insights}</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function VolatilityReport({ analyses }: { analyses: MarketAnalysis[] }) {
  const highVolatility = analyses.filter(a => a.volatility_score > 0.7);
  const mediumVolatility = analyses.filter(a => a.volatility_score > 0.4 && a.volatility_score <= 0.7);
  const lowVolatility = analyses.filter(a => a.volatility_score <= 0.4);

  return (
    <div className="space-y-6">
      {/* High Volatility Alert */}
      {highVolatility.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              High Volatility Alerts ({highVolatility.length})
            </CardTitle>
            <CardDescription>
              These assets show significant price fluctuations and require close monitoring
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {highVolatility.map((analysis) => (
                <div key={analysis.id} className="flex items-center justify-between p-3 bg-card rounded-lg border">
                  <div>
                    <h3 className="font-semibold">{analysis.symbol}</h3>
                    <p className="text-sm text-muted-foreground">
                      Volatility Score: {(analysis.volatility_score * 100).toFixed(0)}%
                    </p>
                  </div>
                  <Badge variant="destructive">High Risk</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Medium Volatility */}
      <Card className="border-warning/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-warning" />
            Medium Volatility ({mediumVolatility.length})
          </CardTitle>
          <CardDescription>Moderate risk assets with manageable fluctuations</CardDescription>
        </CardHeader>
        <CardContent>
          {mediumVolatility.length === 0 ? (
            <p className="text-muted-foreground">No medium volatility assets</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {mediumVolatility.map((analysis) => (
                <div key={analysis.id} className="flex items-center justify-between p-3 bg-card rounded-lg border">
                  <span className="font-medium">{analysis.symbol}</span>
                  <span className="text-warning">{(analysis.volatility_score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Low Volatility */}
      <Card className="border-success/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-success" />
            Low Volatility ({lowVolatility.length})
          </CardTitle>
          <CardDescription>Stable assets with consistent performance</CardDescription>
        </CardHeader>
        <CardContent>
          {lowVolatility.length === 0 ? (
            <p className="text-muted-foreground">No low volatility assets</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lowVolatility.map((analysis) => (
                <div key={analysis.id} className="flex items-center justify-between p-3 bg-card rounded-lg border">
                  <span className="font-medium">{analysis.symbol}</span>
                  <span className="text-success">{(analysis.volatility_score * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
