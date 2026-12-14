import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import LpFeeRewardBanner from './LpFeeRewardBanner';
import { useClaimLpFeeRewardSubmit } from '../hooks/useClaimLpFeeRewardSubmit';

const mockWallet: { account?: string; connectedChainId?: number } = {};
const mockActivity: Record<string, any> = {};
const mutate = jest.fn();

jest.mock('@dodoex/components', () => ({
  alpha: () => 'rgba(0,0,0,0)',
  useTheme: () => ({
    palette: { primary: { main: '#000', contrastText: '#fff' } },
  }),
  Box: ({ children }: any) => <div>{children}</div>,
  Button: ({ children, disabled, onClick }: any) => (
    <button disabled={disabled} onClick={onClick}>
      {children}
    </button>
  ),
  QuestionTooltip: () => null,
}));
jest.mock('../../../../components/ConnectWallet/NeedConnectButton', () => ({
  __esModule: true,
  default: ({ chainId }: any) => <button>switch-to-{chainId}</button>,
}));
jest.mock('../../../../components/UserOptionsProvider', () => ({
  useUserOptions: () => ({ lpFeeRewardActivity: mockActivity }),
}));
jest.mock('../../../../hooks/ConnectWallet/useWalletInfo', () => ({
  useWalletInfo: () => mockWallet,
}));
jest.mock('../../../../hooks/useGraphQLRequests', () => ({
  useGraphQLRequests: () => ({ getQuery: () => ({ queryKey: ['reward'] }) }),
}));
jest.mock('../../../../hooks/style/useWidgetDevice', () => ({
  useWidgetDevice: () => ({ isMobile: false }),
}));
jest.mock('@tanstack/react-query', () => ({
  useQuery: () => ({
    data: {
      lp_fee_reward_getUserReward: {
        claimStatus: 'CLAIMABLE',
        claimableReward: '12.5',
      },
    },
    refetch: jest.fn(),
  }),
}));
jest.mock('../hooks/useClaimLpFeeRewardSubmit', () => ({
  useClaimLpFeeRewardSubmit: jest.fn(() => ({ mutate, isPending: false })),
}));

function setup({
  chainId,
  connectedChainId,
}: {
  chainId?: number;
  connectedChainId?: number;
}) {
  Object.keys(mockActivity).forEach((k) => delete mockActivity[k]);
  Object.assign(mockActivity, { activity: 'pharos_lp_fee_reward', chainId });
  mockWallet.account = '0xuser';
  mockWallet.connectedChainId = connectedChainId;
  return render(<LpFeeRewardBanner />);
}

describe('LpFeeRewardBanner claim chain gating', () => {
  beforeEach(() => {
    mutate.mockReset();
  });

  it('keeps the previous behavior when chainId is not configured', () => {
    setup({ connectedChainId: 1 });
    fireEvent.click(screen.getByText('Claim'));
    expect(mutate).toHaveBeenCalledTimes(1);
    expect(screen.queryByText(/switch-to/)).toBeNull();
  });

  it('asks to switch chain when connected to a different chain', () => {
    setup({ chainId: 1672, connectedChainId: 1 });
    expect(screen.getByText('switch-to-1672')).toBeTruthy();
    expect(screen.queryByText('Claim')).toBeNull();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('allows claiming on the configured chain', () => {
    setup({ chainId: 1672, connectedChainId: 1672 });
    fireEvent.click(screen.getByText('Claim'));
    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it('passes the reward chain to the claim hook', () => {
    setup({ chainId: 1672, connectedChainId: 1672 });
    expect(useClaimLpFeeRewardSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ chainId: 1672 }),
    );
  });
});
