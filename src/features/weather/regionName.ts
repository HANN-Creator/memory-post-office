import type { LocationGeocodedAddress } from 'expo-location';

export function weatherRegionName(address: Partial<LocationGeocodedAddress> | null | undefined): string | null {
  if (!address) return null;
  // Use administrative areas only, never a street number, building name, or full postal address.
  const parts = [address.region, address.subregion, address.city, address.district]
    .filter((value): value is string => typeof value === 'string' && value.trim().length > 0)
    .map(value => value.trim().replace(/\s+/g, ' '));
  const unique = [...new Set(parts)];
  // Some providers include the city within the district field (e.g. "성남시 분당구").
  return unique.filter(part => !unique.some(other => other !== part && (other.startsWith(`${part} `) || other.endsWith(` ${part}`))))
    .join(' ') || null;
}
