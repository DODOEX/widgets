import {
  fetchUniswapV2PairGetReserves,
  fetchUniswapV2PairKLast,
  fetchUniswapV2PairLpMtRatio,
  fetchUniswapV2PairTotalSupply,
  getUniswapV2Router02ContractAddressByChainId,
} from '@dodoex/dodo-contract-request';

/**
 * Original Uniswap V2 pairs hardcode the protocol fee to 1/6 of the growth in
 * sqrt(k), which is equivalent to `lpMtRatio = 6`.
 */
const UNISWAP_V2_DEFAULT_LP_MT_RATIO = BigInt(6);

/** Floor integer square root, same result as `Math.sqrt` in UniswapV2Pair. */
export function sqrtBigInt(y: bigint): bigint {
  if (y > BigInt(3)) {
    let z = y;
    let x = y / BigInt(2) + BigInt(1);
    while (x < z) {
      z = x;
      x = (y / x + x) / BigInt(2);
    }
    return z;
  }
  return y === BigInt(0) ? BigInt(0) : BigInt(1);
}

/**
 * LP amount that `UniswapV2Pair._mintFee` will mint to the fee receiver at the
 * start of the next `mint`/`burn`. `burn` divides by the total supply *after*
 * this mint, so ignoring it overestimates what a remover receives.
 *
 * Mirrors the contract:
 *   numerator   = totalSupply * (rootK - rootKLast)
 *   denominator = rootK * (lpMtRatio - 1) + rootKLast
 *
 * `kLast` is only non-zero while the fee switch is on, so `kLast == 0` means
 * no mint.
 */
export function getAMMV2MintFeeLiquidity({
  totalSupply,
  reserve0,
  reserve1,
  kLast,
  lpMtRatio,
}: {
  totalSupply: bigint;
  reserve0: bigint;
  reserve1: bigint;
  kLast: bigint;
  lpMtRatio: bigint;
}): bigint {
  if (kLast === BigInt(0) || lpMtRatio < BigInt(1)) return BigInt(0);
  const rootK = sqrtBigInt(reserve0 * reserve1);
  const rootKLast = sqrtBigInt(kLast);
  if (rootK <= rootKLast) return BigInt(0);
  const numerator = totalSupply * (rootK - rootKLast);
  const denominator = rootK * (lpMtRatio - BigInt(1)) + rootKLast;
  if (denominator === BigInt(0)) return BigInt(0);
  return numerator / denominator;
}

export async function fetchAMMV2MintFeeLiquidity(
  chainId: number,
  poolAddress: string,
): Promise<bigint> {
  // DODO-deployed pairs (chains with the dynamic-fee router) expose a
  // configurable lpMtRatio; original Uniswap pairs do not have the method.
  const hasLpMtRatio = !!getUniswapV2Router02ContractAddressByChainId(chainId);
  const [totalSupply, reserves, kLast, lpMtRatio] = await Promise.all([
    fetchUniswapV2PairTotalSupply(chainId, poolAddress),
    fetchUniswapV2PairGetReserves(chainId, poolAddress),
    fetchUniswapV2PairKLast(chainId, poolAddress),
    hasLpMtRatio
      ? fetchUniswapV2PairLpMtRatio(chainId, poolAddress)
      : Promise.resolve(UNISWAP_V2_DEFAULT_LP_MT_RATIO),
  ]);
  return getAMMV2MintFeeLiquidity({
    totalSupply: BigInt(totalSupply.toString()),
    reserve0: BigInt(reserves._reserve0.toString()),
    reserve1: BigInt(reserves._reserve1.toString()),
    kLast: BigInt(kLast.toString()),
    lpMtRatio: BigInt(lpMtRatio.toString()),
  });
}
