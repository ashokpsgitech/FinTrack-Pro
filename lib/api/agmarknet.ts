import type { CommodityPrice } from '../types';

// AGMARKNET API wrapper for commodity prices
// Note: AGMARKNET (Agricultural Marketing Network) provides Indian commodity prices
// We'll use a simulated API structure that mirrors real commodity data patterns

const COMMODITY_CATEGORIES = {
  vegetables: [
    'Tomato', 'Potato', 'Onion', 'Cabbage', 'Cauliflower', 'Carrot', 'Brinjal',
    'Capsicum', 'Green Chilli', 'Cucumber', 'Beans', 'Peas', 'Spinach', 'Radish'
  ],
  fruits: [
    'Apple', 'Banana', 'Orange', 'Mango', 'Grapes', 'Papaya', 'Watermelon',
    'Pomegranate', 'Guava', 'Pineapple', 'Lemon', 'Coconut'
  ],
  groceries: [
    'Rice', 'Wheat', 'Sugar', 'Salt', 'Dal (Arhar)', 'Dal (Urad)', 'Dal (Moong)',
    'Mustard Oil', 'Groundnut Oil', 'Turmeric', 'Red Chilli', 'Coriander'
  ]
};

const MARKETS = [
  'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 
  'Ahmedabad', 'Pune', 'Jaipur', 'Lucknow'
];

// Simulated base prices (in INR per kg/unit)
const BASE_PRICES: Record<string, number> = {
  'Tomato': 40, 'Potato': 25, 'Onion': 35, 'Cabbage': 20, 'Cauliflower': 30,
  'Carrot': 35, 'Brinjal': 30, 'Capsicum': 80, 'Green Chilli': 60, 'Cucumber': 25,
  'Beans': 70, 'Peas': 80, 'Spinach': 30, 'Radish': 25,
  'Apple': 150, 'Banana': 40, 'Orange': 60, 'Mango': 100, 'Grapes': 80,
  'Papaya': 40, 'Watermelon': 20, 'Pomegranate': 120, 'Guava': 50, 'Pineapple': 40,
  'Lemon': 80, 'Coconut': 30,
  'Rice': 45, 'Wheat': 30, 'Sugar': 42, 'Salt': 20, 'Dal (Arhar)': 120,
  'Dal (Urad)': 100, 'Dal (Moong)': 110, 'Mustard Oil': 180, 'Groundnut Oil': 160,
  'Turmeric': 120, 'Red Chilli': 200, 'Coriander': 90
};

// Generate realistic price variation based on date and market
function generatePrice(basePrice: number, date: Date, market: string): { min: number; max: number; modal: number } {
  // Add seasonal variation
  const month = date.getMonth();
  const seasonalFactor = 1 + Math.sin((month - 3) * Math.PI / 6) * 0.15;
  
  // Add market-specific variation
  const marketIndex = MARKETS.indexOf(market);
  const marketFactor = 1 + (marketIndex - 5) * 0.02;
  
  // Add daily random variation
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const dailyFactor = 1 + Math.sin(dayOfYear * 0.1) * 0.1;
  
  const adjustedPrice = basePrice * seasonalFactor * marketFactor * dailyFactor;
  
  const min = adjustedPrice * 0.85;
  const max = adjustedPrice * 1.15;
  const modal = adjustedPrice;
  
  return {
    min: Math.round(min * 100) / 100,
    max: Math.round(max * 100) / 100,
    modal: Math.round(modal * 100) / 100
  };
}

// Get commodity prices for a specific date
export async function getCommodityPrices(
  category?: 'vegetables' | 'fruits' | 'groceries',
  market?: string,
  date?: Date
): Promise<CommodityPrice[]> {
  const targetDate = date || new Date();
  const targetMarket = market || 'Delhi';
  
  let commodities: string[];
  if (category) {
    commodities = COMMODITY_CATEGORIES[category];
  } else {
    commodities = [
      ...COMMODITY_CATEGORIES.vegetables,
      ...COMMODITY_CATEGORIES.fruits,
      ...COMMODITY_CATEGORIES.groceries
    ];
  }

  return commodities.map(commodity => {
    const basePrice = BASE_PRICES[commodity] || 50;
    const prices = generatePrice(basePrice, targetDate, targetMarket);
    
    return {
      commodity,
      market: targetMarket,
      price: prices.modal,
      unit: 'kg',
      arrival_date: targetDate.toISOString().split('T')[0],
      min_price: prices.min,
      max_price: prices.max,
      modal_price: prices.modal
    };
  });
}

// Get historical prices for a commodity
export async function getCommodityHistory(
  commodity: string,
  market: string = 'Delhi',
  days: number = 30
): Promise<{ date: string; price: number }[]> {
  const history: { date: string; price: number }[] = [];
  const basePrice = BASE_PRICES[commodity] || 50;
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const prices = generatePrice(basePrice, date, market);
    
    history.push({
      date: date.toISOString().split('T')[0],
      price: prices.modal
    });
  }
  
  return history;
}

// Search for commodities
export async function searchCommodities(query: string): Promise<{ name: string; category: string }[]> {
  const results: { name: string; category: string }[] = [];
  const lowerQuery = query.toLowerCase();
  
  for (const [category, commodities] of Object.entries(COMMODITY_CATEGORIES)) {
    for (const commodity of commodities) {
      if (commodity.toLowerCase().includes(lowerQuery)) {
        results.push({ name: commodity, category });
      }
    }
  }
  
  return results;
}

// Get all available markets
export function getMarkets(): string[] {
  return MARKETS;
}

// Get all commodity categories
export function getCommodityCategories(): Record<string, string[]> {
  return COMMODITY_CATEGORIES;
}

// Get price trends for analysis
export async function getCommodityTrends(
  commodity: string,
  market: string = 'Delhi'
): Promise<{
  currentPrice: number;
  weekAgoPrice: number;
  monthAgoPrice: number;
  weekChange: number;
  monthChange: number;
  trend: 'up' | 'down' | 'stable';
}> {
  const basePrice = BASE_PRICES[commodity] || 50;
  
  const today = new Date();
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date(today);
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  
  const currentPrice = generatePrice(basePrice, today, market).modal;
  const weekAgoPrice = generatePrice(basePrice, weekAgo, market).modal;
  const monthAgoPrice = generatePrice(basePrice, monthAgo, market).modal;
  
  const weekChange = ((currentPrice - weekAgoPrice) / weekAgoPrice) * 100;
  const monthChange = ((currentPrice - monthAgoPrice) / monthAgoPrice) * 100;
  
  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (weekChange > 5) trend = 'up';
  else if (weekChange < -5) trend = 'down';
  
  return {
    currentPrice,
    weekAgoPrice,
    monthAgoPrice,
    weekChange: Math.round(weekChange * 100) / 100,
    monthChange: Math.round(monthChange * 100) / 100,
    trend
  };
}

// Alias function for compatibility with existing routes
export const getCommodityPrice = getCommodityPrices;
