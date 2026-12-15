import { getAMMV2MintFeeLiquidity, sqrtBigInt } from './ammV2MintFee';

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

    const effectiveSupply = state.totalSupply + fee;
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
