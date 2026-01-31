import { NextResponse } from "next/server";
import { 
  searchMutualFunds, 
  getMutualFundQuote, 
  getMutualFundHistory, 
  getAllMutualFunds,
  getMutualFundDetails,
  getTopPerformingFunds,
  getFundsByCategory,
  refreshMutualFundsCache 
} from "@/lib/api/mutual-funds-server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const symbol = searchParams.get("symbol");
  const query = searchParams.get("query");
  const period = searchParams.get("period") || "1y";
  const category = searchParams.get("category");
  const limit = searchParams.get("limit") || "10";

  try {
    switch (action) {
      case "search":
        if (!query) {
          return NextResponse.json({ error: "Query required" }, { status: 400 });
        }
        const results = await searchMutualFunds(query);
        return NextResponse.json({ results });

      case "quote":
        if (!symbol) {
          return NextResponse.json({ error: "Symbol required" }, { status: 400 });
        }
        const quote = await getMutualFundQuote(symbol);
        return NextResponse.json({ quote });

      case "details":
        if (!symbol) {
          return NextResponse.json({ error: "Symbol required" }, { status: 400 });
        }
        const details = await getMutualFundDetails(symbol);
        return NextResponse.json({ details });

      case "history":
        if (!symbol) {
          return NextResponse.json({ error: "Symbol required" }, { status: 400 });
        }
        const history = await getMutualFundHistory(symbol, period as "1mo" | "3mo" | "6mo" | "1y" | "5y");
        return NextResponse.json({ history });

      case "all":
        const allFunds = await getAllMutualFunds();
        return NextResponse.json({ funds: allFunds });

      case "top":
        const topFunds = await getTopPerformingFunds(parseInt(limit));
        return NextResponse.json({ funds: topFunds });

      case "category":
        if (!category) {
          return NextResponse.json({ error: "Category required" }, { status: 400 });
        }
        const categoryFunds = await getFundsByCategory(category);
        return NextResponse.json({ funds: categoryFunds });

      case "categories":
        const funds = await getAllMutualFunds();
        const categories = [...new Set(funds.map(f => f.fundCategory))];
        return NextResponse.json({ categories });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Mutual funds API error:", error);
    return NextResponse.json({ error: "Failed to fetch mutual fund data" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");

  try {
    switch (action) {
      case "refresh":
        await refreshMutualFundsCache();
        return NextResponse.json({ success: true, message: "Cache refreshed" });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Mutual funds API error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
