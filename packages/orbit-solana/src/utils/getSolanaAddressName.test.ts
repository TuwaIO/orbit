import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { clearSolanaNameCache, getSolanaAddressName, getSolanaNameCacheSize } from './getSolanaAddressName';

const ADDRESS = '11111111111111111111111111111111';
// Base58 is case-sensitive: these two differ by the case of one letter and are different accounts
const TWINS = ['kgERWXbLfs7Vqvn2mwbRG3Nk4tByy8cgdPe9ZeV9oP7', 'kgERWXbLfs7vqvn2mwbRG3Nk4tByy8cgdPe9ZeV9oP7'] as const;

describe('getSolanaAddressName', () => {
  // A test reaches no network: a request it does not answer itself fails
  let fetchSpy: MockInstance<typeof fetch>;

  beforeEach(() => {
    clearSolanaNameCache();
    vi.restoreAllMocks();
    fetchSpy = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('A test sends nothing over the network'));
  });

  afterEach(() => {
    clearSolanaNameCache();
    vi.restoreAllMocks();
  });

  it('returns empty string if address is empty', async () => {
    expect(await getSolanaAddressName('')).toBe('');
  });

  it('returns the input as fallback if address is not a valid Solana address', async () => {
    const invalid = 'not-a-solana-address';
    expect(await getSolanaAddressName(invalid)).toBe(invalid);
  });

  it('asks no name service unless snsName is on, and returns the address', async () => {
    expect(await getSolanaAddressName(ADDRESS)).toBe(ADDRESS);
    expect(await getSolanaAddressName(ADDRESS, { snsName: false })).toBe(ADDRESS);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(getSolanaNameCacheSize()).toBe(0);
  });

  it('with snsName, takes the favorite domain of the address from the Bonfida SNS API and keeps it', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ result: { [ADDRESS]: 'satoshisystem.sol' } }),
    } as unknown as Response);

    expect(await getSolanaAddressName(ADDRESS, { snsName: true })).toBe('satoshisystem.sol');
    expect(getSolanaNameCacheSize()).toBe(1);
    expect(fetchSpy).toHaveBeenCalledWith(`https://sns-api.bonfida.com/v2/user/fav-domains/${ADDRESS}`);

    // Second call should hit cache without another fetch call
    expect(await getSolanaAddressName(ADDRESS, { snsName: true })).toBe('satoshisystem.sol');
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Without the option the name it kept is not read either: the answer does not depend on an earlier call
    expect(await getSolanaAddressName(ADDRESS)).toBe(ADDRESS);
  });

  it('with snsName, keeps the names of addresses that differ by the case of a letter apart', async () => {
    fetchSpy.mockImplementation(async (url) => {
      const address = String(url).split('/').at(-1) ?? '';
      return {
        ok: true,
        json: async () => ({ result: { [address]: `${TWINS.indexOf(address as never)}.sol` } }),
      } as Response;
    });

    expect(await getSolanaAddressName(TWINS[0], { snsName: true })).toBe('0.sol');
    expect(await getSolanaAddressName(TWINS[1], { snsName: true })).toBe('1.sol');
    expect(await getSolanaAddressName(TWINS[0], { snsName: true })).toBe('0.sol');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('with snsName, falls back to the address when SNS has no name', async () => {
    fetchSpy.mockResolvedValueOnce({ ok: false } as unknown as Response);

    expect(await getSolanaAddressName(ADDRESS, { snsName: true })).toBe(ADDRESS);
  });
});
