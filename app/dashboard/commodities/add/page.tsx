"use client";

import React from "react"

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search, Plus, Loader2, Check, ShoppingBasket } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createClient } from "@/lib/supabase/client";
import {
  searchCommodities,
  getCommodityCategories,
  getMarkets,
} from "@/lib/api/agmarknet";

interface SearchResult {
  name: string;
  category: string;
}

export default function AddCommodityPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [selectedMarket, setSelectedMarket] = useState("Delhi");

  const categories = getCommodityCategories();
  const markets = getMarkets();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setError("");

    try {
      const data = await searchCommodities(query);
      setResults(data);
      if (data.length === 0) {
        setError("No commodities found. Try a different search term.");
      }
    } catch (e) {
      setError("Failed to search. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleAdd = async (commodityName: string) => {
    setAdding(commodityName);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      // Check if already tracked
      const { data: existing } = await supabase
        .from("commodity_watchlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("commodity_name", commodityName)
        .eq("market", selectedMarket)
        .single();

      if (existing) {
        setError(`${commodityName} is already being tracked for ${selectedMarket}`);
        setAdding(null);
        return;
      }

      const { error: insertError } = await supabase.from("commodity_watchlist").insert({
        user_id: user.id,
        commodity_name: commodityName,
        market: selectedMarket,
      });

      if (insertError) {
        setError("Failed to add commodity. Please try again.");
      } else {
        setAdded([...added, commodityName]);
      }
    } catch (e) {
      setError("An unexpected error occurred");
    } finally {
      setAdding(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/commodities">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Track Commodity</h1>
          <p className="text-muted-foreground">
            Add vegetables, fruits, or groceries to track
          </p>
        </div>
      </div>

      {/* Market Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Market</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="market">Preferred Market</Label>
            <Select value={selectedMarket} onValueChange={setSelectedMarket}>
              <SelectTrigger id="market">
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
            <p className="text-xs text-muted-foreground">
              Prices will be tracked from this market
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="browse" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="browse">Browse Categories</TabsTrigger>
          <TabsTrigger value="search">Search</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-4">
          {Object.entries(categories).map(([category, items]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="capitalize">{category}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {items.map((item) => (
                    <Button
                      key={item}
                      variant={added.includes(item) ? "secondary" : "outline"}
                      className="justify-start"
                      onClick={() => handleAdd(item)}
                      disabled={adding === item || added.includes(item)}
                    >
                      {added.includes(item) ? (
                        <Check className="mr-2 h-4 w-4" />
                      ) : adding === item ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <ShoppingBasket className="mr-2 h-4 w-4" />
                      )}
                      <span className="truncate">{item}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="search">
          <Card>
            <CardHeader>
              <CardTitle>Search Commodities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search for commodities (e.g., tomato, rice)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="pl-10"
                  />
                </div>
                <Button onClick={handleSearch} disabled={searching || !query.trim()}>
                  {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
                </Button>
              </div>

              {error && (
                <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {results.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {results.length} results found
                  </p>
                  <div className="divide-y divide-border rounded-lg border">
                    {results.map((result) => (
                      <div
                        key={result.name}
                        className="flex items-center justify-between p-4"
                      >
                        <div className="flex items-center gap-3">
                          <ShoppingBasket className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <div className="font-medium text-foreground">
                              {result.name}
                            </div>
                            <span className="text-sm capitalize text-muted-foreground">
                              {result.category}
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleAdd(result.name)}
                          disabled={adding === result.name || added.includes(result.name)}
                        >
                          {added.includes(result.name) ? (
                            <>
                              <Check className="mr-2 h-4 w-4" />
                              Added
                            </>
                          ) : adding === result.name ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Plus className="mr-2 h-4 w-4" />
                              Track
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {added.length > 0 && (
        <div className="flex items-center justify-between rounded-lg bg-accent/10 p-4">
          <p className="text-sm text-foreground">
            {added.length} commodity{added.length > 1 ? "ies" : ""} now being tracked
          </p>
          <Button asChild>
            <Link href="/dashboard/commodities">View All</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
