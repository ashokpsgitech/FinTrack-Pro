import { NextResponse } from "next/server";
import { 
  searchMutualFunds, 
  getMutualFundQuote, 
  getMutualFundHistory 
} from "@/lib/api/mutual-funds-server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const symbol = searchParams.get("symbol");
  const query = searchParams.get("query");
  const period = searchParams.get("period") || "1y";

  try {
    switch (action) {
      case "search":
        if (!query) {
          return NextResponse.json({ error: "Query required" }, { status: 400 });
        }
        
        // Search only mutual funds
        const results = await searchMutualFunds(query);
        return NextResponse.json({ results });

      case "quote":
        if (!symbol) {
          return NextResponse.json({ error: "Symbol required" }, { status: 400 });
        }
        
        // Get mutual fund quote
        const quote = await getMutualFundQuote(symbol);
        return NextResponse.json({ quote });

      case "history":
        if (!symbol) {
          return NextResponse.json({ error: "Symbol required" }, { status: 400 });
        }
        
        // Get mutual fund history
        const history = await getMutualFundHistory(symbol, period as "1mo" | "3mo" | "6mo" | "1y" | "5y");
        return NextResponse.json({ history });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Market API error:", error);
    return NextResponse.json({ error: "Failed to fetch market data" }, { status: 500 });
  }
}
