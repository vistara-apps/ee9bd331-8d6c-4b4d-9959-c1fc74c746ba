// Data Models for DegenGPT

export interface User {
  userId: string;
  farcasterId?: string;
  walletAddress: string;
  subscriptionTier: 'free' | 'basic' | 'premium';
  activeStrategies: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Strategy {
  strategyId: string;
  userId: string;
  name: string;
  description?: string;
  conditions: StrategyCondition[];
  riskParameters: RiskParameters;
  backtestResults?: BacktestResult;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface StrategyCondition {
  id: string;
  type: 'indicator' | 'price' | 'volume' | 'custom';
  indicator?: IndicatorType;
  operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
  value: number;
  timeframe?: string;
}

export interface RiskParameters {
  stopLoss: number;
  takeProfit: number;
  maxPositionSize: number;
  maxDrawdown: number;
}

export interface BacktestResult {
  totalTrades: number;
  winRate: number;
  profitLoss: number;
  maxDrawdown: number;
  sharpeRatio: number;
}

export interface TradeExecution {
  executionId: string;
  strategyId: string;
  signalTimestamp: Date;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  status: 'pending' | 'executed' | 'cancelled' | 'failed';
  fees: number;
  pnl?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TradingSignal {
  signalId: string;
  strategyId: string;
  type: 'buy' | 'sell';
  strength: number; // 0-1
  price: number;
  timestamp: Date;
  indicators: IndicatorData[];
  confidence: number; // 0-1
}

export interface IndicatorData {
  name: IndicatorType;
  value: number;
  signal: 'bullish' | 'bearish' | 'neutral';
}

export type IndicatorType =
  | 'rsi'
  | 'macd'
  | 'moving_average'
  | 'bollinger_bands'
  | 'volume'
  | 'price_action';

export interface MarketData {
  symbol: string;
  price: number;
  volume: number;
  timestamp: Date;
  indicators: Record<IndicatorType, number>;
}

export interface FarcasterFrame {
  title: string;
  description: string;
  image: string;
  buttons: FrameButton[];
}

export interface FrameButton {
  label: string;
  action: 'post' | 'link' | 'mint';
  target?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface SignalCardProps extends BaseComponentProps {
  signal: TradingSignal;
  onExecute?: (signalId: string) => void;
  onDismiss?: (signalId: string) => void;
}

export interface StrategyBuilderProps extends BaseComponentProps {
  strategy?: Strategy;
  onSave?: (strategy: Strategy) => void;
  onCancel?: () => void;
}

export interface ParameterSliderProps extends BaseComponentProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  type?: 'float' | 'integer' | 'percentage';
}

// Hook Types
export interface UseWalletReturn {
  address?: string;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchNetwork: (chainId: number) => Promise<void>;
}

export interface UseStrategiesReturn {
  strategies: Strategy[];
  loading: boolean;
  createStrategy: (strategy: Omit<Strategy, 'strategyId' | 'createdAt' | 'updatedAt'>) => Promise<Strategy>;
  updateStrategy: (id: string, updates: Partial<Strategy>) => Promise<Strategy>;
  deleteStrategy: (id: string) => Promise<void>;
}

export interface UseSignalsReturn {
  signals: TradingSignal[];
  loading: boolean;
  executeSignal: (signalId: string) => Promise<void>;
  dismissSignal: (signalId: string) => Promise<void>;
}

// Error Types
export class DegenGPTError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'DegenGPTError';
  }
}

// Constants
export const INDICATOR_TYPES: Record<IndicatorType, string> = {
  rsi: 'Relative Strength Index',
  macd: 'Moving Average Convergence Divergence',
  moving_average: 'Moving Average',
  bollinger_bands: 'Bollinger Bands',
  volume: 'Volume',
  price_action: 'Price Action',
};

export const SUBSCRIPTION_TIERS = {
  free: { name: 'Free', maxStrategies: 1, features: ['Basic signals'] },
  basic: { name: 'Basic', maxStrategies: 5, features: ['Advanced signals', 'Backtesting'] },
  premium: { name: 'Premium', maxStrategies: 20, features: ['All features', 'Priority support'] },
} as const;

