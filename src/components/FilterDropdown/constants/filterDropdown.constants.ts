import ConnectorIcon from '../../../../assets/voltbridge/filter/connector.svg';
import AtmIcon from '../../../../assets/voltbridge/filter/atm.svg';
import CafeIcon from '../../../../assets/voltbridge/filter/cafe.svg';
import RestaurantIcon from '../../../../assets/voltbridge/filter/restaurant.svg';
import RestroomIcon from '../../../../assets/voltbridge/filter/restroom.svg';
import WifiIcon from '../../../../assets/voltbridge/filter/wifi.svg';
import type { FilterOption } from '../types/filterDropdown.types';

export const CONNECTOR_OPTIONS: readonly FilterOption[] = [
  { id: 'type-2', label: 'Type 2', Icon: ConnectorIcon },
  { id: 'gb-t-dc', label: 'GB/T DC', Icon: ConnectorIcon },
  { id: 'ccs2', label: 'CCS2', Icon: ConnectorIcon },
  { id: 'gb-t-ac', label: 'GB/T AC', Icon: ConnectorIcon },
  { id: 'gb-t-ac-type-2', label: 'GB/T AC / Type2', Icon: ConnectorIcon, multiline: true },
];

export const AMENITY_OPTIONS: readonly FilterOption[] = [
  { id: 'restroom', label: 'Restroom', Icon: RestroomIcon },
  { id: 'restaurant', label: 'Restaurant', Icon: RestaurantIcon },
  { id: 'cafe', label: 'Cafe', Icon: CafeIcon },
  { id: 'atm', label: 'ATM', Icon: AtmIcon },
  { id: 'wi-fi', label: 'Wi-Fi', Icon: WifiIcon },
];
