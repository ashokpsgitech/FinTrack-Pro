"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  ShoppingBasket,
  Search,
  Loader2,
  AlertTriangle,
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
import {
  getCommodityPrices,
  getCommodityTrends,
  getMarkets,
} from "@/lib/api/agmarknet";
import { detectCommodityAnomalies } from "@/lib/ml-analysis";
import type { CommodityWatchlistItem, CommodityPrice } from "@/lib/types";

interface CommoditiesViewProps {
  commodityWatchlist: CommodityWatchlistItem[];
  userId: string;
}

interface EnrichedCommodity {
  id?: string;
  commodity: string;
  market: string;
  price: number;
  unit: string;
  weekChange: number;
  monthChange: number;
  trend: "up" | "down" | "stable";
  anomaly?: { isAnomaly: boolean; message: string; severity: "low" | "medium" | "high" };
}

export function CommoditiesView({ commodityWatchlist, userId }: CommoditiesViewProps) {
  const router = useRouter();
  const [commodities, setCommodities] = useState<EnrichedCommodity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMarket, setSelectedMarket] = useState<string>("Delhi");
  const [deleting, setDeleting] = useState<string | null>(null);
  const markets = getMarkets();

  useEffect(() => {
    async function fetchCommodities() {
      setLoading(true);

      if (commodityWatchlist.length === 0) {
        // Fetch default commodities
        const prices = await getCommodityPrices(undefined, selectedMarket);
        const enriched: EnrichedCommodity[] = await Promise.all(
          prices.slice(0, 12).map(async (p) => {
            const trends = await getCommodityTrends(p.commodity, selectedMarket);
            return {
              commodity: p.commodity,
              market: selectedMarket,
              price: trends.currentPrice,
              unit: "kg",
              weekChange: trends.weekChange,
              monthChange: trends.monthChange,
              trend: trends.trend,
            };
          })
        );
        setCommodities(enriched);
      } else {
        // Fetch watched commodities
        const enriched: EnrichedCommodity[] = await Promise.all(
          commodityWatchlist.map(async (item) => {
            const market = item.market || selectedMarket;
            const trends = await getCommodityTrends(item.commodity_name, market);
            return {
              id: item.id,
              commodity: item.commodity_name,
              market: market,
              price: trends.currentPrice,
              unit: "kg",
              weekChange: trends.weekChange,
              monthChange: trends.monthChange,
              trend: trends.trend,
            };
          })
        );
        setCommodities(enriched);
      }

      setLoading(false);
    }

    fetchCommodities();
  }, [commodityWatchlist, selectedMarket]);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const supabase = createClient();
    await supabase
      .from("commodity_watchlist")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);
    setCommodities(commodities.filter((c) => c.id !== id));
    setDeleting(null);
    router.refresh();
  };

  const filteredCommodities = commodities.filter((c) =>
    c.commodity.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Commodity Prices</h1>
          <p className="text-muted-foreground">
            Track vegetables, fruits, and grocery prices with trend analysis
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/commodities/add">
            <Plus className="mr-2 h-4 w-4" />
            Track Commodity
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search commodities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedMarket} onValueChange={setSelectedMarket}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Select market" />
          </SelectTrigger>
          <SelectContent>
            {markets.map((market) => (
              <SelectItem key={market} value={market}>
                {market}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="h-6 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-8 w-20 animate-pulse rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCommodities.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ShoppingBasket className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              {searchQuery ? "No results found" : "No commodities tracked"}
            </h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              {searchQuery
                ? "Try adjusting your search query"
                : "Start tracking commodity prices for your business"}
            </p>
            {!searchQuery && (
              <Button className="mt-6" asChild>
                <Link href="/dashboard/commodities/add">
                  <Plus className="mr-2 h-4 w-4" />
                  Track Your First Commodity
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCommodities.map((commodity, index) => (
            <Card key={commodity.id || index}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBasket className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-base">{commodity.commodity}</CardTitle>
                  </div>
                  {commodity.id && (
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
                          <AlertDialogTitle>Stop tracking?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will remove {commodity.commodity} from your tracked
                            commodities. You can always add it back later.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(commodity.id!)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deleting === commodity.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              "Remove"
                            )}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{commodity.market}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-foreground">
                    Rs. {commodity.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    /{commodity.unit}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded bg-muted/50 p-2">
                    <div className="text-xs text-muted-foreground">Week</div>
                    <div
                      className={`flex items-center text-sm font-medium ${
                        commodity.weekChange >= 0
                          ? "text-destructive"
                          : "text-accent"
                      }`}
                    >
                      {commodity.weekChange >= 0 ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                      ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                      )}
                      {commodity.weekChange >= 0 ? "+" : ""}
                      {commodity.weekChange.toFixed(1)}%
                    </div>
                  </div>
                  <div className="rounded bg-muted/50 p-2">
                    <div className="text-xs text-muted-foreground">Month</div>
                    <div
                      className={`flex items-center text-sm font-medium ${
                        commodity.monthChange >= 0
                          ? "text-destructive"
                          : "text-accent"
                      }`}
                    >
                      {commodity.monthChange >= 0 ? (
                        <TrendingUp className="mr-1 h-3 w-3" />
                      ) : (
                        <TrendingDown className="mr-1 h-3 w-3" />
                      )}
                      {commodity.monthChange >= 0 ? "+" : ""}
                      {commodity.monthChange.toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Trend indicator */}
                <div
                  className={`flex items-center justify-center rounded-full px-3 py-1 text-xs font-medium ${
                    commodity.trend === "up"
                      ? "bg-destructive/10 text-destructive"
                      : commodity.trend === "down"
                        ? "bg-accent/10 text-accent"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {commodity.trend === "up" && (
                    <>
                      <TrendingUp className="mr-1 h-3 w-3" />
                      Prices Rising
                    </>
                  )}
                  {commodity.trend === "down" && (
                    <>
                      <TrendingDown className="mr-1 h-3 w-3" />
                      Prices Falling
                    </>
                  )}
                  {commodity.trend === "stable" && "Stable"}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-transparent"
                  asChild
                >
                  <Link href={`/dashboard/analysis?commodity=${commodity.commodity}&market=${commodity.market}`}>
                    View Analysis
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
