import type { HistoricalData, MLPrediction, SpendingInsight, Transaction, SpendingAnalysis } from './types';

// Calculate standard deviation for volatility
function calculateStandardDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(avgSquaredDiff);
}

// Calculate percentage change
function calculateGrowth(startPrice: number, endPrice: number): number {
  if (startPrice === 0) return 0;
  return ((endPrice - startPrice) / startPrice) * 100;
}

// Simple Moving Average
function calculateSMA(data: number[], period: number): number[] {
  const sma: number[] = [];
  for (let i = period - 1; i < data.length; i++) {
    const sum = data.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
    sma.push(sum / period);
  }
  return sma;
}

// Exponential Moving Average
function calculateEMA(data: number[], period: number): number[] {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);
  
  // First EMA is SMA
  const firstSMA = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
  ema.push(firstSMA);
  
  for (let i = period; i < data.length; i++) {
    const newEMA = (data[i] - ema[ema.length - 1]) * multiplier + ema[ema.length - 1];
    ema.push(newEMA);
  }
  return ema;
}

// Relative Strength Index
function calculateRSI(data: number[], period: number = 14): number {
  if (data.length < period + 1) return 50;
  
  const changes = [];
  for (let i = 1; i < data.length; i++) {
    changes.push(data[i] - data[i - 1]);
  }
  
  const gains = changes.map(c => c > 0 ? c : 0);
  const losses = changes.map(c => c < 0 ? -c : 0);
  
  const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period;
  
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

// Analyze market data using ML-like statistical analysis
export function analyzeMarketData(
  historicalData: HistoricalData[],
  symbol: string,
  name: string
): MLPrediction {
  if (historicalData.length === 0) {
    return {
      symbol,
      fiveYearGrowth: 0,
      oneMonthGrowth: 0,
      volatilityScore: 0,
      isHighlyVolatile: false,
      trendDirection: 'neutral',
      confidence: 0,
      recommendations: ['Insufficient data for analysis']
    };
  }

  const closePrices = historicalData.map(d => d.close);
  const sortedByDate = [...historicalData].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate 5-year growth (if data available)
  const fiveYearsAgo = new Date();
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5);
  const fiveYearData = sortedByDate.filter(d => new Date(d.date) >= fiveYearsAgo);
  const fiveYearGrowth = fiveYearData.length > 0 
    ? calculateGrowth(fiveYearData[0].close, fiveYearData[fiveYearData.length - 1].close)
    : 0;

  // Calculate 1-month growth
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
  const oneMonthData = sortedByDate.filter(d => new Date(d.date) >= oneMonthAgo);
  const oneMonthGrowth = oneMonthData.length > 0
    ? calculateGrowth(oneMonthData[0].close, oneMonthData[oneMonthData.length - 1].close)
    : 0;

  // Calculate volatility (normalized standard deviation)
  const returns = [];
  for (let i = 1; i < closePrices.length; i++) {
    returns.push((closePrices[i] - closePrices[i - 1]) / closePrices[i - 1]);
  }
  const volatility = calculateStandardDeviation(returns) * Math.sqrt(252) * 100; // Annualized volatility
  const volatilityScore = Math.min(volatility, 100);
  const isHighlyVolatile = volatilityScore > 30;

  // Determine trend using moving averages
  const shortEMA = calculateEMA(closePrices, 12);
  const longEMA = calculateEMA(closePrices, 26);
  const rsi = calculateRSI(closePrices);
  
  let trendDirection: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  if (shortEMA.length > 0 && longEMA.length > 0) {
    const currentShortEMA = shortEMA[shortEMA.length - 1];
    const currentLongEMA = longEMA[longEMA.length - 1];
    
    if (currentShortEMA > currentLongEMA && rsi > 50) {
      trendDirection = 'bullish';
    } else if (currentShortEMA < currentLongEMA && rsi < 50) {
      trendDirection = 'bearish';
    }
  }

  // Calculate confidence based on data quality and consistency
  const dataPoints = historicalData.length;
  const confidence = Math.min(100, Math.max(0, (dataPoints / 252) * 50 + (100 - volatilityScore) / 2));

  // Generate recommendations
  const recommendations: string[] = [];
  
  if (isHighlyVolatile) {
    recommendations.push(`High volatility detected (${volatilityScore.toFixed(1)}%). Consider setting stop-loss orders.`);
  }
  
  if (trendDirection === 'bullish' && oneMonthGrowth > 0) {
    recommendations.push('Positive momentum detected. May be good for short-term holdings.');
  } else if (trendDirection === 'bearish' && oneMonthGrowth < 0) {
    recommendations.push('Negative momentum detected. Consider waiting for trend reversal.');
  }
  
  if (fiveYearGrowth > 50) {
    recommendations.push(`Strong 5-year performance (+${fiveYearGrowth.toFixed(1)}%). Good for long-term investment.`);
  } else if (fiveYearGrowth < -20) {
    recommendations.push(`Weak 5-year performance (${fiveYearGrowth.toFixed(1)}%). Review fundamentals before investing.`);
  }

  if (rsi > 70) {
    recommendations.push('RSI indicates overbought conditions. Price correction may occur.');
  } else if (rsi < 30) {
    recommendations.push('RSI indicates oversold conditions. Potential buying opportunity.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Market conditions appear stable. Monitor for significant changes.');
  }

  return {
    symbol,
    fiveYearGrowth,
    oneMonthGrowth,
    volatilityScore,
    isHighlyVolatile,
    trendDirection,
    confidence,
    recommendations
  };
}

