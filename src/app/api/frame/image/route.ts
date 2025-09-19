import { NextRequest, NextResponse } from 'next/server';

// Generate dynamic images for Farcaster frames
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'default';
  const signalType = searchParams.get('signalType');
  const symbol = searchParams.get('symbol');
  const price = searchParams.get('price');
  const confidence = searchParams.get('confidence');

  try {
    // Create SVG image based on type
    const svg = generateFrameImage(type, {
      signalType,
      symbol,
      price,
      confidence,
    });

    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
      },
    });
  } catch (error) {
    console.error('Frame image generation error:', error);

    // Return error image
    const errorSvg = generateErrorImage();
    return new NextResponse(errorSvg, {
      headers: {
        'Content-Type': 'image/svg+xml',
      },
    });
  }
}

function generateFrameImage(
  type: string,
  params: {
    signalType?: string;
    symbol?: string;
    price?: string;
    confidence?: string;
  }
): string {
  const { signalType, symbol, price, confidence } = params;

  // Base SVG template
  const baseSvg = `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#1a1a2e;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#16213e;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="brand" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#00d4ff;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#090979;stop-opacity:1" />
        </linearGradient>
      </defs>

      <!-- Background -->
      <rect width="1200" height="630" fill="url(#bg)" />

      <!-- Header -->
      <text x="600" y="80" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="48" font-weight="bold">
        DegenGPT
      </text>
      <text x="600" y="120" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="24">
        AI-Powered Trading on Base
      </text>

      ${getContent(type, params)}

      <!-- Footer -->
      <text x="600" y="580" text-anchor="middle" fill="#718096" font-family="Arial, sans-serif" font-size="16">
        Automate your degen trades with AI
      </text>
    </svg>
  `;

  return baseSvg;
}

