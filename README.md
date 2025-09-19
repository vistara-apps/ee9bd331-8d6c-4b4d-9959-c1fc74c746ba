# DegenGPT - AI Trading on Base

🚀 **Automate your degen trades with AI-powered signals on Base blockchain**

DegenGPT is a comprehensive AI-powered trading platform built on Base that allows users to create sophisticated trading strategies, receive real-time AI-generated signals, and execute trades directly from Farcaster frames.

## ✨ Features

### 🤖 AI-Powered Signal Generation
- Real-time market analysis using advanced technical indicators
- Machine learning algorithms for signal prediction
- Confidence scoring for trade reliability
- Multi-timeframe analysis support

### 🎯 Visual Strategy Builder
- No-code drag-and-drop interface
- Combine multiple indicators and conditions
- Risk management parameter configuration
- Backtesting capabilities with historical data

### ⚡ Automated Risk Controls
- Stop-loss and take-profit automation
- Position sizing controls
- Maximum drawdown limits
- Risk-adjusted position management

### 🔗 Farcaster Integration
- Direct trading from social feeds
- Frame-based interaction system
- Push notifications for signals
- Social trading features

## 🏗️ Architecture

### Tech Stack
- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Blockchain**: Base network integration
- **AI/ML**: Custom signal generation algorithms
- **Social**: Farcaster Frames API
- **Data**: The Graph protocol for on-chain data

### Core Components

#### 🎨 Design System
- Dark theme optimized for trading interfaces
- Consistent color palette and typography
- Responsive grid system
- Custom animations and transitions

#### 📊 Trading Engine
- Real-time price feeds from Chainlink
- Technical analysis indicators (RSI, MACD, Bollinger Bands, etc.)
- Signal generation and validation
- Risk management calculations

#### 🔗 API Integrations
- **Base Blockchain**: Direct RPC integration
- **The Graph**: Efficient on-chain data querying
- **Chainlink**: Decentralized price feeds
- **Farcaster**: Social features and frame interactions

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/vistara-apps/ee9bd331-8d6c-4b4d-9959-c1fc74c746ba.git
   cd ee9bd331-8d6c-4b4d-9959-c1fc74c746ba
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file with the following variables:
   ```env
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
   NEXT_PUBLIC_CHAINLINK_API_KEY=your_chainlink_api_key
   NEXT_PUBLIC_FARCASTER_HUB_URL=https://hub-grpc.pinata.cloud
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── frame/         # Farcaster frame endpoints
│   │   ├── signals/       # Trading signals API
│   │   └── strategies/    # Trading strategies API
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main dashboard
├── components/            # React components
│   ├── FrameWrapper.tsx   # Main app wrapper
│   ├── SignalCard.tsx     # Trading signal display
│   ├── StrategyBuilderCanvas.tsx # Strategy builder
│   ├── ParameterSlider.tsx # Parameter input
│   ├── FarcasterActionArea.tsx # Farcaster actions
│   └── NotificationToggle.tsx # Notification settings
├── lib/                   # Utility libraries
│   └── ai-signals.ts      # AI signal generation
├── api/                   # External API integrations
│   ├── base.ts           # Base blockchain
│   ├── thegraph.ts       # The Graph protocol
│   ├── chainlink.ts      # Chainlink price feeds
│   └── farcaster.ts      # Farcaster integration
├── types/                # TypeScript definitions
│   └── index.ts          # Main type definitions
└── utils/                # Utility functions
```

## 🎯 Core Features Implementation

### 1. AI Signal Generation

The AI engine analyzes multiple technical indicators:

```typescript
// Example signal generation
const signals = await SignalGenerator.generateSignals(strategy, marketData);
```

**Supported Indicators:**
- RSI (Relative Strength Index)
- MACD (Moving Average Convergence Divergence)
- Bollinger Bands
- Moving Averages
- Volume Analysis
- Price Action patterns

### 2. Strategy Builder

Visual drag-and-drop interface for creating trading strategies:

```typescript
<StrategyBuilderCanvas
  strategy={currentStrategy}
  onSave={handleSaveStrategy}
  onCancel={handleCancel}
/>
```

### 3. Farcaster Frames

Dynamic frame generation for social trading:

```typescript
// Generate frame metadata
const frameData = generateFrameMetadata({
  title: "DegenGPT Signal",
  image: "/api/frame/image?type=signal",
  buttons: [
    { label: "Execute Trade", action: "post" },
    { label: "View Details", action: "link" }
  ]
});
```

### 4. Risk Management

Automated risk controls with customizable parameters:

```typescript
const riskParams = {
  stopLoss: 5,      // 5% stop loss
  takeProfit: 10,   // 10% take profit
  maxPositionSize: 100, // Max position size
  maxDrawdown: 20   // Max drawdown limit
};
```

## 🔧 API Endpoints

### Signals API
- `GET /api/signals` - Get trading signals
- `POST /api/signals` - Generate new signals
- `PUT /api/signals?id={id}` - Execute/dismiss signal

### Strategies API
- `GET /api/strategies` - Get trading strategies
- `POST /api/strategies` - Create new strategy
- `PUT /api/strategies?id={id}` - Update strategy
- `DELETE /api/strategies?id={id}` - Delete strategy

### Farcaster Frames API
- `POST /api/frame` - Handle frame interactions
- `GET /api/frame/image` - Generate dynamic frame images

## 🎨 Design System

### Color Palette
- **Primary**: `hsl(200, 80%, 50%)` - Brand blue
- **Secondary**: `hsl(220, 80%, 50%)` - Accent blue
- **Background**: `hsl(220, 15%, 10%)` - Dark background
- **Surface**: `hsl(220, 15%, 15%)` - Card backgrounds
- **Text**: `hsl(220, 10%, 95%)` - Primary text

### Typography
- **Display Large**: 3rem, 800 weight
- **Display Medium**: 2.25rem, 700 weight
- **Body Large**: 1.125rem, normal weight
- **Body Default**: 1rem, normal weight
- **Caption**: 0.875rem, 500 weight

## 🚀 Deployment

### Environment Variables
```env
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
NEXT_PUBLIC_CHAINLINK_API_KEY=your_api_key
NEXT_PUBLIC_FARCASTER_HUB_URL=https://hub-grpc.pinata.cloud
```

### Build Commands
```bash
npm run build
npm start
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

This software is for educational and research purposes only. Trading cryptocurrencies involves significant risk of loss. Always do your own research and never trade with money you cannot afford to lose.

## 📞 Support

- **GitHub Issues**: Report bugs and request features
- **Farcaster**: Follow [@degenGPT](https://farcaster.xyz/degenGPT)
- **Documentation**: [docs.degenGPT.com](https://docs.degenGPT.com)

---

Built with ❤️ for the degen community on Base

