// Chainlink Price Feeds Integration
import { ethers } from 'ethers';
import { ApiResponse } from '@/types';

// Chainlink price feed addresses on Base
const PRICE_FEEDS: Record<string, string> = {
  // ETH/USD
  'ETH/USD': '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70',
  // BTC/USD
  'BTC/USD': '0xAC15714c08986DACC0379193e22382736796496',
  // USDC/USD
  'USDC/USD': '0x7e860098F58bBFC8648a4311b374B1D669a2bc6B',
  // DAI/USD
  'DAI/USD': '0x59123e3A3C8B00E6E4e6E0c5e4A0a8c8c8c8c8c',
};

// Mock price feed contract ABI (simplified)
const PRICE_FEED_ABI = [
  {
    inputs: [],
    name: 'latestRoundData',
    outputs: [
      { internalType: 'uint80', name: 'roundId', type: 'uint80' },
      { internalType: 'int256', name: 'answer', type: 'int256' },
      { internalType: 'uint256', name: 'startedAt', type: 'uint256' },
      { internalType: 'uint256', name: 'updatedAt', type: 'uint256' },
      { internalType: 'uint80', name: 'answeredInRound', type: 'uint80' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
];

interface PriceData {
  roundId: string;
  answer: string;
  startedAt: number;
  updatedAt: number;
  answeredInRound: string;
}

// Get price from Chainlink feed
export const getChainlinkPrice = async (pair: string): Promise<number> => {
  try {
    const feedAddress = PRICE_FEEDS[pair];
    if (!feedAddress) {
      throw new Error(`Price feed not found for pair: ${pair}`);
    }

    // In production, you would connect to Base network
    // For demo purposes, we'll return mock data
    const mockPrices: Record<string, number> = {
      'ETH/USD': 3500 + Math.random() * 200,
      'BTC/USD': 65000 + Math.random() * 5000,
      'USDC/USD': 1.0,
      'DAI/USD': 1.0,
    };

    return mockPrices[pair] || 0;
  } catch (error) {
    console.error('Error fetching Chainlink price:', error);
    throw new Error(`Failed to fetch price for ${pair}`);
  }
};

// Get multiple prices at once
export const getMultiplePrices = async (pairs: string[]): Promise<Record<string, number>> => {
  try {
    const prices: Record<string, number> = {};

    for (const pair of pairs) {
      prices[pair] = await getChainlinkPrice(pair);
    }

    return prices;
  } catch (error) {
    console.error('Error fetching multiple prices:', error);
    throw new Error('Failed to fetch multiple prices');
  }
};

// Get price feed metadata
export const getPriceFeedInfo = async (pair: string) => {
  try {
    const feedAddress = PRICE_FEEDS[pair];
    if (!feedAddress) {
      throw new Error(`Price feed not found for pair: ${pair}`);
    }

    // Mock metadata - in production, query the contract
    return {
      address: feedAddress,
      pair,
      decimals: 8,
      description: `${pair} Price Feed`,
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('Error fetching price feed info:', error);
    return null;
  }
};

// Check if price feed is stale (older than threshold)
export const isPriceFeedStale = async (pair: string, thresholdMinutes: number = 60): Promise<boolean> => {
  try {
    const info = await getPriceFeedInfo(pair);
    if (!info) return true;

    const now = new Date();
    const timeDiff = now.getTime() - info.lastUpdated.getTime();
    const thresholdMs = thresholdMinutes * 60 * 1000;

    return timeDiff > thresholdMs;
  } catch (error) {
    console.error('Error checking price feed staleness:', error);
    return true;
  }
};

// Get all available price feeds
export const getAvailablePriceFeeds = (): string[] => {
  return Object.keys(PRICE_FEEDS);
};

// Calculate price impact for a trade
export const calculatePriceImpact = async (
  tokenIn: string,
  tokenOut: string,
  amountIn: number
): Promise<number> => {
  try {
    // Get prices for both tokens
    const tokenInPrice = await getChainlinkPrice(`${tokenIn}/USD`);
    const tokenOutPrice = await getChainlinkPrice(`${tokenOut}/USD`);

    if (tokenInPrice === 0 || tokenOutPrice === 0) {
      throw new Error('Invalid token prices');
    }

    // Calculate expected output
    const expectedOutput = (amountIn * tokenInPrice) / tokenOutPrice;

    // Mock slippage calculation - in production, query DEX
    const slippage = Math.random() * 0.05; // 0-5% slippage
    const actualOutput = expectedOutput * (1 - slippage);

    // Price impact as percentage
    const priceImpact = ((expectedOutput - actualOutput) / expectedOutput) * 100;

    return priceImpact;
  } catch (error) {
    console.error('Error calculating price impact:', error);
    return 0;
  }
};

// Get historical price data (mock implementation)
export const getHistoricalPrices = async (
  pair: string,
  hours: number = 24
): Promise<Array<{ timestamp: Date; price: number }>> => {
  try {
    const basePrice = await getChainlinkPrice(pair);
    const historicalData = [];

    for (let i = hours; i >= 0; i--) {
      const timestamp = new Date(Date.now() - i * 60 * 60 * 1000);
      // Add some random variation to simulate historical data
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      const price = basePrice * (1 + variation);

      historicalData.push({
        timestamp,
        price,
      });
    }

    return historicalData;
  } catch (error) {
    console.error('Error fetching historical prices:', error);
    return [];
  }
};

