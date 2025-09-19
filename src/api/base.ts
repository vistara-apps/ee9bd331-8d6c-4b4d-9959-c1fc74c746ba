// Base Blockchain API Integration
import { ethers } from 'ethers';
import { MarketData, ApiResponse } from '@/types';

// Base network configuration
const BASE_RPC_URL = process.env.NEXT_PUBLIC_BASE_RPC_URL || 'https://mainnet.base.org';
const BASE_CHAIN_ID = 8453;

// Provider instance
let provider: ethers.providers.JsonRpcProvider;

export const getBaseProvider = (): ethers.providers.JsonRpcProvider => {
  if (!provider) {
    provider = new ethers.providers.JsonRpcProvider(BASE_RPC_URL);
  }
  return provider;
};

// Get current gas price on Base
export const getGasPrice = async (): Promise<string> => {
  try {
    const provider = getBaseProvider();
    const gasPrice = await provider.getGasPrice();
    return ethers.utils.formatUnits(gasPrice, 'gwei');
  } catch (error) {
    console.error('Error fetching gas price:', error);
    throw new Error('Failed to fetch gas price');
  }
};

// Get token price from DEX (simplified - would integrate with The Graph in production)
export const getTokenPrice = async (tokenAddress: string): Promise<number> => {
  try {
    // This is a simplified implementation
    // In production, you would query The Graph or a price oracle
    const mockPrices: Record<string, number> = {
      '0x4200000000000000000000000000000000000006': 1.0, // WETH
      '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913': 0.000000001, // USDC
    };

    return mockPrices[tokenAddress] || 0;
  } catch (error) {
    console.error('Error fetching token price:', error);
    return 0;
  }
};

// Get market data for a token
export const getMarketData = async (tokenAddress: string): Promise<MarketData> => {
  try {
    const provider = getBaseProvider();
    const price = await getTokenPrice(tokenAddress);

    // Mock volume data - in production, query DEX data
    const volume = Math.random() * 1000000;

    return {
      symbol: tokenAddress,
      price,
      volume,
      timestamp: new Date(),
      indicators: {
        rsi: 65 + Math.random() * 30, // Mock RSI
        macd: Math.random() * 2 - 1, // Mock MACD
        moving_average: price * (0.95 + Math.random() * 0.1), // Mock MA
        bollinger_bands: price,
        volume: volume,
        price_action: price,
      },
    };
  } catch (error) {
    console.error('Error fetching market data:', error);
    throw new Error('Failed to fetch market data');
  }
};

// Get multiple token prices
export const getTokenPrices = async (tokenAddresses: string[]): Promise<Record<string, number>> => {
  try {
    const prices: Record<string, number> = {};

    for (const address of tokenAddresses) {
      prices[address] = await getTokenPrice(address);
    }

    return prices;
  } catch (error) {
    console.error('Error fetching token prices:', error);
    throw new Error('Failed to fetch token prices');
  }
};

// Check if address is a contract
export const isContract = async (address: string): Promise<boolean> => {
  try {
    const provider = getBaseProvider();
    const code = await provider.getCode(address);
    return code !== '0x';
  } catch (error) {
    console.error('Error checking if address is contract:', error);
    return false;
  }
};

// Get transaction history for an address
export const getTransactionHistory = async (
  address: string,
  limit: number = 10
): Promise<any[]> => {
  try {
    const provider = getBaseProvider();

    // Get the latest block number
    const latestBlock = await provider.getBlockNumber();

    // Get transactions (simplified - in production, use proper indexing)
    const transactions = [];

    for (let i = 0; i < limit; i++) {
      try {
        const block = await provider.getBlock(latestBlock - i);
        if (block) {
          // Filter transactions involving the address
          for (const txHash of block.transactions.slice(0, 5)) {
            const tx = await provider.getTransaction(txHash);
            if (tx && (tx.from === address || tx.to === address)) {
              transactions.push(tx);
              if (transactions.length >= limit) break;
            }
          }
        }
        if (transactions.length >= limit) break;
      } catch (error) {
        continue;
      }
    }

    return transactions;
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    throw new Error('Failed to fetch transaction history');
  }
};

// Estimate gas for a transaction
export const estimateGas = async (
  to: string,
  data: string,
  value: string = '0'
): Promise<string> => {
  try {
    const provider = getBaseProvider();

    const gasEstimate = await provider.estimateGas({
      to,
      data,
      value,
    });

    return gasEstimate.toString();
  } catch (error) {
    console.error('Error estimating gas:', error);
    throw new Error('Failed to estimate gas');
  }
};

