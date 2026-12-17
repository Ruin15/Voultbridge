// Each charger connector maps to the filter plug ids it offers.
// Keys are lowercase; see normalizeConnector.
export const CONNECTOR_PLUG_IDS: Record<string, readonly string[]> = {
  'type 2': ['type-2'],
  ccs2: ['ccs2'],
  'gb/t dc': ['gb-t-dc'],
  'gb/t ac': ['gb-t-ac'],
  'gb/t ac / type2': ['gb-t-ac', 'type-2', 'gb-t-ac-type-2'],
};