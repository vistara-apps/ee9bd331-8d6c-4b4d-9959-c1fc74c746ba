import { NextRequest, NextResponse } from 'next/server';
import { TradingSignal, ApiResponse, PaginatedResponse } from '@/types';
import { SignalGenerator } from '@/lib/ai-signals';
import { getMarketData } from '@/api/base';

// Mock data store (in production, use database)
let mockSignals: TradingSignal[] = [
  {
    signalId: 'signal-1',
    strategyId: 'strategy-1',
    type: 'buy',
    strength: 0.85,
    price: 3450.50,
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    indicators: [
      {
        name: 'rsi',
        value: 65,
        signal: 'bullish',
      },
      {
        name: 'macd',
        value: 0.8,
        signal: 'bullish',
      },
    ],
    confidence: 0.82,
  },
  {
    signalId: 'signal-2',
    strategyId: 'strategy-1',
    type: 'sell',
    strength: 0.72,
    price: 3520.75,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    indicators: [
      {
        name: 'rsi',
        value: 75,
        signal: 'bearish',
      },
      {
        name: 'bollinger_bands',
        value: 3520,
        signal: 'bearish',
      },
    ],
    confidence: 0.68,
  },
];

// GET /api/signals - Get all signals
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const strategyId = searchParams.get('strategyId');
    const type = searchParams.get('type') as 'buy' | 'sell' | null;

    let filteredSignals = [...mockSignals];

    // Filter by strategy
    if (strategyId) {
      filteredSignals = filteredSignals.filter(s => s.strategyId === strategyId);
    }

    // Filter by type
    if (type) {
      filteredSignals = filteredSignals.filter(s => s.type === type);
    }

    // Sort by timestamp (newest first)
    filteredSignals.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedSignals = filteredSignals.slice(startIndex, endIndex);

    const response: PaginatedResponse<TradingSignal> = {
      data: paginatedSignals,
      total: filteredSignals.length,
      page,
      limit,
      hasMore: endIndex < filteredSignals.length,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching signals:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch signals',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// POST /api/signals - Generate new signals
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { strategyId, tokenAddress } = body;

    if (!strategyId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy ID is required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Mock strategy (in production, fetch from database)
    const mockStrategy = {
      strategyId,
      userId: 'user-1',
      name: 'Generated Strategy',
      conditions: [
        {
          id: 'condition-1',
          type: 'indicator' as const,
          indicator: 'rsi' as const,
          operator: 'gt' as const,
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

    // Get market data
    const marketData = await getMarketData(tokenAddress || '0x4200000000000000000000000000000000000006');

    // Generate signals
    const signals = await SignalGenerator.generateSignals(mockStrategy, [marketData]);

    // Add to mock store
    const newSignals = signals.map(signal => ({
      ...signal,
      signalId: `signal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));

    mockSignals.unshift(...newSignals);

    const response: ApiResponse<TradingSignal[]> = {
      success: true,
      data: newSignals,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error generating signals:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to generate signals',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// PUT /api/signals/:id - Update signal (e.g., execute/dismiss)
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const signalId = searchParams.get('id');

    if (!signalId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Signal ID is required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const body = await request.json();
    const { action } = body; // 'execute' | 'dismiss'

    const signalIndex = mockSignals.findIndex(s => s.signalId === signalId);

    if (signalIndex === -1) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Signal not found',
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    // Handle action
    if (action === 'execute') {
      // In production, execute trade on blockchain
      console.log(`Executing trade for signal ${signalId}`);
    } else if (action === 'dismiss') {
      mockSignals.splice(signalIndex, 1);
    }

    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: {
        message: `Signal ${action}d successfully`,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating signal:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to update signal',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// DELETE /api/signals/:id - Delete signal
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const signalId = searchParams.get('id');

    if (!signalId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Signal ID is required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const signalIndex = mockSignals.findIndex(s => s.signalId === signalId);

    if (signalIndex === -1) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Signal not found',
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    mockSignals.splice(signalIndex, 1);

    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: {
        message: 'Signal deleted successfully',
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting signal:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to delete signal',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

