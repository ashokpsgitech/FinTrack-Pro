"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Search,
  Loader2,
  Wallet,
  Filter,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { createClient } from "@/lib/supabase/client";
import { analyzeSpendingPatterns } from "@/lib/ml-analysis";
import type { Transaction, TransactionCategory, SpendingAnalysis } from "@/lib/types";

interface TransactionsViewProps {
  transactions: Transaction[];
  categories: TransactionCategory[];
  spendingAnalysis: SpendingAnalysis[];
  userId: string;
}

export function TransactionsView({
  transactions: initialTransactions,
  categories,
  spendingAnalysis,
  userId,
}: TransactionsViewProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useState(initialTransactions);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  // Calculate summary
  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.transaction_type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.transaction_type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  // Spending insights
  const spendingInsights = useMemo(() => {
    return categories
      .map((cat) => analyzeSpendingPatterns(transactions, spendingAnalysis, cat.id, cat.name))
      .filter((insight) => insight.isOverspending);
  }, [transactions, spendingAnalysis, categories]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const supabase = createClient();
    await supabase.from("transactions").delete().eq("id", id).eq("user_id", userId);
    setTransactions(transactions.filter((t) => t.id !== id));
    setDeleting(null);
    router.refresh();
  };

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || t.transaction_type === filterType;
    const matchesCategory = filterCategory === "all" || t.category_id === filterCategory;
    return matchesSearch && matchesType && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transactions</h1>
          <p className="text-muted-foreground">
            Track your daily income and expenses
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/transactions/categories">
              Manage Categories
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/transactions/add">
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Link>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-accent" />
              <span className="text-2xl font-bold text-accent">
                ${summary.income.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-destructive" />
              <span className="text-2xl font-bold text-destructive">
                ${summary.expense.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              <span
                className={`text-2xl font-bold ${summary.balance >= 0 ? "text-accent" : "text-destructive"}`}
              >
                ${Math.abs(summary.balance).toLocaleString()}
                {summary.balance < 0 && " (deficit)"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Spending Alerts */}
      {spendingInsights.length > 0 && (
        <Card className="border-warning/50 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning-foreground">
              <AlertTriangle className="h-5 w-5" />
              Spending Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {spendingInsights.map((insight) => (
              <div
                key={insight.categoryId}
                className="rounded-lg border border-warning/30 bg-background p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium text-foreground">
                      {insight.categoryName}
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {insight.reasoning}
                    </p>
                    <p className="mt-2 text-sm font-medium text-warning-foreground">
                      Impact: {insight.effect}
                    </p>
                  </div>
                  <span className="rounded-full bg-warning/10 px-2 py-1 text-xs font-medium text-warning-foreground">
                    +{insight.percentageOverAverage.toFixed(0)}% over average
                  </span>
                </div>
                {insight.suggestions.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      Suggestions:
                    </p>
                    <ul className="list-inside list-disc text-xs text-muted-foreground">
                      {insight.suggestions.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="income">Income</SelectItem>
            <SelectItem value="expense">Expense</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Transactions List */}
      <Card>
        <CardContent className="p-0">
          {filteredTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Wallet className="h-16 w-16 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {searchQuery || filterType !== "all" || filterCategory !== "all"
                  ? "No matching transactions"
                  : "No transactions yet"}
              </h3>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                {searchQuery || filterType !== "all" || filterCategory !== "all"
                  ? "Try adjusting your filters"
                  : "Start tracking your income and expenses"}
              </p>
              {!(searchQuery || filterType !== "all" || filterCategory !== "all") && (
                <Button className="mt-6" asChild>
                  <Link href="/dashboard/transactions/add">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Transaction
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filteredTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 hover:bg-muted/50"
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
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>{transaction.category?.name || "Uncategorized"}</span>
                        <span>-</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(transaction.transaction_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div
                      className={`text-lg font-semibold ${
                        transaction.transaction_type === "income"
                          ? "text-accent"
                          : "text-destructive"
                      }`}
                    >
                      {transaction.transaction_type === "income" ? "+" : "-"}$
                      {transaction.amount.toLocaleString()}
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete this transaction. This
                            action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(transaction.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deleting === transaction.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Delete"
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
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
