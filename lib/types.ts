export type UserType = 'individual' | 'business';

export interface Profile {
  id: string;
  user_type: UserType;
  full_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface WatchlistItem {
  id: string;
  user_id: string;
  symbol: string;
  name: string;
  type: 'stock' | 'mutual_fund';
  created_at: string;
}

export interface CommodityWatchlistItem {
  id: string;
  user_id: string;
  commodity_name: string;
  market: string | null;
  created_at: string;
}

export interface TransactionCategory {
  id: string;
  user_id: string;
  name: string;
  icon: string | null;
  color: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  description: string | null;
  transaction_type: 'income' | 'expense';
  transaction_date: string;
  created_at: string;
  category?: TransactionCategory;
}

export interface SpendingAnalysis {
  id: string;
  user_id: string;
  category_id: string;
  average_daily: number;
  average_weekly: number;
  average_monthly: number;
  last_30_days_total: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  analyzed_at: string;
  category?: TransactionCategory;
}

export interface MarketAnalysis {
  id: string;
  user_id: string;
  entity_type: 'stock' | 'mutual_fund' | 'commodity';
  entity_symbol: string;
  entity_name: string;
  five_year_growth: number | null;
  one_month_growth: number | null;
  volatility_score: number | null;
  is_highly_volatile: boolean;
  last_price: number | null;
  price_change_24h: number | null;
  analyzed_at: string;
}

export interface Alert {
  id: string;
  user_id: string;
  alert_type: 'volatility' | 'spending' | 'price_change' | 'trend';
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  is_read: boolean;
  entity_type: string | null;
  entity_id: string | null;
  created_at: string;
}

// API Response Types
export interface StockQuote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  high52Week: number;
  low52Week: number;
}

export interface HistoricalData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CommodityPrice {
  commodity: string;
  market: string;
  price: number;
  unit: string;
  arrival_date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
}

export interface MLPrediction {
  symbol: string;
  fiveYearGrowth: number;
  oneMonthGrowth: number;
  volatilityScore: number;
  isHighlyVolatile: boolean;
  trendDirection: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  recommendations: string[];
}

export interface SpendingInsight {
  categoryId: string;
  categoryName: string;
  currentSpending: number;
  averageSpending: number;
  percentageOverAverage: number;
  isOverspending: boolean;
  reasoning: string;
  effect: string;
  suggestions: string[];
}
