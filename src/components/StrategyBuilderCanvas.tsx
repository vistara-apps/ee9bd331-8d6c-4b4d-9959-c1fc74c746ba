'use client';

import React, { useState, useCallback } from 'react';
import { StrategyBuilderProps, StrategyCondition, IndicatorType, INDICATOR_TYPES } from '@/types';
import { ParameterSlider } from './ParameterSlider';
import { Plus, Trash2, Settings, Play, Save } from 'lucide-react';

export const StrategyBuilderCanvas: React.FC<StrategyBuilderProps> = ({
  strategy,
  onSave,
  onCancel,
  className = ''
}) => {
  const [strategyName, setStrategyName] = useState(strategy?.name || '');
  const [description, setDescription] = useState(strategy?.description || '');
  const [conditions, setConditions] = useState<StrategyCondition[]>(strategy?.conditions || []);
  const [riskParams, setRiskParams] = useState(strategy?.riskParameters || {
    stopLoss: 5,
    takeProfit: 10,
    maxPositionSize: 100,
    maxDrawdown: 20,
  });

  const addCondition = useCallback(() => {
    const newCondition: StrategyCondition = {
      id: `condition-${Date.now()}`,
      type: 'indicator',
      indicator: 'rsi',
      operator: 'gt',
      value: 70,
      timeframe: '1h',
    };
    setConditions(prev => [...prev, newCondition]);
  }, []);

  const removeCondition = useCallback((id: string) => {
    setConditions(prev => prev.filter(c => c.id !== id));
  }, []);

  const updateCondition = useCallback((id: string, updates: Partial<StrategyCondition>) => {
    setConditions(prev =>
      prev.map(c => c.id === id ? { ...c, ...updates } : c)
    );
  }, []);

  const handleSave = useCallback(() => {
    if (!strategyName.trim()) {
      alert('Please enter a strategy name');
      return;
    }

    const strategyData = {
      strategyId: strategy?.strategyId || `strategy-${Date.now()}`,
      userId: strategy?.userId || 'user-1', // This would come from auth context
      name: strategyName,
      description,
      conditions,
      riskParameters: riskParams,
      isActive: strategy?.isActive || false,
      createdAt: strategy?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    onSave?.(strategyData);
  }, [strategyName, description, conditions, riskParams, strategy, onSave]);

  const getOperatorLabel = (operator: StrategyCondition['operator']) => {
    switch (operator) {
      case 'gt': return '>';
      case 'lt': return '<';
      case 'eq': return '=';
      case 'gte': return '≥';
      case 'lte': return '≤';
      default: return operator;
    }
  };

  return (
    <div className={`bg-surface-card rounded-lg p-6 shadow-card ${className}`}>
      <div className="mb-6">
        <h2 className="text-display-m text-text-primary mb-4">Strategy Builder</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-body-default text-text-primary font-medium mb-2">
              Strategy Name
            </label>
            <input
              type="text"
              value={strategyName}
              onChange={(e) => setStrategyName(e.target.value)}
              placeholder="Enter strategy name..."
              className="w-full px-3 py-2 bg-bg-default border border-text-secondary/20 rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </div>

          <div>
            <label className="block text-body-default text-text-primary font-medium mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your strategy..."
              rows={3}
              className="w-full px-3 py-2 bg-bg-default border border-text-secondary/20 rounded-md text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none"
            />
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-body-large text-text-primary font-medium">Conditions</h3>
          <button
            onClick={addCondition}
            className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-primary/80 text-text-primary px-3 py-2 rounded-md text-body-default font-medium transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            <span>Add Condition</span>
          </button>
        </div>

        <div className="space-y-4">
          {conditions.length === 0 ? (
            <div className="text-center py-8 text-text-secondary">
              <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="text-body-default">No conditions added yet</p>
              <p className="text-caption">Click "Add Condition" to start building your strategy</p>
            </div>
          ) : (
            conditions.map((condition, index) => (
              <div key={condition.id} className="bg-bg-default rounded-md p-4 border border-text-secondary/10">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-caption text-text-secondary">Condition {index + 1}</span>
                  <button
                    onClick={() => removeCondition(condition.id)}
                    className="text-accent-negative hover:text-accent-negative/80 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-caption text-text-secondary mb-1">Type</label>
                    <select
                      value={condition.type}
                      onChange={(e) => updateCondition(condition.id, { type: e.target.value as StrategyCondition['type'] })}
                      className="w-full px-2 py-1 bg-surface-card border border-text-secondary/20 rounded text-text-primary text-body-default focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    >
                      <option value="indicator">Indicator</option>
                      <option value="price">Price</option>
                      <option value="volume">Volume</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>

                  {condition.type === 'indicator' && (
                    <div>
                      <label className="block text-caption text-text-secondary mb-1">Indicator</label>
                      <select
                        value={condition.indicator}
                        onChange={(e) => updateCondition(condition.id, { indicator: e.target.value as IndicatorType })}
                        className="w-full px-2 py-1 bg-surface-card border border-text-secondary/20 rounded text-text-primary text-body-default focus:outline-none focus:ring-1 focus:ring-brand-primary"
                      >
                        {Object.entries(INDICATOR_TYPES).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-caption text-text-secondary mb-1">Operator</label>
                    <select
                      value={condition.operator}
                      onChange={(e) => updateCondition(condition.id, { operator: e.target.value as StrategyCondition['operator'] })}
                      className="w-full px-2 py-1 bg-surface-card border border-text-secondary/20 rounded text-text-primary text-body-default focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    >
                      <option value="gt">&gt;</option>
                      <option value="lt">&lt;</option>
                      <option value="eq">=</option>
                      <option value="gte">≥</option>
                      <option value="lte">≤</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-caption text-text-secondary mb-1">Value</label>
                    <input
                      type="number"
                      value={condition.value}
                      onChange={(e) => updateCondition(condition.id, { value: parseFloat(e.target.value) || 0 })}
                      className="w-full px-2 py-1 bg-surface-card border border-text-secondary/20 rounded text-text-primary text-body-default focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-caption text-text-secondary mb-1">Timeframe</label>
                    <select
                      value={condition.timeframe}
                      onChange={(e) => updateCondition(condition.id, { timeframe: e.target.value })}
                      className="w-full px-2 py-1 bg-surface-card border border-text-secondary/20 rounded text-text-primary text-body-default focus:outline-none focus:ring-1 focus:ring-brand-primary"
                    >
                      <option value="5m">5m</option>
                      <option value="15m">15m</option>
                      <option value="1h">1h</option>
                      <option value="4h">4h</option>
                      <option value="1d">1d</option>
                    </select>
                  </div>
                </div>

                <div className="text-caption text-text-secondary">
                  {condition.type === 'indicator' && condition.indicator
                    ? `${INDICATOR_TYPES[condition.indicator]} ${getOperatorLabel(condition.operator)} ${condition.value} (${condition.timeframe})`
                    : `${condition.type} ${getOperatorLabel(condition.operator)} ${condition.value}`
                  }
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-body-large text-text-primary font-medium mb-4">Risk Parameters</h3>
        <div className="grid grid-cols-2 gap-4">
          <ParameterSlider
            label="Stop Loss (%)"
            value={riskParams.stopLoss}
            min={0.1}
            max={50}
            step={0.1}
            type="percentage"
            onChange={(value) => setRiskParams(prev => ({ ...prev, stopLoss: value }))}
          />
          <ParameterSlider
            label="Take Profit (%)"
            value={riskParams.takeProfit}
            min={0.1}
            max={100}
            step={0.1}
            type="percentage"
            onChange={(value) => setRiskParams(prev => ({ ...prev, takeProfit: value }))}
          />
          <ParameterSlider
            label="Max Position Size (%)"
            value={riskParams.maxPositionSize}
            min={1}
            max={100}
            step={1}
            type="percentage"
            onChange={(value) => setRiskParams(prev => ({ ...prev, maxPositionSize: value }))}
          />
          <ParameterSlider
            label="Max Drawdown (%)"
            value={riskParams.maxDrawdown}
            min={1}
            max={50}
            step={1}
            type="percentage"
            onChange={(value) => setRiskParams(prev => ({ ...prev, maxDrawdown: value }))}
          />
        </div>
      </div>

      <div className="flex space-x-3">
        <button
          onClick={handleSave}
          className="flex-1 bg-brand-primary hover:bg-brand-primary/80 text-text-primary px-4 py-3 rounded-md text-body-default font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Strategy</span>
        </button>
        {onCancel && (
          <button
            onClick={onCancel}
            className="flex-1 bg-surface-card hover:bg-surface-card/80 text-text-secondary px-4 py-3 rounded-md text-body-default font-medium transition-colors duration-200 flex items-center justify-center space-x-2 border border-text-secondary/20"
          >
            <span>Cancel</span>
          </button>
        )}
      </div>
    </div>
  );
};

