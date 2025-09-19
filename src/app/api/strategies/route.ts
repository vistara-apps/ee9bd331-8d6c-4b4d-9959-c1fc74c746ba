import { NextRequest, NextResponse } from 'next/server';
import { Strategy, ApiResponse, PaginatedResponse } from '@/types';
import { SignalGenerator } from '@/lib/ai-signals';

// Mock data store (in production, use database)
let mockStrategies: Strategy[] = [
  {
    strategyId: 'strategy-1',
    userId: 'user-1',
    name: 'ETH Momentum Strategy',
    description: 'A strategy focused on ETH momentum using RSI and MACD indicators',
    conditions: [
      {
        id: 'condition-1',
        type: 'indicator',
        indicator: 'rsi',
        operator: 'gt',
        value: 60,
        timeframe: '1h',
      },
      {
        id: 'condition-2',
        type: 'indicator',
        indicator: 'macd',
        operator: 'gt',
        value: 0,
        timeframe: '1h',
      },
    ],
    riskParameters: {
      stopLoss: 5,
      takeProfit: 10,
      maxPositionSize: 100,
      maxDrawdown: 20,
    },
    backtestResults: {
      totalTrades: 45,
      winRate: 0.73,
      profitLoss: 1250.50,
      maxDrawdown: 180.25,
      sharpeRatio: 1.85,
    },
    isActive: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
    updatedAt: new Date(),
  },
  {
    strategyId: 'strategy-2',
    userId: 'user-1',
    name: 'BTC Mean Reversion',
    description: 'Mean reversion strategy for BTC using Bollinger Bands',
    conditions: [
      {
        id: 'condition-1',
        type: 'indicator',
        indicator: 'bollinger_bands',
        operator: 'lt',
        value: 0.95,
        timeframe: '4h',
      },
    ],
    riskParameters: {
      stopLoss: 3,
      takeProfit: 8,
      maxPositionSize: 50,
      maxDrawdown: 15,
    },
    backtestResults: {
      totalTrades: 28,
      winRate: 0.68,
      profitLoss: 890.75,
      maxDrawdown: 120.50,
      sharpeRatio: 1.42,
    },
    isActive: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14), // 2 weeks ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
  },
];

// GET /api/strategies - Get all strategies
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const userId = searchParams.get('userId');
    const isActive = searchParams.get('isActive');

    let filteredStrategies = [...mockStrategies];

    // Filter by user
    if (userId) {
      filteredStrategies = filteredStrategies.filter(s => s.userId === userId);
    }

    // Filter by active status
    if (isActive !== null) {
      const activeFilter = isActive === 'true';
      filteredStrategies = filteredStrategies.filter(s => s.isActive === activeFilter);
    }

    // Sort by creation date (newest first)
    filteredStrategies.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedStrategies = filteredStrategies.slice(startIndex, endIndex);

    const response: PaginatedResponse<Strategy> = {
      data: paginatedStrategies,
      total: filteredStrategies.length,
      page,
      limit,
      hasMore: endIndex < filteredStrategies.length,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching strategies:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch strategies',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// POST /api/strategies - Create new strategy
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, conditions, riskParameters, userId } = body;

    if (!name || !conditions || !riskParameters) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Name, conditions, and risk parameters are required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const newStrategy: Strategy = {
      strategyId: `strategy-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: userId || 'user-1',
      name,
      description,
      conditions,
      riskParameters,
      isActive: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockStrategies.push(newStrategy);

    const response: ApiResponse<Strategy> = {
      success: true,
      data: newStrategy,
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating strategy:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to create strategy',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// PUT /api/strategies/:id - Update strategy
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const strategyId = searchParams.get('id');

    if (!strategyId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy ID is required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const body = await request.json();
    const strategyIndex = mockStrategies.findIndex(s => s.strategyId === strategyId);

    if (strategyIndex === -1) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy not found',
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    // Update strategy
    const updatedStrategy = {
      ...mockStrategies[strategyIndex],
      ...body,
      updatedAt: new Date(),
    };

    mockStrategies[strategyIndex] = updatedStrategy;

    const response: ApiResponse<Strategy> = {
      success: true,
      data: updatedStrategy,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating strategy:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to update strategy',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// DELETE /api/strategies/:id - Delete strategy
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const strategyId = searchParams.get('id');

    if (!strategyId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy ID is required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const strategyIndex = mockStrategies.findIndex(s => s.strategyId === strategyId);

    if (strategyIndex === -1) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy not found',
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    mockStrategies.splice(strategyIndex, 1);

    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: {
        message: 'Strategy deleted successfully',
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting strategy:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to delete strategy',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// POST /api/strategies/:id/backtest - Run backtest on strategy
export async function PATCH(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const strategyId = searchParams.get('id');
    const action = searchParams.get('action');

    if (!strategyId) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy ID is required',
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    const strategyIndex = mockStrategies.findIndex(s => s.strategyId === strategyId);

    if (strategyIndex === -1) {
      const errorResponse: ApiResponse<null> = {
        success: false,
        error: 'Strategy not found',
      };
      return NextResponse.json(errorResponse, { status: 404 });
    }

    const strategy = mockStrategies[strategyIndex];

    if (action === 'backtest') {
      // Generate mock historical data for backtesting
      const mockHistoricalData = Array.from({ length: 100 }, (_, i) => ({
        symbol: 'WETH',
        price: 3500 + (Math.random() - 0.5) * 400,
        volume: Math.random() * 1000000,
        timestamp: new Date(Date.now() - (100 - i) * 60 * 60 * 1000),
        indicators: {
          rsi: 50 + Math.random() * 50,
          macd: (Math.random() - 0.5) * 2,
          moving_average: 3500 + (Math.random() - 0.5) * 200,
          bollinger_bands: 3500,
          volume: Math.random() * 1000000,
          price_action: 3500 + (Math.random() - 0.5) * 400,
        },
      }));

      // Run backtest
      const backtestResults = await SignalGenerator.backtestStrategy(strategy, mockHistoricalData);

      // Update strategy with backtest results
      const updatedStrategy = {
        ...strategy,
        backtestResults,
        updatedAt: new Date(),
      };

      mockStrategies[strategyIndex] = updatedStrategy;

      const response: ApiResponse<Strategy> = {
        success: true,
        data: updatedStrategy,
      };

      return NextResponse.json(response);
    }

    if (action === 'toggle') {
      // Toggle active status
      const updatedStrategy = {
        ...strategy,
        isActive: !strategy.isActive,
        updatedAt: new Date(),
      };

      mockStrategies[strategyIndex] = updatedStrategy;

      const response: ApiResponse<Strategy> = {
        success: true,
        data: updatedStrategy,
      };

      return NextResponse.json(response);
    }

    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Invalid action',
    };
    return NextResponse.json(errorResponse, { status: 400 });
  } catch (error) {
    console.error('Error performing strategy action:', error);
    const errorResponse: ApiResponse<null> = {
      success: false,
      error: 'Failed to perform strategy action',
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}

