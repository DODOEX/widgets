import { AMMV3Api, ChainId, ExcludeNone, PoolApi, PoolType } from '@dodoex/api';
import { contractRequests } from '../../constants/api';
import { TokenInfo } from '../../hooks/Token';
import { OperatePool } from './PoolOperate/types';
import {
  getUniswapV2FactoryContractAddressByChainId,
  getUniswapV2Router02ContractAddressByChainId,
  getUniswapV2Router02FixedFeeContractAddressByChainId,
} from '@dodoex/dodo-contract-request';

export const poolApi = new PoolApi({
  contractRequests,
});

export const ammV3Api = new AMMV3Api({
  contractRequests,
});

/**
 * Router for curator AMM V2 pools (pools implementing `lpMtCurator()`), keyed
 * by chain. Only deployed on chains listed here; other chains always fall back
 * to the standard router so tokens are never approved/sent to an address
 * without the curator router deployed.
 */
const LP_MT_CURATOR_ROUTER_MAP: Partial<Record<ChainId, string>> = {
  [ChainId.PHAROS]: '0x14f06FE99a1264825C99FB1C8E05A90036e89d0A',
};
const LP_MT_CURATOR_ABI = ['function lpMtCurator() view returns (address)'];

function isMissingLpMtCurator(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'CALL_EXCEPTION'
  );
}

export async function getAMMV2RouterAddress(
  chainId: number | undefined,
  poolAddress: string | undefined,
) {
  if (!chainId) return undefined;

  const curatorRouter = LP_MT_CURATOR_ROUTER_MAP[chainId as ChainId];
  if (poolAddress && curatorRouter) {
    try {
      const pool = contractRequests.getContract(
        chainId,
        poolAddress,
        LP_MT_CURATOR_ABI,
      );
      await pool.lpMtCurator();
      return curatorRouter;
    } catch (error) {
      if (!isMissingLpMtCurator(error)) {
        throw error;
      }
      // Standard AMM V2 pools do not implement lpMtCurator.
    }
  }

  return (
    getUniswapV2Router02ContractAddressByChainId(chainId) ||
    getUniswapV2Router02FixedFeeContractAddressByChainId(chainId)
  );
}

export type FetchLiquidityListLqList = ExcludeNone<
  ReturnType<
    Exclude<(typeof PoolApi.graphql.fetchLiquidityList)['__apiType'], undefined>
  >['liquidity_list']
>['lqList'];

export type FetchMyLiquidityListLqList = ExcludeNone<
  ReturnType<
    Exclude<
      (typeof PoolApi.graphql.fetchMyLiquidityList)['__apiType'],
      undefined
    >
  >['liquidity_list']
>['lqList'];

export type FetchMyCreateListLqList = ExcludeNone<
  ReturnType<
    Exclude<
      (typeof PoolApi.graphql.fetchDashboardPairList)['__apiType'],
      undefined
    >
  >['dashboard_pairs_list']
>['list'];

export type FetchPoolList = ExcludeNone<
  ReturnType<
    Exclude<(typeof PoolApi.graphql.fetchPoolList)['__apiType'], undefined>
  >['pairs']
>;

export function convertLiquidityTokenToTokenInfo(
  token:
    | {
        id: string;
        symbol: string;
        name: string;
        decimals: number;
        logoImg?: string | null;
      }
    | undefined,
  chainId: ChainId | number,
) {
  if (!token) return token;
  return {
    chainId: chainId,
    address: token.id,
    name: token.name,
    decimals: Number(token.decimals),
    symbol: token.symbol,
    logoURI: token.logoImg ?? '',
  } as TokenInfo;
}

export function convertFetchLiquidityToOperateData(
  lqData: ExcludeNone<FetchLiquidityListLqList>[0],
): OperatePool {
  const pair = lqData?.pair;
  if (!pair) return undefined;
  return {
    address: pair.id,
    chainId: pair.chainId,
    baseToken: convertLiquidityTokenToTokenInfo(
      pair.baseToken,
      pair.chainId,
    ) as TokenInfo,
    quoteToken: convertLiquidityTokenToTokenInfo(
      pair.quoteToken,
      pair.chainId,
    ) as TokenInfo,
    type: pair.type as PoolType,
    creator: pair.creator,
    baseLpToken: {
      id: pair.baseLpToken?.id as string,
      decimals: Number(pair.baseLpToken?.decimals ?? 18),
    },
    quoteLpToken: {
      id: pair.quoteLpToken?.id as string,
      decimals: Number(pair.quoteLpToken?.decimals ?? 18),
    },
    lpFeeRate: lqData?.pair?.lpFeeRate,
  };
}

export function convertFetchMyLiquidityToOperateData(
  lqData: ExcludeNone<FetchMyLiquidityListLqList>[0],
): OperatePool {
  const data = convertFetchLiquidityToOperateData(lqData);
  if (!data) {
    return undefined;
  }

  return {
    ...data,
    liquidityPositions: lqData?.liquidityPositions,
  };
}

export function convertFetchPoolToOperateData(
  pool: FetchPoolList[0],
  chainId: number,
): OperatePool {
  if (!pool) return undefined;
  return {
    address: pool.id,
    chainId: chainId,
    baseToken: convertLiquidityTokenToTokenInfo(
      pool.baseToken,
      chainId,
    ) as TokenInfo,
    quoteToken: convertLiquidityTokenToTokenInfo(
      pool.quoteToken,
      chainId,
    ) as TokenInfo,
    type: pool.type as PoolType,
    creator: pool.creator,
    baseLpToken: {
      id: pool.baseLpToken?.id as string,
      decimals: Number(pool.baseLpToken?.decimals ?? 18),
    },
    quoteLpToken: {
      id: pool.quoteLpToken?.id as string,
      decimals: Number(pool.quoteLpToken?.decimals ?? 18),
    },
  };
}

export function getPoolAMMOrPMM(type: PoolType) {
  switch (type) {
    case 'AMMV2':
      return 'AMM V2';
    case 'AMMV3':
      return 'AMM V3';
    default:
      return 'PMM';
  }
}

export function getIsAMMV2DynamicFeeContractByChainId(chainId: number) {
  return !!(
    getUniswapV2FactoryContractAddressByChainId(chainId) &&
    getUniswapV2Router02ContractAddressByChainId(chainId)
  );
}
