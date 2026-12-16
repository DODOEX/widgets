import {
  fetchUniswapV2PairKLast,
  fetchUniswapV2PairLpMtRatio,
} from '@dodoex/dodo-contract-request';
import { BigNumber } from 'bignumber.js';
import { formatUnits } from '@dodoex/contract-request';
import {
  fetchAMMV2MintFeeParams,
  getAMMV2EffectiveTotalSupply,
  getAMMV2MintFeeLiquidity,
  getAMMV2WithdrawTotalSupply,
  sqrtBigInt,
} from './ammV2MintFee';

jest.mock('@dodoex/dodo-contract-request', () => ({
  ...jest.requireActual('@dodoex/dodo-contract-request'),
  fetchUniswapV2PairKLast: jest.fn(),
  fetchUniswapV2PairLpMtRatio: jest.fn(),
}));

/**
 * State snapshot of a Pharos mainnet curator AMM V2 pool (lpMtRatio = 2).
 * `actual0/1` are the amounts returned by
 * `callStatic` removeLiquidity on the curator router for an LP holder's full
 * balance (`userLp`).
 */
const pharosCuratorPool = {
  totalSupply: BigInt('2108157762346809767718050'),
  reserve0: BigInt('32015723167199445066298902'),
  reserve1: BigInt('178675607392713052943543'),
  kLast: BigInt('5629504726018623179976069716778178601925516892712'),
  lpMtRatio: BigInt(2),
  userLp: BigInt('1501275851111947810851'),
  actual0: BigInt('22708298388538802962800'),
  actual1: BigInt('126732074307289738653'),
};

describe('sqrtBigInt', () => {
  it('returns the floor square root', () => {
    expect(sqrtBigInt(BigInt(0))).toBe(BigInt(0));
    expect(sqrtBigInt(BigInt(1))).toBe(BigInt(1));
    expect(sqrtBigInt(BigInt(3))).toBe(BigInt(1));
    expect(sqrtBigInt(BigInt(4))).toBe(BigInt(2));
    expect(sqrtBigInt(BigInt(99))).toBe(BigInt(9));
    expect(sqrtBigInt(BigInt(10) ** BigInt(36))).toBe(BigInt(10) ** BigInt(18));
  });
});

describe('getAMMV2MintFeeLiquidity', () => {
  it('matches on-chain removeLiquidity output to the wei', () => {
    const { userLp, actual0, actual1, ...state } = pharosCuratorPool;
    const fee = getAMMV2MintFeeLiquidity(state);
    expect(fee).toBe(BigInt('8444337221365979546048'));

    const effectiveSupply = getAMMV2EffectiveTotalSupply(state);
    expect(effectiveSupply).toBe(state.totalSupply + fee);
    expect((userLp * state.reserve0) / effectiveSupply).toBe(actual0);
    expect((userLp * state.reserve1) / effectiveSupply).toBe(actual1);

    // Without the fee mint the estimate overshoots, which is what made
    // amountMin exceed the real output and revert with INSUFFICIENT_A_AMOUNT.
    expect((userLp * state.reserve0) / state.totalSupply > actual0).toBe(true);
  });

  it('returns 0 when the fee switch is off (kLast == 0)', () => {
    expect(
      getAMMV2MintFeeLiquidity({ ...pharosCuratorPool, kLast: BigInt(0) }),
    ).toBe(BigInt(0));
  });

  it('returns 0 when sqrt(k) has not grown', () => {
    const { reserve0, reserve1 } = pharosCuratorPool;
    expect(
      getAMMV2MintFeeLiquidity({
        ...pharosCuratorPool,
        kLast: reserve0 * reserve1,
      }),
    ).toBe(BigInt(0));
  });

  it('mints 1/6 of the sqrt(k) growth for original Uniswap ratio', () => {
    // rootKLast = 100, rootK = 200, totalSupply = 1000
    // 1000 * 100 / (200 * 5 + 100) = 90
    expect(
      getAMMV2MintFeeLiquidity({
        totalSupply: BigInt(1000),
        reserve0: BigInt(200),
        reserve1: BigInt(200),
        kLast: BigInt(100 * 100),
        lpMtRatio: BigInt(6),
      }),
    ).toBe(BigInt(90));
  });
});

describe('getAMMV2WithdrawTotalSupply', () => {
  it('converts the decimal-scaled pool reads back to wei exactly', () => {
    const { userLp, actual0, actual1, ...state } = pharosCuratorPool;
    // Same scaling as PoolApi: totalSupply via formatUnits, reserves via byWei.
    const total = getAMMV2WithdrawTotalSupply({
      totalSupply: new BigNumber(formatUnits(state.totalSupply, 18)),
      baseReserve: new BigNumber(state.reserve0.toString()).div(10 ** 18),
      quoteReserve: new BigNumber(state.reserve1.toString()).div(10 ** 18),
      lpDecimals: 18,
      baseDecimals: 18,
      quoteDecimals: 18,
      kLast: state.kLast,
      lpMtRatio: state.lpMtRatio,
    });
    expect(total.times('1e18').toFixed()).toBe(
      getAMMV2EffectiveTotalSupply(state).toString(),
    );
  });
});

describe('fetchAMMV2MintFeeParams', () => {
  beforeEach(() => {
    jest.mocked(fetchUniswapV2PairKLast).mockResolvedValue(BigInt(10000));
  });

  it('uses the pair lpMtRatio when available', async () => {
    jest.mocked(fetchUniswapV2PairLpMtRatio).mockResolvedValue(BigInt(2));
    await expect(fetchAMMV2MintFeeParams(1, '0x1')).resolves.toEqual({
      kLast: BigInt(10000),
      lpMtRatio: BigInt(2),
    });
  });

  it('falls back to 1/6 when the pair has no lpMtRatio', async () => {
    jest
      .mocked(fetchUniswapV2PairLpMtRatio)
      .mockRejectedValue(new Error('batchSend error, dataValid is false'));
    await expect(fetchAMMV2MintFeeParams(1, '0x1')).resolves.toEqual({
      kLast: BigInt(10000),
      lpMtRatio: BigInt(6),
    });
  });

  it('still fails when kLast fails', async () => {
    jest.mocked(fetchUniswapV2PairLpMtRatio).mockResolvedValue(BigInt(2));
    jest
      .mocked(fetchUniswapV2PairKLast)
      .mockRejectedValue(new Error('network down'));
    await expect(fetchAMMV2MintFeeParams(1, '0x1')).rejects.toThrow(
      'network down',
    );
  });
});
