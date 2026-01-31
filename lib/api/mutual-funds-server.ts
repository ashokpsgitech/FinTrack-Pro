import type { StockQuote, HistoricalData } from '../types';

// Types for JSON mutual fund data
interface MutualFundData {
  schemeCode: number;
  schemeName: string;
  isinGrowth?: string | null;
  isinDivReinvestment?: string | null;
}

// Enhanced mutual fund data with trends
interface EnhancedMutualFund extends MutualFundData {
  currentNAV: number;
  previousNAV: number;
  change: number;
  changePercent: number;
  ytdReturn: number;
  oneYearReturn: number;
  threeYearReturn: number;
  fiveYearReturn: number;
  riskLevel: 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High';
  fundCategory: string;
  aum: number;
  expenseRatio: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  volatility: number;
  sharpeRatio: number;
}

// In-memory cache for mutual funds data
let mutualFundsCache: EnhancedMutualFund[] = [];
let lastCacheUpdate = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fund category mapping based on scheme name patterns
function categorizeFund(schemeName: string): string {
  const name = schemeName.toLowerCase();
  
  if (name.includes('liquid')) return 'Liquid Fund';
  if (name.includes('income') || name.includes('gilt')) return 'Income Fund';
  if (name.includes('large') && name.includes('mid')) return 'Large & Mid Cap Fund';
  if (name.includes('large') && name.includes('cap')) return 'Large Cap Fund';
  if (name.includes('mid') && name.includes('cap')) return 'Mid Cap Fund';
  if (name.includes('small') && name.includes('cap')) return 'Small Cap Fund';
  if (name.includes('hybrid') || name.includes('balanced')) return 'Hybrid Fund';
  if (name.includes('elss')) return 'ELSS Fund';
  if (name.includes('index')) return 'Index Fund';
  if (name.includes('sectoral') || name.includes('thematic')) return 'Sectoral/Thematic Fund';
  
  return 'Other Fund';
}

// Risk level based on fund category
function getRiskLevel(category: string): 'Very Low' | 'Low' | 'Moderate' | 'High' | 'Very High' {
  switch (category) {
    case 'Liquid Fund': return 'Very Low';
    case 'Income Fund': return 'Low';
    case 'Hybrid Fund': return 'Moderate';
    case 'Index Fund': return 'Moderate';
    case 'Large Cap Fund': return 'Moderate';
    case 'Large & Mid Cap Fund': return 'High';
    case 'Mid Cap Fund': return 'High';
    case 'Small Cap Fund': return 'Very High';
    case 'ELSS Fund': return 'High';
    case 'Sectoral/Thematic Fund': return 'Very High';
    default: return 'Moderate';
  }
}

// Generate realistic returns based on fund category and market conditions
function generateReturns(category: string, schemeCode: number) {
  // Use schemeCode as seed for consistent random values
  const seed = schemeCode % 1000;
  const random = (min: number, max: number) => {
    const x = Math.sin(seed) * 10000;
    return min + (x - Math.floor(x)) * (max - min);
  };

  const baseReturns: Record<string, { ytd: number; oneYear: number; threeYear: number; fiveYear: number }> = {
    'Liquid Fund': { ytd: 2.5, oneYear: 6.8, threeYear: 6.5, fiveYear: 6.7 },
    'Income Fund': { ytd: 4.2, oneYear: 8.1, threeYear: 7.8, fiveYear: 7.9 },
    'Hybrid Fund': { ytd: 8.5, oneYear: 12.3, threeYear: 11.8, fiveYear: 12.1 },
    'Index Fund': { ytd: 9.2, oneYear: 14.5, threeYear: 13.2, fiveYear: 13.8 },
    'Large Cap Fund': { ytd: 10.8, oneYear: 16.7, threeYear: 15.2, fiveYear: 15.9 },
    'Large & Mid Cap Fund': { ytd: 12.5, oneYear: 18.9, threeYear: 17.1, fiveYear: 17.8 },
    'Mid Cap Fund': { ytd: 13.2, oneYear: 20.1, threeYear: 18.5, fiveYear: 19.2 },
    'Small Cap Fund': { ytd: 14.8, oneYear: 22.3, threeYear: 20.7, fiveYear: 21.4 },
    'ELSS Fund': { ytd: 11.5, oneYear: 17.8, threeYear: 16.3, fiveYear: 16.9 },
    'Sectoral/Thematic Fund': { ytd: 15.5, oneYear: 24.2, threeYear: 21.8, fiveYear: 22.6 },
    'Other Fund': { ytd: 8.0, oneYear: 13.5, threeYear: 12.8, fiveYear: 13.2 }
  };

  const base = baseReturns[category] || baseReturns['Other Fund'];
  
  // Add some variation based on scheme code
  const variation = random(-0.3, 0.3);
  
  return {
    ytdReturn: Math.max(0, base.ytd + base.ytd * variation),
    oneYearReturn: Math.max(0, base.oneYear + base.oneYear * variation),
    threeYearReturn: Math.max(0, base.threeYear + base.threeYear * variation),
    fiveYearReturn: Math.max(0, base.fiveYear + base.fiveYear * variation)
  };
}