function getContent(
  type: string,
  params: {
    signalType?: string;
    symbol?: string;
    price?: string;
    confidence?: string;
  }
): string {
  const { signalType, symbol, price, confidence } = params;

  switch (type) {
    case 'signal':
      const signalColor = signalType === 'buy' ? '#10b981' : '#ef4444';
      const signalEmoji = signalType === 'buy' ? '🚀' : '📉';

      return `
        <!-- Signal Content -->
        <circle cx="300" cy="250" r="80" fill="${signalColor}" opacity="0.2"/>
        <text x="300" y="270" text-anchor="middle" fill="${signalColor}" font-family="Arial, sans-serif" font-size="60">
          ${signalEmoji}
        </text>

        <text x="600" y="220" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="36" font-weight="bold">
          ${signalType?.toUpperCase()} Signal Detected
        </text>

        <text x="600" y="280" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="28">
          ${symbol || 'ASSET'} at $${price || '0.00'}
        </text>

        <text x="600" y="330" text-anchor="middle" fill="#10b981" font-family="Arial, sans-serif" font-size="24">
          Confidence: ${confidence || '0'}%
        </text>

        <!-- Signal Details -->
        <rect x="150" y="380" width="300" height="120" fill="#2d3748" rx="8"/>
        <text x="300" y="410" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="18" font-weight="bold">
          Signal Details
        </text>
        <text x="300" y="440" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="14">
          Type: ${signalType?.toUpperCase()}
        </text>
        <text x="300" y="460" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="14">
          Asset: ${symbol || 'N/A'}
        </text>
        <text x="300" y="480" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="14">
          Confidence: ${confidence || '0'}%
        </text>

        <!-- Action Buttons Preview -->
        <rect x="550" y="380" width="500" height="120" fill="#2d3748" rx="8"/>
        <text x="800" y="410" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="18" font-weight="bold">
          Available Actions
        </text>
        <text x="800" y="440" text-anchor="middle" fill="#10b981" font-family="Arial, sans-serif" font-size="16">
          ▶️ Execute Trade
        </text>
        <text x="800" y="465" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="16">
          📊 View Details
        </text>
        <text x="800" y="490" text-anchor="middle" fill="#ef4444" font-family="Arial, sans-serif" font-size="16">
          ❌ Dismiss
        </text>
      `;

    case 'no-signal':
      return `
        <!-- No Signal Content -->
        <circle cx="300" cy="250" r="80" fill="#718096" opacity="0.2"/>
        <text x="300" y="270" text-anchor="middle" fill="#718096" font-family="Arial, sans-serif" font-size="60">
          📊
        </text>

        <text x="600" y="220" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="36" font-weight="bold">
          No Signals Available
        </text>

        <text x="600" y="280" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="24">
          Market conditions don't meet your strategy criteria
        </text>

        <text x="600" y="330" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="20">
          Check back later or adjust your strategy
        </text>

        <!-- Action Buttons Preview -->
        <rect x="400" y="400" width="400" height="80" fill="#2d3748" rx="8"/>
        <text x="600" y="425" text-anchor="middle" fill="#10b981" font-family="Arial, sans-serif" font-size="18">
          🔄 Check Again
        </text>
        <text x="600" y="450" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="18">
          📈 View Strategies
        </text>
      `;

    case 'error':
      return `
        <!-- Error Content -->
        <circle cx="300" cy="250" r="80" fill="#ef4444" opacity="0.2"/>
        <text x="300" y="270" text-anchor="middle" fill="#ef4444" font-family="Arial, sans-serif" font-size="60">
          ⚠️
        </text>

        <text x="600" y="220" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="36" font-weight="bold">
          Something Went Wrong
        </text>

        <text x="600" y="280" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="24">
          Unable to process your request
        </text>

        <text x="600" y="330" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="20">
          Please try again or contact support
        </text>

        <!-- Action Buttons Preview -->
        <rect x="400" y="400" width="400" height="80" fill="#2d3748" rx="8"/>
        <text x="600" y="425" text-anchor="middle" fill="#10b981" font-family="Arial, sans-serif" font-size="18">
          🔄 Try Again
        </text>
        <text x="600" y="450" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="18">
          🏠 Go Home
        </text>
      `;

    default:
      return `
        <!-- Default Content -->
        <circle cx="300" cy="250" r="80" fill="#00d4ff" opacity="0.2"/>
        <text x="300" y="270" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="60">
          🤖
        </text>

        <text x="600" y="220" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="36" font-weight="bold">
          Welcome to DegenGPT
        </text>

        <text x="600" y="280" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="24">
          AI-powered trading signals on Base
        </text>

        <text x="600" y="330" text-anchor="middle" fill="#10b981" font-family="Arial, sans-serif" font-size="20">
          Create strategies • Get signals • Execute trades
        </text>

        <!-- Feature Highlights -->
        <rect x="150" y="380" width="250" height="100" fill="#2d3748" rx="8"/>
        <text x="275" y="405" text-anchor="middle" fill="#00d4ff" font-family="Arial, sans-serif" font-size="16" font-weight="bold">
          🎯 Strategy Builder
        </text>
        <text x="275" y="430" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="12">
          No-code visual trading
        </text>
        <text x="275" y="445" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="12">
          strategies
        </text>

        <rect x="475" y="380" width="250" height="100" fill="#2d3748" rx="8"/>
        <text x="600" y="405" text-anchor="middle" fill="#10b981" font-family="Arial, sans-serif" font-size="16" font-weight="bold">
          🚀 AI Signals
        </text>
        <text x="600" y="430" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="12">
          Real-time market analysis
        </text>
        <text x="600" y="445" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="12">
          with high accuracy
        </text>

        <rect x="800" y="380" width="250" height="100" fill="#2d3748" rx="8"/>
        <text x="925" y="405" text-anchor="middle" fill="#ef4444" font-family="Arial, sans-serif" font-size="16" font-weight="bold">
          ⚡ Fast Execution
        </text>
        <text x="925" y="430" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="12">
          Execute trades directly
        </text>
        <text x="925" y="445" text-anchor="middle" fill="#a0aec0" font-family="Arial, sans-serif" font-size="12">
          from social feeds
        </text>
      `;
  }
}

function generateErrorImage(): string {
  return `
    <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="errorBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#2d1b69;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#11998e;stop-opacity:1" />
        </linearGradient>
      </defs>

      <rect width="1200" height="630" fill="url(#errorBg)" />

      <text x="600" y="300" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="48" font-weight="bold">
        ⚠️ Error Loading Image
      </text>

      <text x="600" y="360" text-anchor="middle" fill="#e2e8f0" font-family="Arial, sans-serif" font-size="24">
        Please try refreshing the frame
      </text>
    </svg>
  `;
}

