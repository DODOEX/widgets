import { ChainId } from '@dodoex/api';
import { getUniswapV2Router02ContractAddressByChainId } from '@dodoex/dodo-contract-request';
import { contractRequests } from '../../constants/api';
import { getAMMV2RouterAddress } from './utils';

const CURATOR_ROUTER = '0x14f06FE99a1264825C99FB1C8E05A90036e89d0A';
const POOL = '0x0000000000000000000000000000000000000001';

describe('getAMMV2RouterAddress', () => {
  let getContractSpy: jest.SpyInstance;
  const lpMtCurator = jest.fn();

  beforeEach(() => {
    lpMtCurator.mockReset();
    getContractSpy = jest
      .spyOn(contractRequests, 'getContract')
      .mockReturnValue({ lpMtCurator } as any);
  });

  afterEach(() => {
    getContractSpy.mockRestore();
  });

  it('uses the curator router for curator pools on Pharos', async () => {
    lpMtCurator.mockResolvedValue(POOL);
    await expect(getAMMV2RouterAddress(ChainId.PHAROS, POOL)).resolves.toBe(
      CURATOR_ROUTER,
    );
  });

  it('falls back to the standard router for non-curator pools on Pharos', async () => {
    lpMtCurator.mockRejectedValue({ code: 'CALL_EXCEPTION' });
    await expect(getAMMV2RouterAddress(ChainId.PHAROS, POOL)).resolves.toBe(
      getUniswapV2Router02ContractAddressByChainId(ChainId.PHAROS),
    );
  });

  it('never uses the curator router on chains without it deployed', async () => {
    lpMtCurator.mockResolvedValue(POOL);
    await expect(
      getAMMV2RouterAddress(ChainId.PHAROS_ATLANTIC_TESTNET, POOL),
    ).resolves.not.toBe(CURATOR_ROUTER);
    await expect(getAMMV2RouterAddress(ChainId.MAINNET, POOL)).resolves.not.toBe(
      CURATOR_ROUTER,
    );
    expect(lpMtCurator).not.toHaveBeenCalled();
  });

  it('rethrows non CALL_EXCEPTION errors', async () => {
    lpMtCurator.mockRejectedValue(new Error('network down'));
    await expect(getAMMV2RouterAddress(ChainId.PHAROS, POOL)).rejects.toThrow(
      'network down',
    );
  });
});
