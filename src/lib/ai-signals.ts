// AI-Powered Signal Generation Engine
import { MarketData, TradingSignal, Strategy, IndicatorData, IndicatorType } from '@/types';
import { getMarketData } from '@/api/base';
import { getChainlinkPrice } from '@/api/chainlink';

// Technical Analysis Indicators
export class TechnicalIndicators {
  // Relative Strength Index (RSI)
  static calculateRSI(prices: number[], period: number = 14): number {
    if (prices.length < period + 1) return 50;

    const gains: number[] = [];
    const losses: number[] = [];

    for (let i = 1; i < prices.length; i++) {
      const change = prices[i] - prices[i - 1];
      gains.push(change > 0 ? change : 0);
      losses.push(change < 0 ? Math.abs(change) : 0);
    }

    const avgGain = gains.slice(-period).reduce((sum, gain) => sum + gain, 0) / period;
    const avgLoss = losses.slice(-period).reduce((sum, loss) => sum + loss, 0) / period;

    if (avgLoss === 0) return 100;

    const rs = avgGain / avgLoss;
    return 100 - (100 / (1 + rs));
  }

  // Moving Average Convergence Divergence (MACD)
  static calculateMACD(prices: number[]): { macd: number; signal: number; histogram: number } {
    const ema12 = this.calculateEMA(prices, 12);
    const ema26 = this.calculateEMA(prices, 26);
    const macd = ema12 - ema26;
    const signal = this.calculateEMA([macd], 9);
    const histogram = macd - signal;

    return { macd, signal, histogram };
  }

  // Exponential Moving Average
  static calculateEMA(prices: number[], period: number): number {
    if (prices.length < period) return prices[prices.length - 1] || 0;

    const multiplier = 2 / (period + 1);
    let ema = prices.slice(0, period).reduce((sum, price) => sum + price, 0) / period;

    for (let i = period; i < prices.length; i++) {
      ema = (prices[i] - ema) * multiplier + ema;
    }

    return ema;
  }

  // Bollinger Bands
  static calculateBollingerBands(prices: number[], period: number = 20, stdDev: number = 2) {
    if (prices.length < period) return { upper: 0, middle: 0, lower: 0 };

    const sma = prices.slice(-period).reduce((sum, price) => sum + price, 0) / period;
    const variance = prices.slice(-period).reduce((sum, price) => sum + Math.pow(price - sma, 2), 0) / period;
    const std = Math.sqrt(variance);

    return {
      upper: sma + (stdDev * std),
      middle: sma,
      lower: sma - (stdDev * std),
    };
  }

  // Volume analysis
  static analyzeVolume(currentVolume: number, avgVolume: number): 'high' | 'normal' | 'low' {
    if (currentVolume > avgVolume * 1.5) return 'high';
    if (currentVolume < avgVolume * 0.5) return 'low';
    return 'normal';
  }
}

// AI Signal Generation Engine
export class SignalGenerator {
  private static readonly CONFIDENCE_THRESHOLDS = {
    high: 0.8,
    medium: 0.6,
    low: 0.4,
  };

  // Generate trading signals based on market data and strategy
  static async generateSignals(
    strategy: Strategy,
    marketData: MarketData[]
  ): Promise<TradingSignal[]> {
    const signals: TradingSignal[] = [];

    for (const data of marketData) {
      const signal = await this.analyzeMarketData(strategy, data);
      if (signal) {
        signals.push(signal);
      }
    }

    return signals;
  }

