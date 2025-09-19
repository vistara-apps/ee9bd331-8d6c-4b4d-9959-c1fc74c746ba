import { NextRequest, NextResponse } from 'next/server';
import { createTradingSignalFrame, handleFrameAction, validateFarcasterSignature } from '@/api/farcaster';
import { SignalGenerator } from '@/lib/ai-signals';
import { getMarketData } from '@/api/base';

// Handle Farcaster Frame requests
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { untrustedData, trustedData } = body;

    if (!untrustedData) {
      return NextResponse.json({ error: 'Invalid frame data' }, { status: 400 });
    }

    const { buttonIndex, inputText, fid, message } = untrustedData;

    // Validate signature (in production)
    // const isValid = await validateFarcasterSignature(message, trustedData?.messageBytes, fid);
    // if (!isValid) {
    //   return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    // }

    // Handle different button actions
    switch (buttonIndex) {
      case 1: // Execute Trade
        return handleExecuteTrade(fid, inputText);

      case 2: // View Details
        return handleViewDetails();

      case 3: // Dismiss
        return handleDismissSignal();

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }

  } catch (error) {
    console.error('Frame API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Handle trade execution
async function handleExecuteTrade(fid: number, inputText?: string) {
  try {
    // Get current market data
    const marketData = await getMarketData('0x4200000000000000000000000000000000000006'); // WETH on Base

    // Generate signal (mock strategy)
    const mockStrategy = {
      strategyId: 'frame-strategy',
      userId: `farcaster-${fid}`,
      name: 'Frame Trading Strategy',
      conditions: [{
        id: 'frame-condition',
        type: 'indicator' as const,
        indicator: 'rsi' as const,
        operator: 'gt' as const,
        value: 50,
        timeframe: '1h',
      }],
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

    const signals = await SignalGenerator.generateSignals(mockStrategy, [marketData]);

    if (signals.length === 0) {
      return NextResponse.json({
        message: 'No trading signals available at this time',
        image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frame/image?type=no-signal`,
      });
    }

    const signal = signals[0];

    // Create frame response
    const frame = createTradingSignalFrame({
      type: signal.type,
      symbol: 'WETH',
      price: signal.price,
      confidence: signal.confidence,
    });

    return NextResponse.json({
      message: `Signal executed: ${signal.type.toUpperCase()} WETH at $${signal.price.toFixed(2)}`,
      image: frame.image,
      buttons: frame.buttons,
    });

  } catch (error) {
    console.error('Execute trade error:', error);
    return NextResponse.json({
      message: 'Trade execution failed. Please try again.',
      image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frame/image?type=error`,
    });
  }
}

// Handle view details
function handleViewDetails() {
  return NextResponse.json({
    message: 'Redirecting to signal details...',
    redirect: `${process.env.NEXT_PUBLIC_APP_URL}/signals`,
  });
}

// Handle dismiss signal
function handleDismissSignal() {
  return NextResponse.json({
    message: 'Signal dismissed',
    image: `${process.env.NEXT_PUBLIC_APP_URL}/api/frame/image?type=dismissed`,
  });
}

// GET handler for frame metadata
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'default';

  // Generate frame metadata based on type
  const frameData = getFrameMetadata(type);

  return NextResponse.json(frameData);
}

// Generate frame metadata
function getFrameMetadata(type: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  switch (type) {
    case 'signal':
      return {
        'fc:frame': 'vNext',
        'fc:frame:image': `${baseUrl}/api/frame/image?type=signal`,
        'fc:frame:post_url': `${baseUrl}/api/frame`,
        'fc:frame:button:1': '🚀 Execute Trade',
        'fc:frame:button:1:action': 'post',
        'fc:frame:button:2': '📊 View Details',
        'fc:frame:button:2:action': 'link',
        'fc:frame:button:2:target': `${baseUrl}/signals`,
        'fc:frame:button:3': '❌ Dismiss',
        'fc:frame:button:3:action': 'post',
        'og:title': 'DegenGPT Trading Signal',
        'og:description': 'AI-powered trading signal on Base',
      };

    case 'no-signal':
      return {
        'fc:frame': 'vNext',
        'fc:frame:image': `${baseUrl}/api/frame/image?type=no-signal`,
        'fc:frame:post_url': `${baseUrl}/api/frame`,
        'fc:frame:button:1': '🔄 Check Again',
        'fc:frame:button:1:action': 'post',
        'fc:frame:button:2': '📈 View Strategies',
        'fc:frame:button:2:action': 'link',
        'fc:frame:button:2:target': `${baseUrl}/strategies`,
        'og:title': 'No Signals Available',
        'og:description': 'No trading opportunities detected at this time',
      };

    case 'error':
      return {
        'fc:frame': 'vNext',
        'fc:frame:image': `${baseUrl}/api/frame/image?type=error`,
        'fc:frame:post_url': `${baseUrl}/api/frame`,
        'fc:frame:button:1': '🔄 Try Again',
        'fc:frame:button:1:action': 'post',
        'fc:frame:button:2': '🏠 Go Home',
        'fc:frame:button:2:action': 'link',
        'fc:frame:button:2:target': baseUrl,
        'og:title': 'Something went wrong',
        'og:description': 'Please try again or contact support',
      };

    default:
      return {
        'fc:frame': 'vNext',
        'fc:frame:image': `${baseUrl}/api/frame/image?type=default`,
        'fc:frame:post_url': `${baseUrl}/api/frame`,
        'fc:frame:button:1': '🎯 Create Strategy',
        'fc:frame:button:1:action': 'link',
        'fc:frame:button:1:target': `${baseUrl}/strategies`,
        'fc:frame:button:2': '📊 View Signals',
        'fc:frame:button:2:action': 'link',
        'fc:frame:button:2:target': `${baseUrl}/signals`,
        'fc:frame:button:3': '⚙️ Settings',
        'fc:frame:button:3:action': 'link',
        'fc:frame:button:3:target': `${baseUrl}/settings`,
        'og:title': 'DegenGPT - AI Trading on Base',
        'og:description': 'Automate your degen trades with AI-powered signals',
      };
  }
}