// Analyze spending patterns
export function analyzeSpendingPatterns(
  transactions: Transaction[],
  spendingAnalysis: SpendingAnalysis[],
  categoryId: string,
  categoryName: string
): SpendingInsight {
  const categoryTransactions = transactions.filter(t => 
    t.category_id === categoryId && t.transaction_type === 'expense'
  );

  const analysis = spendingAnalysis.find(s => s.category_id === categoryId);
  
  // Calculate current period spending (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentTransactions = categoryTransactions.filter(t => 
    new Date(t.transaction_date) >= thirtyDaysAgo
  );
  
  const currentSpending = recentTransactions.reduce((sum, t) => sum + t.amount, 0);
  const averageSpending = analysis?.average_monthly || 0;
  
  const percentageOverAverage = averageSpending > 0 
    ? ((currentSpending - averageSpending) / averageSpending) * 100
    : 0;
  
  const isOverspending = percentageOverAverage > 20;

  // Generate reasoning and effect
  let reasoning = '';
  let effect = '';
  const suggestions: string[] = [];

  if (isOverspending) {
    reasoning = `Your ${categoryName} spending this month is ${percentageOverAverage.toFixed(0)}% higher than your typical average of ${averageSpending.toFixed(2)}.`;
    
    if (percentageOverAverage > 50) {
      effect = 'This significant increase may strain your monthly budget and reduce your savings capacity.';
      suggestions.push(`Set a strict limit of ${(averageSpending * 1.1).toFixed(2)} for ${categoryName} next month.`);
      suggestions.push('Review recent transactions to identify unnecessary expenses.');
    } else {
      effect = 'This moderate increase is notable but manageable with slight adjustments.';
      suggestions.push(`Try to reduce ${categoryName} spending by ${(percentageOverAverage / 2).toFixed(0)}% next week.`);
    }
    
    suggestions.push(`Consider creating a separate budget allocation for ${categoryName}.`);
  } else if (percentageOverAverage < -20) {
    reasoning = `Great job! Your ${categoryName} spending is ${Math.abs(percentageOverAverage).toFixed(0)}% below your average.`;
    effect = 'You are saving money in this category which can be allocated to savings or investments.';
    suggestions.push('Consider maintaining this spending pattern.');
    suggestions.push('You could allocate the savings to an emergency fund or investment.');
  } else {
    reasoning = `Your ${categoryName} spending is within normal range, close to your average of ${averageSpending.toFixed(2)}.`;
    effect = 'Your spending in this category is stable and predictable.';
    suggestions.push('Continue monitoring to maintain this balance.');
  }

  return {
    categoryId,
    categoryName,
    currentSpending,
    averageSpending,
    percentageOverAverage,
    isOverspending,
    reasoning,
    effect,
    suggestions
  };
}

// Detect anomalies in commodity prices
export function detectCommodityAnomalies(
  prices: { date: string; price: number }[],
  commodityName: string
): { isAnomaly: boolean; message: string; severity: 'low' | 'medium' | 'high' } {
  if (prices.length < 7) {
    return { isAnomaly: false, message: 'Insufficient data', severity: 'low' };
  }

  const priceValues = prices.map(p => p.price);
  const mean = priceValues.reduce((a, b) => a + b, 0) / priceValues.length;
  const stdDev = calculateStandardDeviation(priceValues);
  
  const latestPrice = priceValues[priceValues.length - 1];
  const zScore = stdDev > 0 ? (latestPrice - mean) / stdDev : 0;

  if (Math.abs(zScore) > 2.5) {
    return {
      isAnomaly: true,
      message: `${commodityName} price has ${zScore > 0 ? 'spiked' : 'dropped'} significantly (${Math.abs(zScore).toFixed(1)} standard deviations from average).`,
      severity: 'high'
    };
  } else if (Math.abs(zScore) > 1.5) {
    return {
      isAnomaly: true,
      message: `${commodityName} price shows unusual ${zScore > 0 ? 'increase' : 'decrease'} compared to recent trends.`,
      severity: 'medium'
    };
  }

  return {
    isAnomaly: false,
    message: `${commodityName} price is within normal range.`,
    severity: 'low'
  };
}