  // Analyze single market data point
  private static async analyzeMarketData(
    strategy: Strategy,
    marketData: MarketData
  ): Promise<TradingSignal | null> {
    try {
      // Calculate indicators
      const indicators = await this.calculateIndicators(marketData);

      // Evaluate strategy conditions
      const conditionResults = this.evaluateConditions(strategy.conditions, indicators);

      // Determine signal type and strength
      const signalAnalysis = this.analyzeSignalConditions(conditionResults, indicators);

      if (!signalAnalysis.signal) return null;

      // Calculate confidence score
      const confidence = this.calculateConfidence(signalAnalysis, indicators);

      if (confidence < this.CONFIDENCE_THRESHOLDS.low) return null;

      return {
        signalId: `signal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        strategyId: strategy.strategyId,
        type: signalAnalysis.type,
        strength: signalAnalysis.strength,
        price: marketData.price,
        timestamp: new Date(),
        indicators,
        confidence,
      };
    } catch (error) {
      console.error('Error analyzing market data:', error);
      return null;
    }
  }

  // Calculate technical indicators
  private static async calculateIndicators(marketData: MarketData): Promise<IndicatorData[]> {
    const indicators: IndicatorData[] = [];

    // RSI
    const rsi = TechnicalIndicators.calculateRSI([marketData.price]); // Simplified
    indicators.push({
      name: 'rsi',
      value: rsi,
      signal: rsi > 70 ? 'bearish' : rsi < 30 ? 'bullish' : 'neutral',
    });

    // MACD
    const macd = TechnicalIndicators.calculateMACD([marketData.price]);
    indicators.push({
      name: 'macd',
      value: macd.macd,
      signal: macd.macd > 0 ? 'bullish' : 'bearish',
    });

    // Moving Average (simplified)
    const ma = TechnicalIndicators.calculateEMA([marketData.price], 20);
    indicators.push({
      name: 'moving_average',
      value: ma,
      signal: marketData.price > ma ? 'bullish' : 'bearish',
    });

    // Bollinger Bands
    const bb = TechnicalIndicators.calculateBollingerBands([marketData.price]);
    indicators.push({
      name: 'bollinger_bands',
      value: bb.middle,
      signal: marketData.price > bb.upper ? 'bearish' : marketData.price < bb.lower ? 'bullish' : 'neutral',
    });

    // Volume
    indicators.push({
      name: 'volume',
      value: marketData.volume,
      signal: marketData.volume > 100000 ? 'bullish' : 'neutral', // Simplified
    });

    // Price Action
    indicators.push({
      name: 'price_action',
      value: marketData.price,
      signal: 'neutral', // Would need historical data for proper analysis
    });

    return indicators;
  }

  // Evaluate strategy conditions
  private static evaluateConditions(
    conditions: Strategy['conditions'],
    indicators: IndicatorData[]
  ): boolean[] {
    return conditions.map(condition => {
      const indicator = indicators.find(ind => ind.name === condition.indicator);
      if (!indicator) return false;

      switch (condition.operator) {
        case 'gt':
          return indicator.value > condition.value;
        case 'lt':
          return indicator.value < condition.value;
        case 'eq':
          return Math.abs(indicator.value - condition.value) < 0.01;
        case 'gte':
          return indicator.value >= condition.value;
        case 'lte':
          return indicator.value <= condition.value;
        default:
          return false;
      }
    });
  }

  // Analyze signal conditions
  private static analyzeSignalConditions(
    conditionResults: boolean[],
    indicators: IndicatorData[]
  ): { signal: boolean; type: 'buy' | 'sell'; strength: number } {
    const bullishConditions = conditionResults.filter((result, index) => {
      const condition = indicators[index];
      return result && condition?.signal === 'bullish';
    }).length;

    const bearishConditions = conditionResults.filter((result, index) => {
      const condition = indicators[index];
      return result && condition?.signal === 'bearish';
    }).length;

    const totalConditions = conditionResults.length;
    const bullishRatio = bullishConditions / totalConditions;
    const bearishRatio = bearishConditions / totalConditions;

    if (bullishRatio > bearishRatio && bullishRatio > 0.6) {
      return {
        signal: true,
        type: 'buy',
        strength: bullishRatio,
      };
    }

    if (bearishRatio > bullishRatio && bearishRatio > 0.6) {
      return {
        signal: true,
        type: 'sell',
        strength: bearishRatio,
      };
    }

    return {
      signal: false,
      type: 'buy',
      strength: 0,
    };
  }

  // Calculate confidence score
  private static calculateConfidence(
    signalAnalysis: { signal: boolean; type: 'buy' | 'sell'; strength: number },
    indicators: IndicatorData[]
  ): number {
    if (!signalAnalysis.signal) return 0;

    let confidence = signalAnalysis.strength;

    // Boost confidence based on indicator agreement
    const agreeingIndicators = indicators.filter(ind =>
      ind.signal === (signalAnalysis.type === 'buy' ? 'bullish' : 'bearish')
    ).length;

    const agreementRatio = agreeingIndicators / indicators.length;
    confidence = (confidence + agreementRatio) / 2;

    // Apply risk adjustments
    confidence = Math.min(confidence, 0.95); // Cap at 95%

    return confidence;
  }

  // Backtest strategy against historical data
  static async backtestStrategy(
    strategy: Strategy,
    historicalData: MarketData[]
  ): Promise<{
    totalTrades: number;
    winRate: number;
    profitLoss: number;
    maxDrawdown: number;
    sharpeRatio: number;
  }> {
    const signals = await this.generateSignals(strategy, historicalData);

    let totalTrades = 0;
    let winningTrades = 0;
    let profitLoss = 0;
    let maxDrawdown = 0;
    let peak = 0;
    let trough = 0;

    for (const signal of signals) {
      totalTrades++;

      // Simulate trade execution (simplified)
      const entryPrice = signal.price;
      const exitPrice = signal.type === 'buy'
        ? entryPrice * (1 + Math.random() * 0.1) // Random profit/loss
        : entryPrice * (1 - Math.random() * 0.1);

      const tradePnL = signal.type === 'buy'
        ? exitPrice - entryPrice
        : entryPrice - exitPrice;

      profitLoss += tradePnL;

      if (tradePnL > 0) {
        winningTrades++;
      }

      // Calculate drawdown
      const currentValue = profitLoss;
      if (currentValue > peak) {
        peak = currentValue;
        trough = currentValue;
      }
      if (currentValue < trough) {
        trough = currentValue;
      }
      const drawdown = peak - trough;
      maxDrawdown = Math.max(maxDrawdown, drawdown);
    }

    const winRate = totalTrades > 0 ? winningTrades / totalTrades : 0;
    const sharpeRatio = profitLoss / (maxDrawdown || 1); // Simplified

    return {
      totalTrades,
      winRate,
      profitLoss,
      maxDrawdown,
      sharpeRatio,
    };
  }

  // Get market sentiment analysis
  static async analyzeMarketSentiment(tokenAddress: string): Promise<{
    sentiment: 'bullish' | 'bearish' | 'neutral';
    score: number;
    factors: string[];
  }> {
    try {
      const marketData = await getMarketData(tokenAddress);

      const factors: string[] = [];
      let bullishScore = 0;
      let bearishScore = 0;

      // RSI Analysis
      const rsi = marketData.indicators.rsi;
      if (rsi > 70) {
        bearishScore += 0.3;
        factors.push('RSI indicates overbought conditions');
      } else if (rsi < 30) {
        bullishScore += 0.3;
        factors.push('RSI indicates oversold conditions');
      }

      // MACD Analysis
      const macd = marketData.indicators.macd;
      if (macd > 0) {
        bullishScore += 0.2;
        factors.push('MACD shows bullish momentum');
      } else {
        bearishScore += 0.2;
        factors.push('MACD shows bearish momentum');
      }

      // Volume Analysis
      const volume = marketData.indicators.volume;
      if (volume > 100000) {
        bullishScore += 0.2;
        factors.push('High trading volume indicates strong interest');
      }

      const totalScore = bullishScore - bearishScore;

      let sentiment: 'bullish' | 'bearish' | 'neutral';
      if (totalScore > 0.2) {
        sentiment = 'bullish';
      } else if (totalScore < -0.2) {
        sentiment = 'bearish';
      } else {
        sentiment = 'neutral';
      }

      return {
        sentiment,
        score: Math.abs(totalScore),
        factors,
      };
    } catch (error) {
      console.error('Error analyzing market sentiment:', error);
      return {
        sentiment: 'neutral',
        score: 0,
        factors: ['Analysis failed'],
      };
    }
  }
}

