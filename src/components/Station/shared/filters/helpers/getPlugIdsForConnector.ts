import { CONNECTOR_PLUG_IDS } from '../constants/connectorPlugs.constants';

function normalizeConnector(connector: string) {
  return connector.trim().toLowerCase().replace(/\s+/g, ' ');
}

// Unknown connectors return an empty list.
export function getPlugIdsForConnector(connector: string): readonly string[] {
  return CONNECTOR_PLUG_IDS[normalizeConnector(connector)] ?? [];
}