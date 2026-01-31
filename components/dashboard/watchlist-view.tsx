"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  BarChart3,
  Search,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { analyzeMarketData } from "@/lib/ml-analysis";
import type { WatchlistItem, StockQuote, MLPrediction } from "@/lib/types";

interface WatchlistViewProps {
  watchlist: WatchlistItem[];
  userId: string;
}

interface EnrichedWatchlistItem extends WatchlistItem {
  quote?: StockQuote;
  prediction?: MLPrediction;
}

export function WatchlistView({ watchlist, userId }: WatchlistViewProps) {
  const router = useRouter();
  const [items, setItems] = useState<EnrichedWatchlistItem[]>(watchlist);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    async function enrichWatchlist() {
      if (watchlist.length === 0) {
        setLoading(false);
        return;
      }

      const symbols = watchlist.map((w) => w.symbol);
      const response = await fetch(`/api/market/stocks?action=quote&symbol=${symbols.join(',')}`);
      const data = await response.json();
      const quotes = data.quote ? [data.quote] : [];

      // Enrich with ML predictions for first few items
      const enrichedItems: EnrichedWatchlistItem[] = await Promise.all(
        watchlist.map(async (item) => {
          const quote = quotes.find((q) => q.symbol === item.symbol);
          let prediction: MLPrediction | undefined;

          // Get ML analysis for each item
          try {
            const historyResponse = await fetch(`/api/market/stocks?action=history&symbol=${item.symbol}&period=1y`);
            const historyData = await historyResponse.json();
            if (historyData.history && historyData.history.length > 0) {
              prediction = analyzeMarketData(
                historyData.history,
                item.symbol,
                item.name
              );
            }
          } catch (e) {
            console.error("Error analyzing", item.symbol, e);
          }

          return { ...item, quote, prediction };
        })
      );

      setItems(enrichedItems);
      setLoading(false);
    }

    enrichWatchlist();
  }, [watchlist]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const supabase = createClient();
    await supabase.from("watchlist").delete().eq("id", id).eq("user_id", userId);
    setItems(items.filter((item) => item.id !== id));
    setDeleting(null);
    router.refresh();
  };

  const filteredItems = items.filter(
    (item) =>
      item.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Watchlist</h1>
          <p className="text-muted-foreground">
            Track your stocks and mutual funds with ML-powered insights
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/watchlist/add">
            <Plus className="mr-2 h-4 w-4" />
            Add to Watchlist
          </Link>
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by symbol or name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="h-6 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-8 w-20 animate-pulse rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BarChart3 className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              {searchQuery ? "No results found" : "Your watchlist is empty"}
            </h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              {searchQuery
                ? "Try adjusting your search query"
                : "Start by adding stocks or mutual funds to track"}
            </p>
            {!searchQuery && (
              <Button className="mt-6" asChild>
                <Link href="/dashboard/watchlist/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Item
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => (
            <Card key={item.id} className="relative">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{item.symbol}</CardTitle>
                    <p className="text-sm text-muted-foreground">{item.name}</p>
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
                        <AlertDialogTitle>Remove from watchlist?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove {item.symbol} from your watchlist. You
                          can always add it back later.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(item.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {deleting === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            "Remove"
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {item.quote ? (
                  <>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-foreground">
                        ${item.quote.price.toFixed(2)}
                      </span>
                      <span
                        className={`flex items-center text-sm font-medium ${
                          item.quote.changePercent >= 0
                            ? "text-accent"
                            : "text-destructive"
                        }`}
                      >
                        {item.quote.changePercent >= 0 ? (
                          <TrendingUp className="mr-1 h-4 w-4" />
                        ) : (
                          <TrendingDown className="mr-1 h-4 w-4" />
                        )}
                        {item.quote.changePercent >= 0 ? "+" : ""}
                        {item.quote.changePercent.toFixed(2)}%
                      </span>
                    </div>

                    {/* ML Analysis Badge */}
                    {item.prediction && (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          {item.prediction.isHighlyVolatile ? (
                            <span className="rounded-full bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                              High Volatility
                            </span>
                          ) : (
                            <span className="rounded-full bg-accent/10 px-2 py-1 text-xs font-medium text-accent">
                              Stable
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-medium ${
                              item.prediction.trendDirection === "bullish"
                                ? "bg-accent/10 text-accent"
                                : item.prediction.trendDirection === "bearish"
                                  ? "bg-destructive/10 text-destructive"
                                  : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {item.prediction.trendDirection}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded bg-muted/50 p-2">
                            <div className="text-muted-foreground">5Y Growth</div>
                            <div
                              className={`font-medium ${
                                item.prediction.fiveYearGrowth >= 0
                                  ? "text-accent"
                                  : "text-destructive"
                              }`}
                            >
                              {item.prediction.fiveYearGrowth >= 0 ? "+" : ""}
                              {item.prediction.fiveYearGrowth.toFixed(1)}%
                            </div>
                          </div>
                          <div className="rounded bg-muted/50 p-2">
                            <div className="text-muted-foreground">1M Growth</div>
                            <div
                              className={`font-medium ${
                                item.prediction.oneMonthGrowth >= 0
                                  ? "text-accent"
                                  : "text-destructive"
                              }`}
                            >
                              {item.prediction.oneMonthGrowth >= 0 ? "+" : ""}
                              {item.prediction.oneMonthGrowth.toFixed(1)}%
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-20 animate-pulse rounded bg-muted/50" />
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-transparent"
                  asChild
                >
                  <Link href={`/dashboard/analysis?symbol=${item.symbol}`}>
                    View Full Analysis
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
