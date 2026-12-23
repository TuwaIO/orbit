import { lastConnectedConnectorHelpers } from '@tuwaio/orbit-core';

import { getAvailableSolanaConnectors } from './getAvailableSolanaConnectors';

/**
 * Finds the Wallet Standard wallet that holds the last connected address.
 * The address is read from `lastConnectedConnectorHelpers` in `@tuwaio/orbit-core` (localStorage) and matched exactly
 * against the accounts of {@link getAvailableSolanaConnectors}: base58 in another case is another account.
 *
 * @returns The connected wallet as a `UiWallet`.
 * @throws {Error} "Connector not provided. Cannot perform chain check." if no available wallet holds that address.
 */
export function getConnectedSolanaConnector() {
  const lastConnectedConnector = lastConnectedConnectorHelpers.getLastConnectedConnector();
  const connectors = getAvailableSolanaConnectors();
  const connectedConnector = connectors.find((w) =>
    // Exactly: a base58 address in another case is another account
    w.accounts.find((a) => a.address === lastConnectedConnector?.address),
  );
  if (!connectedConnector) {
    throw new Error('Connector not provided. Cannot perform chain check.');
  }
  return connectedConnector;
}
