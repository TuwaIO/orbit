import { ConnectorType, OrbitAdapter } from '../types';

/**
 * Extracts the adapter type from a connector type string: the part before the colon, as it stands.
 *
 * @example
 * ```typescript
 * // Returns OrbitAdapter.EVM
 * getAdapterFromConnectorType('evm:metamask');
 *
 * // Returns OrbitAdapter.SOLANA
 * getAdapterFromConnectorType('solana:phantom');
 * ```
 *
 * @param connectorType - Connector type in format "orbit-adapter:connector" (e.g. "evm:metamask", "solana:phantom")
 * @returns The {@link OrbitAdapter} the connector type begins with
 *
 * @remarks
 * Nothing is checked: a string that names another family gives that name, which no adapter answers to
 * ({@link selectAdapterByKey}). Only without a connector type, as in a record saved without one, the answer is EVM.
 */
export function getAdapterFromConnectorType(connectorType: ConnectorType): OrbitAdapter {
  return (connectorType?.split(':')[0] as OrbitAdapter.EVM) ?? OrbitAdapter.EVM;
}
