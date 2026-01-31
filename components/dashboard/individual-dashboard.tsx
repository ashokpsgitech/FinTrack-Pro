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
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { WatchlistItem, Transaction, Alert, StockQuote } from "@/lib/types";

interface IndividualDashboardProps {
  watchlist: WatchlistItem[];
  transactions: Transaction[];
  alerts: Alert[];
}

export function IndividualDashboard({
  watchlist,
  transactions,
  alerts,
}: IndividualDashboardProps) {
  const [quotes, setQuotes] = useState<StockQuote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchQuotes() {
      if (watchlist.length === 0) {
        setLoading(false);
        return;
      }

      const symbols = watchlist.map((w) => w.symbol);
      const response = await fetch(`/api/market/stocks?action=quote&symbol=${symbols.join(',')}`);
      const data = await response.json();
      setQuotes(data.quote ? [data.quote] : []);
      setLoading(false);
    }

    fetchQuotes();
  }, [watchlist]);

  // Calculate portfolio summary
  const totalValue = quotes.reduce((sum, q) => sum + q.price, 0);
  const totalChange = quotes.reduce((sum, q) => sum + q.change, 0);
  const avgChangePercent =
    quotes.length > 0
      ? quotes.reduce((sum, q) => sum + q.changePercent, 0) / quotes.length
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
              Watchlist Items
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {watchlist.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Stocks & mutual funds tracked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today&apos;s Performance
            </CardTitle>
            {avgChangePercent >= 0 ? (
              <TrendingUp className="h-4 w-4 text-accent" />
            ) : (
              <TrendingDown className="h-4 w-4 text-destructive" />
            )}
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${avgChangePercent >= 0 ? "text-accent" : "text-destructive"}`}
            >
              {avgChangePercent >= 0 ? "+" : ""}
              {avgChangePercent.toFixed(2)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average change across watchlist
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Recent Income
            </CardTitle>
            <Wallet className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              ${totalIncome.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">From last 5 transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unread Alerts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {alerts.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Requires your attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Watchlist Preview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Watchlist</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/watchlist">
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
            ) : watchlist.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">
                  No items in your watchlist yet
                </p>
                <Button size="sm" className="mt-4" asChild>
                  <Link href="/dashboard/watchlist/add">
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Item
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {quotes.slice(0, 5).map((quote) => (
                  <div
                    key={quote.symbol}
                    className="flex items-center justify-between rounded-lg bg-muted/50 p-4"
                  >
                    <div>
                      <div className="font-medium text-foreground">
                        {quote.symbol}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {quote.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-foreground">
                        ${quote.price.toFixed(2)}
                      </div>
                      <div
                        className={`text-sm ${quote.changePercent >= 0 ? "text-accent" : "text-destructive"}`}
                      >
                        {quote.changePercent >= 0 ? "+" : ""}
                        {quote.changePercent.toFixed(2)}%
                      </div>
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
                  We&apos;ll notify you when something needs attention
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
                        {new Date(transaction.transaction_date).toLocaleDateString()}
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
                    {transaction.transaction_type === "income" ? "+" : "-"}$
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