// Generate NAV based on fund category and returns
function generateNAV(category: string, returns: any, schemeCode: number) {
  const seed = schemeCode % 1000;
  const random = (min: number, max: number) => {
    const x = Math.sin(seed) * 10000;
    return min + (x - Math.floor(x)) * (max - min);
  };

  let baseNAV = 100;
  
  switch (category) {
    case 'Liquid Fund': baseNAV = random(1000, 1050); break;
    case 'Income Fund': baseNAV = random(20, 50); break;
    case 'Large Cap Fund': baseNAV = random(50, 150); break;
    case 'Large & Mid Cap Fund': baseNAV = random(40, 120); break;
    case 'Mid Cap Fund': baseNAV = random(30, 100); break;
    case 'Small Cap Fund': baseNAV = random(25, 80); break;
    case 'Hybrid Fund': baseNAV = random(35, 90); break;
    case 'ELSS Fund': baseNAV = random(45, 110); break;
    case 'Index Fund': baseNAV = random(40, 95); break;
    case 'Sectoral/Thematic Fund': baseNAV = random(20, 70); break;
    default: baseNAV = random(10, 100);
  }

  // Adjust NAV based on recent performance
  const dailyChange = (returns.oneYearReturn / 365) * random(0.8, 1.2);
  const currentNAV = baseNAV * (1 + dailyChange / 100);
  const previousNAV = baseNAV;

  return {
    currentNAV: Math.round(currentNAV * 100) / 100,
    previousNAV: Math.round(previousNAV * 100) / 100,
    change: Math.round((currentNAV - previousNAV) * 100) / 100,
    changePercent: Math.round(((currentNAV - previousNAV) / previousNAV) * 10000) / 100
  };
}

// Calculate volatility based on fund category
function calculateVolatility(category: string): number {
  const volatilityMap: Record<string, number> = {
    'Liquid Fund': 0.5,
    'Income Fund': 2.1,
    'Hybrid Fund': 8.5,
    'Index Fund': 12.3,
    'Large Cap Fund': 14.2,
    'Large & Mid Cap Fund': 16.8,
    'Mid Cap Fund': 18.9,
    'Small Cap Fund': 22.1,
    'ELSS Fund': 16.5,
    'Sectoral/Thematic Fund': 24.3,
    'Other Fund': 10.0
  };
  
  return volatilityMap[category] || 10.0;
}

// Calculate Sharpe ratio (simplified)
function calculateSharpeRatio(returns: number, volatility: number): number {
  const riskFreeRate = 6.5; // Assume 6.5% risk-free rate
  return Math.round(((returns - riskFreeRate) / volatility) * 100) / 100;
}

// Determine trend based on recent performance
function determineTrend(ytdReturn: number, oneYearReturn: number): 'bullish' | 'bearish' | 'neutral' {
  if (ytdReturn > 12 && oneYearReturn > 15) return 'bullish';
  if (ytdReturn < 3 || oneYearReturn < 8) return 'bearish';
  return 'neutral';
}

