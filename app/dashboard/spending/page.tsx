"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown,
  Minus,
  AlertTriangle,
  PieChart,
  BarChart3,
  RefreshCw,
  DollarSign,
  Calendar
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
  Cell,
  Pie,
  PieChart as RePieChart
} from "recharts";
import type { SpendingAnalysis, TransactionCategory } from "@/lib/types";

interface SpendingWithCategory extends SpendingAnalysis {
  category?: TransactionCategory;
}

export default function SpendingPage() {
  const [analyses, setAnalyses] = useState<SpendingWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchAnalyses();
  }, []);

  async function fetchAnalyses() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const response = await fetch(`/api/analysis/spending?userId=${user.id}`);
    const data = await response.json();
    
    if (data.analyses) {
      setAnalyses(data.analyses);
    }
    setLoading(false);
  }

  async function runAnalysis() {
    setAnalyzing(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      await fetch("/api/analysis/spending", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id })
      });
      await fetchAnalyses();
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

  const totalMonthlySpending = analyses.reduce((sum, a) => sum + (a.last_month_spending || 0), 0);
  const totalAvgSpending = analyses.reduce((sum, a) => sum + (a.avg_monthly_spending || 0), 0);
  const anomalies = analyses.filter(a => a.anomaly_detected);

  const pieData = analyses.map((a, index) => ({
    name: a.category?.name || "Unknown",
    value: a.last_month_spending || 0,
    fill: `hsl(var(--chart-${(index % 5) + 1}))`
  }));

  const barData = analyses.map(a => ({
    name: (a.category?.name || "Unknown").slice(0, 10),
    current: a.last_month_spending || 0,
    average: a.avg_monthly_spending || 0
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Spending Insights</h1>
          <p className="text-muted-foreground">
            ML-powered analysis of your spending patterns and habits
          </p>
        </div>
        <Button onClick={runAnalysis} disabled={analyzing}>
          <RefreshCw className={`mr-2 h-4 w-4 ${analyzing ? "animate-spin" : ""}`} />
          {analyzing ? "Analyzing..." : "Refresh Analysis"}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">${totalMonthlySpending.toFixed(0)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <span className="text-2xl font-bold">${totalAvgSpending.toFixed(0)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">vs Average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {totalMonthlySpending > totalAvgSpending ? (
                <TrendingUp className="h-5 w-5 text-destructive" />
              ) : (
                <TrendingDown className="h-5 w-5 text-success" />
              )}
              <span className={`text-2xl font-bold ${totalMonthlySpending > totalAvgSpending ? "text-destructive" : "text-success"}`}>
                {totalAvgSpending > 0 
                  ? `${(((totalMonthlySpending - totalAvgSpending) / totalAvgSpending) * 100).toFixed(1)}%`
                  : "0%"
                }
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overspending Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-warning" />
              <span className="text-2xl font-bold text-warning">{anomalies.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {analyses.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <PieChart className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-lg font-medium">No spending data yet</p>
              <p className="text-sm mb-4">Add some transactions to see your spending patterns analyzed.</p>
              <Button variant="outline" onClick={runAnalysis}>
                Run Analysis
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Spending by Category
                </CardTitle>
                <CardDescription>Current month breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))", 
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value: number) => `$${value.toFixed(2)}`}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Current vs Average
                </CardTitle>
                <CardDescription>Compare your spending to historical average</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis dataKey="name" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--card))", 
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value: number) => `$${value.toFixed(2)}`}
                      />
                      <Bar dataKey="average" name="Average" fill="hsl(var(--muted-foreground))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="current" name="This Month" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Category Details */}
          <Card>
            <CardHeader>
              <CardTitle>Category Analysis</CardTitle>
              <CardDescription>Detailed breakdown with trend analysis and anomaly detection</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {analyses.map((analysis) => (
                  <CategoryAnalysisCard key={analysis.id} analysis={analysis} />
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function CategoryAnalysisCard({ analysis }: { analysis: SpendingWithCategory }) {
  const percentageOfAvg = analysis.avg_monthly_spending 
    ? ((analysis.last_month_spending || 0) / analysis.avg_monthly_spending) * 100 
    : 100;
  
  const isOver = percentageOfAvg > 100;
  const overPercentage = analysis.anomaly_percentage || 0;

  const trendIcon = {
    increasing: <TrendingUp className="h-4 w-4" />,
    decreasing: <TrendingDown className="h-4 w-4" />,
    stable: <Minus className="h-4 w-4" />
  };

  const trendColor = {
    increasing: "text-destructive",
    decreasing: "text-success",
    stable: "text-muted-foreground"
  };

  return (
    <div className={`p-4 border rounded-lg ${analysis.anomaly_detected ? "border-warning/50 bg-warning/5" : ""}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
            style={{ backgroundColor: analysis.category?.color || "hsl(var(--muted))" }}
          >
            {analysis.category?.icon || "💰"}
          </div>
          <div>
            <h3 className="font-semibold">{analysis.category?.name || "Unknown Category"}</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className={trendColor[analysis.spending_trend as keyof typeof trendColor] || trendColor.stable}>
                {trendIcon[analysis.spending_trend as keyof typeof trendIcon] || trendIcon.stable}
              </span>
              <span className="capitalize">{analysis.spending_trend || "stable"} trend</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xl font-bold">${(analysis.last_month_spending || 0).toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">
            avg ${(analysis.avg_monthly_spending || 0).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Budget usage</span>
          <span className={isOver ? "text-warning font-medium" : "text-success"}>
            {percentageOfAvg.toFixed(0)}%
          </span>
        </div>
        <Progress 
          value={Math.min(percentageOfAvg, 150)} 
          className="h-2"
        />
      </div>

      {analysis.anomaly_detected && (
        <div className="mt-4 p-3 bg-warning/10 rounded-lg border border-warning/30">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-warning">Overspending Detected</p>
              <p className="text-sm text-muted-foreground">
                You're spending {overPercentage.toFixed(1)}% more than your typical pattern in this category. 
                Consider reviewing recent expenses to identify areas to cut back.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