// Detect spending anomalies
export function detectSpendingAnomaly(
  monthlyAmounts: number[],
  currentMonth: number
): { isAnomaly: boolean; percentageOver: number } {
  if (monthlyAmounts.length < 2) {
    return { isAnomaly: false, percentageOver: 0 };
  }

  const avgSpending = monthlyAmounts.slice(0, -1).reduce((a, b) => a + b, 0) / (monthlyAmounts.length - 1);
  const percentageOver = avgSpending > 0 ? ((currentMonth - avgSpending) / avgSpending) * 100 : 0;
  
  return {
    isAnomaly: Math.abs(percentageOver) > 20,
    percentageOver
  };
}

// Generate spending insights
export function generateSpendingInsights(data: {
  categoryName: string;
  currentSpending: number;
  avgSpending: number;
  percentageOver: number;
  trend: string;
}): string {
  const { categoryName, currentSpending, avgSpending, percentageOver, trend } = data;
  
  if (percentageOver > 50) {
    return `Your ${categoryName} spending has increased significantly by ${percentageOver.toFixed(0)}% compared to your average. Current spending: ${currentSpending.toFixed(2)} vs average: ${avgSpending.toFixed(2)}.`;
  } else if (percentageOver > 20) {
    return `Your ${categoryName} spending is ${percentageOver.toFixed(0)}% higher than usual. Consider reviewing recent purchases in this category.`;
  } else if (percentageOver < -20) {
    return `Great job! Your ${categoryName} spending is ${Math.abs(percentageOver).toFixed(0)}% below your average. You're saving money in this category.`;
  } else {
    return `Your ${categoryName} spending is within normal range. Trend: ${trend}.`;
  }
}

// Simple spending pattern analysis for monthly data
export function analyzeSpendingPattern(monthlyAmounts: number[]): {
  trend: string;
  stdDeviation: number;
} {
  if (monthlyAmounts.length < 2) {
    return { trend: 'stable', stdDeviation: 0 };
  }

  // Calculate trend
  const firstHalf = monthlyAmounts.slice(0, Math.floor(monthlyAmounts.length / 2));
  const secondHalf = monthlyAmounts.slice(Math.floor(monthlyAmounts.length / 2));
  
  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
  
  const change = ((secondAvg - firstAvg) / firstAvg) * 100;
  
  let trend = 'stable';
  if (change > 10) trend = 'increasing';
  else if (change < -10) trend = 'decreasing';

  // Calculate standard deviation
  const mean = monthlyAmounts.reduce((a, b) => a + b, 0) / monthlyAmounts.length;
  const squaredDiffs = monthlyAmounts.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / monthlyAmounts.length;
  const stdDeviation = Math.sqrt(variance);

  return { trend, stdDeviation };
}

// Additional ML analysis functions for routes
export function analyzeGrowthTrend(data: number[]): {
  trend: 'bullish' | 'bearish' | 'neutral';
  growth: number;
} {
  if (data.length < 2) {
    return { trend: 'neutral', growth: 0 };
  }

  const firstValue = data[0];
  const lastValue = data[data.length - 1];
  const growth = ((lastValue - firstValue) / firstValue) * 100;

  let trend: 'bullish' | 'bearish' | 'neutral' = 'neutral';
  if (growth > 5) trend = 'bullish';
  else if (growth < -5) trend = 'bearish';

  return { trend, growth };
}

export function calculateVolatility(data: number[]): number {
  if (data.length < 2) return 0;
  
  const returns = [];
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1] !== 0) {
      returns.push((data[i] - data[i - 1]) / data[i - 1]);
    }
  }
  
  if (returns.length === 0) return 0;
  
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const squaredDiffs = returns.map(r => Math.pow(r - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / returns.length;
  const stdDev = Math.sqrt(variance);
  
  return stdDev * Math.sqrt(252) * 100; // Annualized volatility percentage
}

export function detectTrendDirection(data: number[]): 'up' | 'down' | 'stable' {
  if (data.length < 3) return 'stable';
  
  const recent = data.slice(-3);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const change = ((last - first) / first) * 100;
  
  if (change > 3) return 'up';
  if (change < -3) return 'down';
  return 'stable';
}

export function generateMLInsights(symbol: string, analysis: any): string[] {
  const insights: string[] = [];
  
  if (analysis.volatilityScore > 30) {
    insights.push(`${symbol} shows high volatility (${analysis.volatilityScore.toFixed(1)}%). Consider risk management strategies.`);
  }
  
  if (analysis.trendDirection === 'bullish') {
    insights.push(`${symbol} shows bullish momentum with positive trend indicators.`);
  } else if (analysis.trendDirection === 'bearish') {
    insights.push(`${symbol} shows bearish momentum. Exercise caution with new positions.`);
  }
  
  if (analysis.fiveYearGrowth > 20) {
    insights.push(`${symbol} has strong long-term performance (+${analysis.fiveYearGrowth.toFixed(1)}% over 5 years).`);
  }
  
  return insights;
}