// Sample mutual funds data (server-side only)
const sampleMutualFunds: MutualFundData[] = [
  { schemeCode: 100027, schemeName: "Grindlays Super Saver Income Fund-GSSIF-Half Yearly Dividend" },
  { schemeCode: 100033, schemeName: "Aditya Birla Sun Life Large & Mid Cap Fund - Regular Growth" },
  { schemeCode: 100042, schemeName: "Aditya Birla Sun Life Liquid Fund-Retail (Growth)" },
  { schemeCode: 100051, schemeName: "Aditya Birla Sun Life Liquid Fund -weekly IDCW" },
  { schemeCode: 100037, schemeName: "Aditya Birla Sun Life Income Fund - Regular - Quarterly IDCW" },
  { schemeCode: 100038, schemeName: "Aditya Birla Sun Life Income Fund - Growth - Regular Plan" },
  { schemeCode: 100041, schemeName: "Aditya Birla Sun Life Liquid Fund -Institutional - IDCW" },
  { schemeCode: 100043, schemeName: "Aditya Birla Sun Life Liquid Fund-Institutional (Growth)" },
  { schemeCode: 100044, schemeName: "Aditya Birla Sun Life Liquid Fund -Retail - IDCW" },
  { schemeCode: 100046, schemeName: "Aditya Birla Sun Life Liquid Fund -Daily IDCW" }
];

// Load and parse JSON data with enhancements (server-side simulation)
async function loadMutualFundsData(): Promise<EnhancedMutualFund[]> {
  try {
    const funds = sampleMutualFunds; // Use sample data instead of file system

    const enhancedFunds: EnhancedMutualFund[] = funds.map(fund => {
      const category = categorizeFund(fund.schemeName);
      const riskLevel = getRiskLevel(category);
      const returns = generateReturns(category, fund.schemeCode);
      const nav = generateNAV(category, returns, fund.schemeCode);
      const volatility = calculateVolatility(category);
      const sharpeRatio = calculateSharpeRatio(returns.oneYearReturn, volatility);
      const trend = determineTrend(returns.ytdReturn, returns.oneYearReturn);

      return {
        ...fund,
        currentNAV: nav.currentNAV,
        previousNAV: nav.previousNAV,
        change: nav.change,
        changePercent: nav.changePercent,
        ytdReturn: Math.round(returns.ytdReturn * 100) / 100,
        oneYearReturn: Math.round(returns.oneYearReturn * 100) / 100,
        threeYearReturn: Math.round(returns.threeYearReturn * 100) / 100,
        fiveYearReturn: Math.round(returns.fiveYearReturn * 100) / 100,
        riskLevel,
        fundCategory: category,
        aum: Math.round((fund.schemeCode % 10000) * 10 + Math.random() * 5000), // Simulated AUM
        expenseRatio: Math.round((0.5 + Math.random() * 2) * 100) / 100, // 0.5% to 2.5%
        trend,
        volatility: Math.round(volatility * 100) / 100,
        sharpeRatio
      };
    });

    console.log(`Loaded and enhanced ${enhancedFunds.length} mutual funds with trends`);
    return enhancedFunds;
  } catch (error) {
    console.error('Error loading mutual funds data:', error);
    return [];
  }
}

// Get cached data or reload if needed
export async function getMutualFundsData(): Promise<EnhancedMutualFund[]> {
  const now = Date.now();
  
  if (mutualFundsCache.length === 0 || (now - lastCacheUpdate) > CACHE_DURATION) {
    mutualFundsCache = await loadMutualFundsData();
    lastCacheUpdate = now;
  }
  
  return mutualFundsCache;
}

