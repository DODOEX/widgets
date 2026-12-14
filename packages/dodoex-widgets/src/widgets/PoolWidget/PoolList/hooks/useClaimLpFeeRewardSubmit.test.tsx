import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useClaimLpFeeRewardSubmit } from './useClaimLpFeeRewardSubmit';

const mockWallet: { account?: string; connectedChainId?: number } = {};
const execute = jest.fn();

jest.mock('../../../../hooks/ConnectWallet/useWalletInfo', () => ({
  useWalletInfo: () => mockWallet,
}));
jest.mock('../../../../hooks/Submission', () => ({
  useSubmission: () => ({ execute }),
}));
jest.mock('@dodoex/api', () => ({
  SystemApi: {
    encode: {
      claimLpFeeReward: ({ claimContract }: any) => ({
        to: claimContract,
        data: '0x',
        value: 0,
      }),
    },
  },
}));

const reward = {
  claimContract: '0x0000000000000000000000000000000000000002',
  claimableRewardRaw: '100',
  index: 0,
  proof: ['0x01'],
};

function renderClaim(chainId?: number) {
  const client = new QueryClient();
  return renderHook(() => useClaimLpFeeRewardSubmit({ reward, chainId }), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
}

describe('useClaimLpFeeRewardSubmit', () => {
  beforeEach(() => {
    execute.mockReset();
    mockWallet.account = '0xuser';
  });

  it('refuses to claim on a chain other than the reward chain', async () => {
    mockWallet.connectedChainId = 1;
    const { result } = renderClaim(1672);
    act(() => result.current.mutate());
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(execute).not.toHaveBeenCalled();
  });

  it('claims on the reward chain', async () => {
    mockWallet.connectedChainId = 1672;
    const { result } = renderClaim(1672);
    act(() => result.current.mutate());
    await waitFor(() => expect(execute).toHaveBeenCalledTimes(1));
  });

  it('claims on the current chain when no reward chain is configured', async () => {
    mockWallet.connectedChainId = 1;
    const { result } = renderClaim();
    act(() => result.current.mutate());
    await waitFor(() => expect(execute).toHaveBeenCalledTimes(1));
  });
});
