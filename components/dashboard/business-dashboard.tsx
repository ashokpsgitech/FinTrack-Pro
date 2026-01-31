"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowRight,
  Plus,
  Wallet,
  ShoppingBasket,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getCommodityPrices, getCommodityTrends } from "@/lib/api/agmarknet";
import type {
  CommodityWatchlistItem,
  Transaction,
  Alert,
  CommodityPrice,
} from "@/lib/types";

interface BusinessDashboardProps {
  commodityWatchlist: CommodityWatchlistItem[];
  transactions: Transaction[];
  alerts: Alert[];
}

interface CommodityWithTrend extends CommodityPrice {
  weekChange?: number;
  trend?: "up" | "down" | "stable";
}

export function BusinessDashboard({
  commodityWatchlist,
  transactions,
  alerts,
}: BusinessDashboardProps) {
  const [commodities, setCommodities] = useState<CommodityWithTrend[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCommodities() {
      if (commodityWatchlist.length === 0) {
        // Fetch default commodities if watchlist is empty
        const prices = await getCommodityPrices("vegetables", "Delhi");
        setCommodities(prices.slice(0, 6));
      } else {
        // Fetch prices for watched commodities
        const results: CommodityWithTrend[] = [];
        for (const item of commodityWatchlist.slice(0, 6)) {
          const trends = await getCommodityTrends(
            item.commodity_name,
            item.market || "Delhi"
          );
          results.push({
            commodity: item.commodity_name,
            market: item.market || "Delhi",
            price: trends.currentPrice,
            unit: "kg",
            arrival_date: new Date().toISOString().split("T")[0],
            min_price: trends.currentPrice * 0.9,
            max_price: trends.currentPrice * 1.1,
            modal_price: trends.currentPrice,
            weekChange: trends.weekChange,
            trend: trends.trend,
          });
        }
        setCommodities(results);
      }
      setLoading(false);
    }

    fetchCommodities();
  }, [commodityWatchlist]);

  // Calculate summary
  const avgPriceChange =
    commodities.length > 0
      ? commodities.reduce((sum, c) => sum + (c.weekChange || 0), 0) /
        commodities.length
      : 0;

  // Recent transactions summary
  const totalIncome = transactions
    .filter((t) => t.transaction_type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.transaction_type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tracked Commodities
            </CardTitle>
            <ShoppingBasket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {commodityWatchlist.length || commodities.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Items being monitored
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Weekly Price Change
            </CardTitle>
            {avgPriceChange >= 0 ? (
              <TrendingUp className="h-4 w-4 text-destructive" />
            ) : (
              <TrendingDown className="h-4 w-4 text-accent" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${avgPriceChange >= 0 ? "text-destructive" : "text-accent"}`}
            >
              {avgPriceChange >= 0 ? "+" : ""}
              {avgPriceChange.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {avgPriceChange >= 0 ? "Prices rising" : "Prices falling"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Business Expenses
            </CardTitle>
            <Wallet className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              Rs. {totalExpense.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Recent expenses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Price Alerts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {alerts.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Unread notifications
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Commodity Prices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Commodity Prices</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/commodities">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-lg bg-muted/50 p-4"
                  >
                    <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-16 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            ) : commodities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <ShoppingBasket className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">
                  No commodities tracked yet
                </p>
                <Button size="sm" className="mt-4" asChild>
                  <Link href="/dashboard/commodities/add">
                    <Plus className="mr-2 h-4 w-4" />
                    Track Commodity
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {commodities.map((commodity) => (
                  <div
                    key={commodity.commodity}
                    className="flex items-center justify-between rounded-lg bg-muted/50 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingBasket className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <div className="font-medium text-foreground">
                          {commodity.commodity}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {commodity.market}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-foreground">
                        Rs. {commodity.price.toFixed(2)}/{commodity.unit}
                      </div>
                      {commodity.weekChange !== undefined && (
                        <div
                          className={`text-sm ${
                            commodity.weekChange >= 0
                              ? "text-destructive"
                              : "text-accent"
                          }`}
                        >
                          {commodity.weekChange >= 0 ? "+" : ""}
                          {commodity.weekChange.toFixed(1)}%
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Alerts Preview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Alerts</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/alerts">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <AlertTriangle className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">
                  No unread alerts
                </p>
                <p className="text-xs text-muted-foreground">
                  We&apos;ll notify you about price changes
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {alerts.slice(0, 5).map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-lg border p-4 ${
                      alert.severity === "high"
                        ? "border-destructive/50 bg-destructive/5"
                        : alert.severity === "medium"
                          ? "border-warning/50 bg-warning/5"
                          : "border-border bg-muted/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-foreground">
                          {alert.title}
                        </div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          {alert.message}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          alert.severity === "high"
                            ? "bg-destructive/10 text-destructive"
                            : alert.severity === "medium"
                              ? "bg-warning/10 text-warning-foreground"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Transactions</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/transactions">
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Wallet className="h-12 w-12 text-muted-foreground/50" />
              <p className="mt-4 text-sm text-muted-foreground">
                No transactions recorded yet
              </p>
              <Button size="sm" className="mt-4" asChild>
                <Link href="/dashboard/transactions/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Transaction
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between rounded-lg bg-muted/50 p-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        transaction.transaction_type === "income"
                          ? "bg-accent/10"
                          : "bg-destructive/10"
                      }`}
                    >
                      {transaction.transaction_type === "income" ? (
                        <TrendingUp className="h-5 w-5 text-accent" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-foreground">
                        {transaction.description || "Untitled Transaction"}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {transaction.category?.name || "Uncategorized"} -{" "}
                        {new Date(
                          transaction.transaction_date
                        ).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`font-semibold ${
                      transaction.transaction_type === "income"
                        ? "text-accent"
                        : "text-destructive"
                    }`}
                  >
                    {transaction.transaction_type === "income" ? "+" : "-"}Rs.{" "}
                    {transaction.amount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
