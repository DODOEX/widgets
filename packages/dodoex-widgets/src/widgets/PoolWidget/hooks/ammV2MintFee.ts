import {
  fetchUniswapV2PairKLast,
  fetchUniswapV2PairLpMtRatio,
} from '@dodoex/dodo-contract-request';
import { BigNumber } from 'bignumber.js';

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

type AMMV2MintFeeState = Parameters<typeof getAMMV2MintFeeLiquidity>[0];

/** Total supply `burn` divides by: current supply plus the fee LP minted first. */
export function getAMMV2EffectiveTotalSupply(state: AMMV2MintFeeState): bigint {
  return state.totalSupply + getAMMV2MintFeeLiquidity(state);
}

/** Pool reads are decimal-scaled exactly (formatUnits/byWei), so scale back. */
function toRawAmount(amount: BigNumber, decimals: number): bigint {
  return BigInt(
    new BigNumber(amount)
      .times(new BigNumber(10).pow(decimals))
      .integerValue()
      .toFixed(),
  );
}

/**
 * Effective total supply in LP units, from the totalSupply/reserves the pool
 * already queries plus `kLast`/`lpMtRatio`. Those queries are refetched
 * together and batched into one multicall, so they read the same block.
 */
export function getAMMV2WithdrawTotalSupply({
  totalSupply,
  baseReserve,
  quoteReserve,
  lpDecimals,
  baseDecimals,
  quoteDecimals,
  kLast,
  lpMtRatio,
}: {
  totalSupply: BigNumber;
  baseReserve: BigNumber;
  quoteReserve: BigNumber;
  lpDecimals: number;
  baseDecimals: number;
  quoteDecimals: number;
  kLast: bigint;
  lpMtRatio: bigint;
}): BigNumber {
  const effective = getAMMV2EffectiveTotalSupply({
    totalSupply: toRawAmount(totalSupply, lpDecimals),
    // The product is symmetric, so the base/quote vs token0/token1 order
    // does not matter.
    reserve0: toRawAmount(baseReserve, baseDecimals),
    reserve1: toRawAmount(quoteReserve, quoteDecimals),
    kLast,
    lpMtRatio,
  });
  return new BigNumber(effective.toString()).div(
    new BigNumber(10).pow(lpDecimals),
  );
}

/** The only extra reads needed for the fee mint: `kLast` and `lpMtRatio`. */
export async function fetchAMMV2MintFeeParams(
  chainId: number,
  poolAddress: string,
): Promise<{ kLast: bigint; lpMtRatio: bigint }> {
  const [kLast, lpMtRatio] = await Promise.all([
    fetchUniswapV2PairKLast(chainId, poolAddress),
    // DODO-deployed pairs expose a configurable lpMtRatio; original Uniswap
    // pairs do not have the method and hardcode 1/6. Both calls share one
    // multicall: an RPC failure also rejects kLast (so the query still
    // errors), while lpMtRatio failing alone means the method is missing.
    fetchUniswapV2PairLpMtRatio(chainId, poolAddress).catch(
      () => UNISWAP_V2_DEFAULT_LP_MT_RATIO,
    ),
  ]);
  return {
    kLast: BigInt(kLast.toString()),
    lpMtRatio: BigInt(lpMtRatio.toString()),
  };
}
