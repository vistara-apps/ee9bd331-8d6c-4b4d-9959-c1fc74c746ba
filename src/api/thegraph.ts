// The Graph API Integration for Base
import { ApiResponse } from '@/types';

// The Graph endpoints for Base
const THE_GRAPH_BASE_URL = 'https://api.thegraph.com/subgraphs/name';

// Uniswap V3 subgraph on Base
const UNISWAP_V3_BASE_SUBGRAPH = `${THE_GRAPH_BASE_URL}/uniswap/uniswap-v3`;

// Aerodrome subgraph on Base (if available)
const AERODROME_BASE_SUBGRAPH = `${THE_GRAPH_BASE_URL}/aerodrome/aerodrome-base`;

interface GraphQLResponse<T> {
  data: T;
  errors?: Array<{ message: string }>;
}

// Generic GraphQL query function
const querySubgraph = async <T>(
  endpoint: string,
  query: string,
  variables?: Record<string, any>
): Promise<T> => {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
      }),
    });

    if (!response.ok) {
      throw new Error(`GraphQL request failed: ${response.statusText}`);
    }

    const result: GraphQLResponse<T> = await response.json();

    if (result.errors) {
      throw new Error(`GraphQL errors: ${result.errors.map(e => e.message).join(', ')}`);
    }

    return result.data;
  } catch (error) {
    console.error('Error querying subgraph:', error);
    throw error;
  }
};

// Get token pairs from Uniswap V3 on Base
export const getTokenPairs = async (limit: number = 100) => {
  const query = `
    query GetTokenPairs($limit: Int!) {
      pairs(
        first: $limit
        orderBy: volumeUSD
        orderDirection: desc
        where: { volumeUSD_gt: "1000" }
      ) {
        id
        token0 {
          id
          symbol
          name
        }
        token1 {
          id
          symbol
          name
        }
        volumeUSD
        volumeToken0
        volumeToken1
        txCount
        createdAtTimestamp
      }
    }
  `;

  try {
    const data = await querySubgraph(UNISWAP_V3_BASE_SUBGRAPH, query, { limit });
    return data.pairs || [];
  } catch (error) {
    console.error('Error fetching token pairs:', error);
    return [];
  }
};

// Get token information
export const getTokenInfo = async (tokenId: string) => {
  const query = `
    query GetTokenInfo($tokenId: ID!) {
      token(id: $tokenId) {
        id
        symbol
        name
        decimals
        volume
        volumeUSD
        untrackedVolumeUSD
        txCount
        poolCount
        totalValueLocked
        totalValueLockedUSD
        derivedETH
      }
    }
  `;

  try {
    const data = await querySubgraph(UNISWAP_V3_BASE_SUBGRAPH, query, { tokenId });
    return data.token;
  } catch (error) {
    console.error('Error fetching token info:', error);
    return null;
  }
};

// Get pool information
export const getPoolInfo = async (poolId: string) => {
  const query = `
    query GetPoolInfo($poolId: ID!) {
      pool(id: $poolId) {
        id
        token0 {
          id
          symbol
        }
        token1 {
          id
          symbol
        }
        feeTier
        liquidity
        sqrtPrice
        tick
        token0Price
        token1Price
        volumeToken0
        volumeToken1
        volumeUSD
        totalValueLockedToken0
        totalValueLockedToken1
        totalValueLockedUSD
      }
    }
  `;

  try {
    const data = await querySubgraph(UNISWAP_V3_BASE_SUBGRAPH, query, { poolId });
    return data.pool;
  } catch (error) {
    console.error('Error fetching pool info:', error);
    return null;
  }
};

// Get recent swaps for a pool
export const getRecentSwaps = async (poolId: string, limit: number = 20) => {
  const query = `
    query GetRecentSwaps($poolId: ID!, $limit: Int!) {
      swaps(
        first: $limit
        orderBy: timestamp
        orderDirection: desc
        where: { pool: $poolId }
      ) {
        id
        timestamp
        amount0
        amount1
        amountUSD
        sqrtPriceX96
        tick
        transaction {
          id
          blockNumber
        }
      }
    }
  `;

  try {
    const data = await querySubgraph(UNISWAP_V3_BASE_SUBGRAPH, query, { poolId, limit });
    return data.swaps || [];
  } catch (error) {
    console.error('Error fetching recent swaps:', error);
    return [];
  }
};

// Get DEX statistics
export const getDexStats = async () => {
  const query = `
    query GetDexStats {
      uniswapDayDatas(
        first: 1
        orderBy: date
        orderDirection: desc
      ) {
        date
        volumeUSD
        tvlUSD
        feesUSD
      }
    }
  `;

  try {
    const data = await querySubgraph(UNISWAP_V3_BASE_SUBGRAPH, query);
    return data.uniswapDayDatas?.[0] || null;
  } catch (error) {
    console.error('Error fetching DEX stats:', error);
    return null;
  }
};

// Search for tokens by symbol or name
export const searchTokens = async (searchTerm: string, limit: number = 10) => {
  const query = `
    query SearchTokens($searchTerm: String!, $limit: Int!) {
      tokens(
        first: $limit
        where: {
          or: [
            { symbol_contains_nocase: $searchTerm }
            { name_contains_nocase: $searchTerm }
          ]
        }
      ) {
        id
        symbol
        name
        decimals
        volumeUSD
        totalValueLockedUSD
      }
    }
  `;

  try {
    const data = await querySubgraph(UNISWAP_V3_BASE_SUBGRAPH, query, {
      searchTerm,
      limit
    });
    return data.tokens || [];
  } catch (error) {
    console.error('Error searching tokens:', error);
    return [];
  }
};

