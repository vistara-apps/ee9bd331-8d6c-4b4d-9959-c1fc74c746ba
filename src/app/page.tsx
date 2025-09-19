'use client';

import React, { useState, useEffect } from 'react';
import { FrameWrapper } from '@/components/FrameWrapper';
import { SignalCard } from '@/components/SignalCard';
import { StrategyBuilderCanvas } from '@/components/StrategyBuilderCanvas';
import { FarcasterActionArea } from '@/components/FarcasterActionArea';
import { NotificationToggle } from '@/components/NotificationToggle';
import { TradingSignal, Strategy, User } from '@/types';
import { SignalGenerator } from '@/lib/ai-signals';
import { getMarketData } from '@/api/base';
import { Zap, TrendingUp, Settings, Bell, User as UserIcon } from 'lucide-react';

export default function DegenGPT() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'signals' | 'strategies' | 'settings'>('dashboard');
  const [signals, setSignals] = useState<TradingSignal[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showStrategyBuilder, setShowStrategyBuilder] = useState(false);

  // Mock user data - in production, this would come from authentication
  useEffect(() => {
    const mockUser: User = {
      userId: 'user-1',
      farcasterId: 12345,
      walletAddress: '0x1234567890123456789012345678901234567890',
      subscriptionTier: 'premium',
      activeStrategies: ['strategy-1'],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setUser(mockUser);
    setLoading(false);
  }, []);

  // Generate mock signals
  useEffect(() => {
    const generateMockSignals = async () => {
      try {
        // Mock market data
        const mockMarketData = [
          {
            symbol: 'WETH',
            price: 3500 + Math.random() * 200,
            volume: Math.random() * 1000000,
            timestamp: new Date(),
            indicators: {
              rsi: 65,
              macd: 0.5,
              moving_average: 3400,
              bollinger_bands: 3500,
              volume: 500000,
              price_action: 3500,
            },
          },
        ];

        const mockStrategy: Strategy = {
          strategyId: 'strategy-1',
          userId: 'user-1',
          name: 'ETH Momentum Strategy',
          conditions: [
            {
              id: 'condition-1',
              type: 'indicator',
              indicator: 'rsi',
              operator: 'gt',
              value: 60,
              timeframe: '1h',
            },
          ],
          riskParameters: {
            stopLoss: 5,
            takeProfit: 10,
            maxPositionSize: 100,
            maxDrawdown: 20,
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        const generatedSignals = await SignalGenerator.generateSignals(mockStrategy, mockMarketData);
        setSignals(generatedSignals);
        setStrategies([mockStrategy]);
      } catch (error) {
        console.error('Error generating signals:', error);
      }
    };

    generateMockSignals();
  }, []);

  const handleExecuteSignal = async (signalId: string) => {
    console.log('Executing signal:', signalId);
    // In production, this would execute the trade on Base
    alert('Trade execution initiated! (Mock implementation)');
  };

  const handleDismissSignal = async (signalId: string) => {
    setSignals(prev => prev.filter(s => s.signalId !== signalId));
  };

  const handleSaveStrategy = (strategy: Strategy) => {
    setStrategies(prev => {
      const existingIndex = prev.findIndex(s => s.strategyId === strategy.strategyId);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = strategy;
        return updated;
      }
      return [...prev, strategy];
    });
    setShowStrategyBuilder(false);
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-surface-card rounded-lg p-6 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display-m text-text-primary font-bold">
              Welcome to DegenGPT
            </h1>
            <p className="text-body-default text-text-secondary mt-2">
              Automate your degen trades with AI-powered signals on Base
            </p>
          </div>
          <div className="text-right">
            <div className="text-caption text-text-secondary">Active Strategies</div>
            <div className="text-display-m text-brand-primary font-bold">
              {strategies.filter(s => s.isActive).length}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-card rounded-lg p-4 shadow-card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-brand-primary/20 rounded-lg">
              <TrendingUp className="w-6 h-6 text-brand-primary" />
            </div>
            <div>
              <div className="text-caption text-text-secondary">Active Signals</div>
              <div className="text-body-large text-text-primary font-bold">
                {signals.length}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface-card rounded-lg p-4 shadow-card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-accent-positive/20 rounded-lg">
              <Zap className="w-6 h-6 text-accent-positive" />
            </div>
            <div>
              <div className="text-caption text-text-secondary">Success Rate</div>
              <div className="text-body-large text-text-primary font-bold">
                78%
              </div>
            </div>
          </div>
        </div>

        <div className="bg-surface-card rounded-lg p-4 shadow-card">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-accent-negative/20 rounded-lg">
              <UserIcon className="w-6 h-6 text-accent-negative" />
            </div>
            <div>
              <div className="text-caption text-text-secondary">Subscription</div>
              <div className="text-body-large text-text-primary font-bold capitalize">
                {user?.subscriptionTier}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Signals */}
      <div className="bg-surface-card rounded-lg p-6 shadow-card">
        <h2 className="text-body-large text-text-primary font-medium mb-4">
          Recent Signals
        </h2>
        {signals.length === 0 ? (
          <div className="text-center py-8 text-text-secondary">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-body-default">No signals generated yet</p>
            <p className="text-caption">Create a strategy to start receiving signals</p>
          </div>
        ) : (
          <div className="space-y-4">
            {signals.slice(0, 3).map((signal) => (
              <SignalCard
                key={signal.signalId}
                signal={signal}
                onExecute={handleExecuteSignal}
                onDismiss={handleDismissSignal}
              />
            ))}
          </div>
        )}
      </div>

      {/* Farcaster Actions */}
      <FarcasterActionArea
        actions={[
          { label: 'Create Strategy', type: 'post' },
          { label: 'View All Signals', type: 'link', url: '/signals' },
          { label: 'Execute Trade', type: 'execute' },
        ]}
        onAction={(action) => {
          if (action === 'post') {
            setShowStrategyBuilder(true);
          }
        }}
      />
    </div>
  );

  const renderSignals = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-display-m text-text-primary font-bold">Trading Signals</h1>
        <NotificationToggle
          isEnabled={true}
          onToggle={(enabled) => console.log('Notifications:', enabled)}
          label="Signal Notifications"
        />
      </div>

      {signals.length === 0 ? (
        <div className="text-center py-12 text-text-secondary">
          <Bell className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-body-large">No signals available</p>
          <p className="text-caption">Signals will appear here when your strategies generate them</p>
        </div>
      ) : (
        <div className="space-y-4">
          {signals.map((signal) => (
            <SignalCard
              key={signal.signalId}
              signal={signal}
              onExecute={handleExecuteSignal}
              onDismiss={handleDismissSignal}
            />
          ))}
        </div>
      )}
    </div>
  );

  const renderStrategies = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-display-m text-text-primary font-bold">Trading Strategies</h1>
        <button
          onClick={() => setShowStrategyBuilder(true)}
          className="flex items-center space-x-2 bg-brand-primary hover:bg-brand-primary/80 text-text-primary px-4 py-2 rounded-md text-body-default font-medium transition-colors duration-200"
        >
          <Settings className="w-4 h-4" />
          <span>Create Strategy</span>
        </button>
      </div>

      {strategies.length === 0 ? (
        <div className="text-center py-12 text-text-secondary">
          <Settings className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-body-large">No strategies created yet</p>
          <p className="text-caption">Create your first strategy to start automating trades</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {strategies.map((strategy) => (
            <div key={strategy.strategyId} className="bg-surface-card rounded-lg p-6 shadow-card">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-body-large text-text-primary font-medium">
                    {strategy.name}
                  </h3>
                  <p className="text-caption text-text-secondary mt-1">
                    {strategy.conditions.length} conditions • {strategy.isActive ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowStrategyBuilder(true)}
                    className="text-brand-primary hover:text-brand-primary/80 transition-colors"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <h1 className="text-display-m text-text-primary font-bold">Settings</h1>

      <div className="space-y-4">
        <NotificationToggle
          isEnabled={true}
          onToggle={(enabled) => console.log('Notifications:', enabled)}
          label="Push Notifications"
        />

        <div className="bg-surface-card rounded-lg p-6 shadow-card">
          <h3 className="text-body-large text-text-primary font-medium mb-4">
            Risk Parameters
          </h3>
          <div className="space-y-4">
            <div className="text-caption text-text-secondary">
              Global risk settings will be applied to all strategies
            </div>
          </div>
        </div>

        <div className="bg-surface-card rounded-lg p-6 shadow-card">
          <h3 className="text-body-large text-text-primary font-medium mb-4">
            Wallet Connection
          </h3>
          <div className="text-caption text-text-secondary">
            Connected to Base: {user?.walletAddress?.slice(0, 6)}...{user?.walletAddress?.slice(-4)}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <FrameWrapper>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
        </div>
      </FrameWrapper>
    );
  }

  if (showStrategyBuilder) {
    return (
      <FrameWrapper title="Strategy Builder">
        <StrategyBuilderCanvas
          onSave={handleSaveStrategy}
          onCancel={() => setShowStrategyBuilder(false)}
        />
      </FrameWrapper>
    );
  }

  return (
    <FrameWrapper>
      {/* Navigation */}
      <div className="mb-6">
        <nav className="flex space-x-1 bg-surface-card rounded-lg p-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'signals', label: 'Signals', icon: Bell },
            { id: 'strategies', label: 'Strategies', icon: Settings },
            { id: 'settings', label: 'Settings', icon: UserIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-md text-body-default font-medium transition-colors duration-200 ${
                activeTab === id
                  ? 'bg-brand-primary text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'dashboard' && renderDashboard()}
      {activeTab === 'signals' && renderSignals()}
      {activeTab === 'strategies' && renderStrategies()}
      {activeTab === 'settings' && renderSettings()}
    </FrameWrapper>
  );
}
