-- FinTech Platform Database Schema
-- Supports Individual Investors and Small Business Owners

-- User profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  user_type TEXT NOT NULL CHECK (user_type IN ('individual', 'business')),
  business_name TEXT, -- Only for business users
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Watchlist for stocks/mutual funds (Individual users)
CREATE TABLE IF NOT EXISTS public.watchlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('stock', 'mutual_fund')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, symbol)
);

-- Commodity watchlist (Business users)
CREATE TABLE IF NOT EXISTS public.commodity_watchlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  commodity_name TEXT NOT NULL,
  market TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, commodity_name, market)
);

-- Transaction categories
CREATE TABLE IF NOT EXISTS public.transaction_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'receipt',
  color TEXT DEFAULT '#6366f1',
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- Daily transactions
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.transaction_categories(id) ON DELETE SET NULL,
  amount DECIMAL(12, 2) NOT NULL,
  description TEXT,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense')),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ML Analysis results for spending patterns
CREATE TABLE IF NOT EXISTS public.spending_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.transaction_categories(id) ON DELETE CASCADE,
  avg_monthly_spend DECIMAL(12, 2),
  avg_weekly_spend DECIMAL(12, 2),
  spend_trend TEXT CHECK (spend_trend IN ('increasing', 'decreasing', 'stable')),
  last_30_days_total DECIMAL(12, 2),
  routine_amount DECIMAL(12, 2), -- ML predicted routine spending
  variance_threshold DECIMAL(5, 2), -- Percentage threshold for alerts
  analyzed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, category_id)
);

-- Market analysis cache (stocks, mutual funds, commodities)
CREATE TABLE IF NOT EXISTS public.market_analysis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol TEXT NOT NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('stock', 'mutual_fund', 'commodity')),
  current_price DECIMAL(12, 4),
  five_year_growth DECIMAL(8, 4), -- Percentage
  one_month_growth DECIMAL(8, 4), -- Percentage
  volatility_score DECIMAL(5, 2), -- 0-100 scale
  is_highly_volatile BOOLEAN DEFAULT FALSE,
  trend_direction TEXT CHECK (trend_direction IN ('bullish', 'bearish', 'neutral')),
  analysis_data JSONB, -- Detailed ML analysis data
  analyzed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(symbol, asset_type)
);

-- User alerts
CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('volatility', 'spending', 'price_change', 'trend')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  related_symbol TEXT,
  related_category_id UUID REFERENCES public.transaction_categories(id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commodity_watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spending_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- RLS Policies for watchlist
CREATE POLICY "watchlist_select_own" ON public.watchlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "watchlist_insert_own" ON public.watchlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "watchlist_update_own" ON public.watchlist FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "watchlist_delete_own" ON public.watchlist FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for commodity_watchlist
CREATE POLICY "commodity_watchlist_select_own" ON public.commodity_watchlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "commodity_watchlist_insert_own" ON public.commodity_watchlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "commodity_watchlist_update_own" ON public.commodity_watchlist FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "commodity_watchlist_delete_own" ON public.commodity_watchlist FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for transaction_categories
CREATE POLICY "categories_select_own" ON public.transaction_categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "categories_insert_own" ON public.transaction_categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "categories_update_own" ON public.transaction_categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "categories_delete_own" ON public.transaction_categories FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for transactions
CREATE POLICY "transactions_select_own" ON public.transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "transactions_insert_own" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "transactions_update_own" ON public.transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "transactions_delete_own" ON public.transactions FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for spending_analysis
CREATE POLICY "spending_analysis_select_own" ON public.spending_analysis FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "spending_analysis_insert_own" ON public.spending_analysis FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "spending_analysis_update_own" ON public.spending_analysis FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "spending_analysis_delete_own" ON public.spending_analysis FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for market_analysis (public read, admin write)
CREATE POLICY "market_analysis_select_all" ON public.market_analysis FOR SELECT USING (true);

-- RLS Policies for alerts
CREATE POLICY "alerts_select_own" ON public.alerts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "alerts_insert_own" ON public.alerts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "alerts_update_own" ON public.alerts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "alerts_delete_own" ON public.alerts FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON public.watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_commodity_watchlist_user_id ON public.commodity_watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON public.transactions(category_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON public.alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_unread ON public.alerts(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_market_analysis_symbol ON public.market_analysis(symbol);
