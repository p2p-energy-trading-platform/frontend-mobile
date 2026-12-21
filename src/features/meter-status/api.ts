import { apiRequest } from '@/lib/api-client';

export type House = {
  houseId: string;
  grid: { gridId: string; displayName: string };
  meterStatus: 'online' | 'offline';
};

export function listHouses() {
  return apiRequest<{ houses: House[] }>('/api/v1/iot/houses');
}
