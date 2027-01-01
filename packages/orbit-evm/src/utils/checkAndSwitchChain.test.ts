import type { Config } from '@wagmi/core';
import { UserRejectedRequestError } from 'viem';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkAndSwitchChain } from './checkAndSwitchChain';

const mockGetConnection = vi.fn();
const mockSwitchChain = vi.fn();

vi.mock('@wagmi/core', () => ({
  getConnection: (...args: unknown[]) => mockGetConnection(...args),
  switchChain: (...args: unknown[]) => mockSwitchChain(...args),
}));

describe('checkAndSwitchChain', () => {
  const dummyConfig = {} as Config;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does nothing if no wallet connector is active', async () => {
    mockGetConnection.mockReturnValue({
      connector: undefined,
      chainId: 1,
    });

    await checkAndSwitchChain(137, dummyConfig);
    expect(mockSwitchChain).not.toHaveBeenCalled();
  });

  it('does nothing if wallet is already on the desired chain', async () => {
    mockGetConnection.mockReturnValue({
      connector: { id: 'mock' },
      chainId: 1,
    });

    await checkAndSwitchChain(1, dummyConfig);
    expect(mockSwitchChain).not.toHaveBeenCalled();
  });

  it('calls switchChain if wallet is on a different chain', async () => {
    mockGetConnection.mockReturnValue({
      connector: { id: 'mock' },
      chainId: 1,
    });
    mockSwitchChain.mockResolvedValue({});

    await checkAndSwitchChain(137, dummyConfig);
    expect(mockSwitchChain).toHaveBeenCalledWith(expect.anything(), { chainId: 137 });
  });

  it('throws a specific error without logging console.error if user rejected via error.cause', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetConnection.mockReturnValue({
      connector: { id: 'mock' },
      chainId: 1,
    });

    const rejectionError = new Error('User rejected', {
      cause: { name: 'UserRejectedRequestError' },
    });
    mockSwitchChain.mockRejectedValue(rejectionError);

    await expect(checkAndSwitchChain(137, dummyConfig)).rejects.toThrow('User rejected the request to switch network.');
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('throws a specific error without logging console.error when switchChain throws UserRejectedRequestError directly', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetConnection.mockReturnValue({
      connector: { id: 'mock' },
      chainId: 1,
    });

    const providerError = Object.assign(new Error('User rejected the request.'), { code: 4001 });
    const directRejection = new UserRejectedRequestError(providerError);
    mockSwitchChain.mockRejectedValue(directRejection);

    await expect(checkAndSwitchChain(137, dummyConfig)).rejects.toThrow('User rejected the request to switch network.');
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('detects EIP-1193 code 4001, WalletConnect, and deeply nested rejections via isUserRejection', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetConnection.mockReturnValue({
      connector: { id: 'mock' },
      chainId: 1,
    });

    const deepRejection = new Error('Switch failed', {
      cause: new Error('Wallet provider error', {
        cause: { code: 4001 },
      }),
    });
    mockSwitchChain.mockRejectedValueOnce(deepRejection);

    await expect(checkAndSwitchChain(137, dummyConfig)).rejects.toThrow('User rejected the request to switch network.');

    mockSwitchChain.mockRejectedValueOnce({ code: 5000, message: 'Request was rejected' });

    await expect(checkAndSwitchChain(137, dummyConfig)).rejects.toThrow('User rejected the request to switch network.');
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('logs console.error and throws generic error for non-rejection failures', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockGetConnection.mockReturnValue({
      connector: { id: 'mock' },
      chainId: 1,
    });

    const rpcError = new Error('RPC timeout');
    mockSwitchChain.mockRejectedValue(rpcError);

    await expect(checkAndSwitchChain(137, dummyConfig)).rejects.toThrow(
      'An error occurred while switching the network.',
    );
    expect(errorSpy).toHaveBeenCalledWith('Failed to switch network:', rpcError);
    errorSpy.mockRestore();
  });
});
