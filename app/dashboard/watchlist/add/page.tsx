"use client";

import React from "react"

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Search, Plus, Loader2, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";

interface SearchResult {
  symbol: string;
  name: string;
  type: string;
}

export default function AddWatchlistPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setError("");

    try {
      const response = await fetch(`/api/market/stocks?action=search&query=${encodeURIComponent(query)}`);
      const data = await response.json();
      setResults(data.results || []);
      if (!data.results || data.results.length === 0) {
        setError("No results found. Try a different search term.");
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

  const handleAdd = async (result: SearchResult) => {
    setAdding(result.symbol);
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

      // Check if already in watchlist
      const { data: existing } = await supabase
        .from("watchlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("symbol", result.symbol)
        .single();

      if (existing) {
        setError(`${result.symbol} is already in your watchlist`);
        setAdding(null);
        return;
      }

      const { error: insertError } = await supabase.from("watchlist").insert({
        user_id: user.id,
        symbol: result.symbol,
        name: result.name,
        type: result.type === "mutual_fund" ? "mutual_fund" : "stock",
      });

      if (insertError) {
        setError("Failed to add to watchlist. Please try again.");
      } else {
        setAdded([...added, result.symbol]);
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
          <Link href="/dashboard/watchlist">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add to Watchlist</h1>
          <p className="text-muted-foreground">
            Search for stocks or mutual funds to track
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Enter stock symbol or company name (e.g., AAPL, Microsoft)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-10"
              />
            </div>
            <Button onClick={handleSearch} disabled={searching || !query.trim()}>
              {searching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Search"
              )}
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
                    key={result.symbol}
                    className="flex items-center justify-between p-4"
                  >
                    <div>
                      <div className="font-medium text-foreground">
                        {result.symbol}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {result.name}
                      </div>
                      <span className="mt-1 inline-block rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                        {result.type === "mutual_fund" ? "Mutual Fund" : "Stock"}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleAdd(result)}
                      disabled={adding === result.symbol || added.includes(result.symbol)}
                    >
                      {added.includes(result.symbol) ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Added
                        </>
                      ) : adding === result.symbol ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Plus className="mr-2 h-4 w-4" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Popular Suggestions */}
          <div className="pt-4">
            <p className="mb-3 text-sm font-medium text-foreground">
              Popular Stocks
            </p>
            <div className="flex flex-wrap gap-2">
              {["AAPL", "GOOGL", "MSFT", "AMZN", "TSLA", "NVDA", "META", "NFLX"].map(
                (symbol) => (
                  <Button
                    key={symbol}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery(symbol);
                      handleSearch();
                    }}
                  >
                    {symbol}
                  </Button>
                )
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {added.length > 0 && (
        <div className="flex items-center justify-between rounded-lg bg-accent/10 p-4">
          <p className="text-sm text-foreground">
            {added.length} item{added.length > 1 ? "s" : ""} added to your watchlist
          </p>
          <Button asChild>
            <Link href="/dashboard/watchlist">View Watchlist</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
