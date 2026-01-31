import { NextResponse } from "next/server";
import { 
  searchCommodities, 
  getCommodityPrice, 
  getCommodityHistory,
  getMarkets,
  getCommodityCategories
} from "@/lib/api/agmarknet";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const commodity = searchParams.get("commodity");
  const market = searchParams.get("market") || "";
  const query = searchParams.get("query");
  const period = searchParams.get("period") || "1y";
  const category = searchParams.get("category");

  try {
    switch (action) {
      case "search":
        if (!query) {
          return NextResponse.json({ error: "Query required" }, { status: 400 });
        }
        const results = await searchCommodities(query);
        return NextResponse.json({ results });

      case "price":
        if (!commodity) {
          return NextResponse.json({ error: "Commodity required" }, { status: 400 });
        }
        const price = await getCommodityPrice(commodity, market);
        return NextResponse.json({ price });

      case "history":
        if (!commodity) {
          return NextResponse.json({ error: "Commodity required" }, { status: 400 });
        }
        const history = await getCommodityHistory(commodity, market, period as "1m" | "3m" | "6m" | "1y" | "5y");
        return NextResponse.json({ history });

      case "markets":
        const markets = await getMarkets();
        return NextResponse.json({ markets });

      case "categories":
        const categories = await getCommodityCategories();
        return NextResponse.json({ categories });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Commodity API error:", error);
    return NextResponse.json({ error: "Failed to fetch commodity data" }, { status: 500 });
  }
}