// Search mutual funds by name or code
export async function searchMutualFunds(query: string): Promise<{ symbol: string; name: string; type: string; category: string; trend: string }[]> {
  const funds = await getMutualFundsData();
  const lowerQuery = query.toLowerCase();
  
  return funds
    .filter(fund => 
      fund.schemeName.toLowerCase().includes(lowerQuery) ||
      fund.schemeCode.toString().includes(lowerQuery) ||
      fund.fundCategory.toLowerCase().includes(lowerQuery)
    )
    .slice(0, 10) // Limit results
    .map(fund => ({
      symbol: fund.schemeCode.toString(),
      name: fund.schemeName,
      type: 'mutual_fund',
      category: fund.fundCategory,
      trend: fund.trend
    }));
}

// Get mutual fund quote with enhanced data
export async function getMutualFundQuote(symbol: string): Promise<StockQuote | null> {
  const funds = await getMutualFundsData();
  const fund = funds.find(f => f.schemeCode.toString() === symbol);
  
  if (!fund) return null;

  return {
    symbol: fund.schemeCode.toString(),
    name: fund.schemeName,
    price: fund.currentNAV,
    change: fund.change,
    changePercent: fund.changePercent,
    volume: 0, // Not applicable for mutual funds
    marketCap: fund.aum * 10000000, // Convert to actual number
    high52Week: fund.currentNAV * 1.2,
    low52Week: fund.currentNAV * 0.8,
  };
}

// Get enhanced fund details
export async function getMutualFundDetails(symbol: string): Promise<EnhancedMutualFund | null> {
  const funds = await getMutualFundsData();
  return funds.find(f => f.schemeCode.toString() === symbol) || null;
}

// Generate historical data based on fund performance
export async function getMutualFundHistory(
  symbol: string,
  period: '1mo' | '3mo' | '6mo' | '1y' | '5y' = '1y'
): Promise<HistoricalData[]> {
  const funds = await getMutualFundsData();
  const fund = funds.find(f => f.schemeCode.toString() === symbol);
  
  if (!fund) return [];

  const periodDays = {
    '1mo': 30,
    '3mo': 90,
    '6mo': 180,
    '1y': 365,
    '5y': 1825
  };

  const days = periodDays[period];
  const historicalData: HistoricalData[] = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Generate realistic historical data based on fund's returns and volatility
  let currentNAV = fund.currentNAV;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    // Calculate daily return based on annual return and volatility
    const dailyReturn = (fund.oneYearReturn / 365) + (Math.random() - 0.5) * (fund.volatility / 100);
    currentNAV = currentNAV / (1 + dailyReturn / 100);
    
    historicalData.push({
      date: date.toISOString().split('T')[0],
      open: currentNAV * 1.005,
      high: currentNAV * 1.015,
      low: currentNAV * 0.985,
      close: currentNAV,
      volume: 0
    });
  }

  return historicalData.reverse();
}

// Get top performing funds
export async function getTopPerformingFunds(limit: number = 10): Promise<EnhancedMutualFund[]> {
  const funds = await getMutualFundsData();
  return funds
    .sort((a, b) => b.oneYearReturn - a.oneYearReturn)
    .slice(0, limit);
}

// Get funds by category
export async function getFundsByCategory(category: string): Promise<EnhancedMutualFund[]> {
  const funds = await getMutualFundsData();
  return funds.filter(fund => fund.fundCategory.toLowerCase().includes(category.toLowerCase()));
}

// Get multiple mutual fund quotes
export async function getMultipleMutualFundQuotes(symbols: string[]): Promise<StockQuote[]> {
  const funds = await getMutualFundsData();
  const quotes: StockQuote[] = [];

  for (const symbol of symbols) {
    const fund = funds.find(f => f.schemeCode.toString() === symbol);
    if (fund) {
      const quote = await getMutualFundQuote(symbol);
      if (quote) quotes.push(quote);
    }
  }

  return quotes;
}

// Get all mutual funds (for admin/overview purposes)
export async function getAllMutualFunds(): Promise<EnhancedMutualFund[]> {
  return await getMutualFundsData();
}

// Force refresh cache
export async function refreshMutualFundsCache(): Promise<void> {
  mutualFundsCache = [];
  lastCacheUpdate = 0;
  await getMutualFundsData();
}
