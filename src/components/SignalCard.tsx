'use client';

import React from 'react';
import { SignalCardProps, TradingSignal } from '@/types';
import { TrendingUp, TrendingDown, Minus, Play, X } from 'lucide-react';

export const SignalCard: React.FC<SignalCardProps> = ({
  signal,
  onExecute,
  onDismiss,
  className = ''
}) => {
  const getSignalIcon = (type: TradingSignal['type']) => {
    switch (type) {
      case 'buy':
        return <TrendingUp className="w-5 h-5 text-accent-positive" />;
      case 'sell':
        return <TrendingDown className="w-5 h-5 text-accent-negative" />;
      default:
        return <Minus className="w-5 h-5 text-text-secondary" />;
    }
  };

  const getSignalColor = (type: TradingSignal['type']) => {
    switch (type) {
      case 'buy':
        return 'border-accent-positive bg-accent-positive/10';
      case 'sell':
        return 'border-accent-negative bg-accent-negative/10';
      default:
        return 'border-text-secondary bg-text-secondary/10';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(price);
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(timestamp);
  };

  return (
    <div className={`bg-surface-card rounded-lg border p-4 shadow-card ${getSignalColor(signal.type)} ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {getSignalIcon(signal.type)}
          <span className="text-body-default font-medium text-text-primary capitalize">
            {signal.type} Signal
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-brand-primary rounded-full animate-pulse"></div>
          <span className="text-caption text-text-secondary">
            {Math.round(signal.confidence * 100)}% confidence
          </span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex justify-between items-center">
          <span className="text-caption text-text-secondary">Price</span>
          <span className="text-body-default font-medium text-text-primary">
            {formatPrice(signal.price)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-caption text-text-secondary">Strength</span>
          <div className="flex items-center space-x-2">
            <div className="w-20 h-2 bg-surface-card rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-primary transition-all duration-300"
                style={{ width: `${signal.strength * 100}%` }}
              ></div>
            </div>
            <span className="text-caption text-text-secondary">
              {Math.round(signal.strength * 100)}%
            </span>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-caption text-text-secondary">Time</span>
          <span className="text-caption text-text-secondary">
            {formatTimestamp(signal.timestamp)}
          </span>
        </div>
      </div>

      {signal.indicators.length > 0 && (
        <div className="mb-4">
          <span className="text-caption text-text-secondary block mb-2">Indicators</span>
          <div className="flex flex-wrap gap-1">
            {signal.indicators.slice(0, 3).map((indicator, index) => (
              <span
                key={index}
                className={`text-xs px-2 py-1 rounded ${
                  indicator.signal === 'bullish'
                    ? 'bg-accent-positive/20 text-accent-positive'
                    : indicator.signal === 'bearish'
                    ? 'bg-accent-negative/20 text-accent-negative'
                    : 'bg-text-secondary/20 text-text-secondary'
                }`}
              >
                {indicator.name.toUpperCase()}: {indicator.value.toFixed(2)}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex space-x-2">
        {onExecute && (
          <button
            onClick={() => onExecute(signal.signalId)}
            className="flex-1 bg-brand-primary hover:bg-brand-primary/80 text-text-primary px-4 py-2 rounded-md text-body-default font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>Execute</span>
          </button>
        )}
        {onDismiss && (
          <button
            onClick={() => onDismiss(signal.signalId)}
            className="flex-1 bg-surface-card hover:bg-surface-card/80 text-text-secondary px-4 py-2 rounded-md text-body-default font-medium transition-colors duration-200 flex items-center justify-center space-x-2 border border-text-secondary/20"
          >
            <X className="w-4 h-4" />
            <span>Dismiss</span>
          </button>
        )}
      </div>
    </div>
  );
};

