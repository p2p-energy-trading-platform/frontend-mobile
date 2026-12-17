import { apiRequest } from '@/lib/api-client';

export type AssetType = 'bess' | 'ev';
export type EnergyBucketSize = '5m' | '15m' | '30m' | '1h' | '1d';

export type House = {
  houseId: string;
  grid: { gridId: string; displayName: string };
  meterId: string;
  deviceClass: 'consumer' | 'residential_prosumer' | 'commercial';
  ratedSolarKw?: number;
  meterStatus: 'online' | 'offline';
  lastHeartbeatAt?: string;
};

export type FlexibleAsset = {
  assetId: string;
  assetType: AssetType;
  capacityKwh: number;
  maxChargeKw: number;
  maxDischargeKw: number;
  v2gCapable?: boolean;
};

export type HouseDetails = {
  house: House;
  flexibleAssets: FlexibleAsset[];
};

export type StorageAssetReading = {
  assetId: string;
  assetType: AssetType;
  socPct: number;
  /** Positive while charging, negative while discharging. */
  powerKw: number;
  capacityKwh: number;
  pluggedIn?: boolean;
};

export type MeterReading = {
  meterId: string;
  measuredAt: string;
  seq: number;
  solarKw: number;
  consumptionKw: number;
  /** Positive while exporting to the grid, negative while importing. */
  netKw: number;
  storageAssets: StorageAssetReading[];
};

export type EnergyTotals = {
  generatedKwh: number;
  consumedKwh: number;
  exportedKwh: number;
  importedKwh: number;
  storageChargedKwh: number;
  storageDischargedKwh: number;
};

export type EnergyFlows = {
  solarToHomeKwh: number;
  solarToStorageKwh: number;
  solarToGridKwh: number;
  gridToHomeKwh: number;
  gridToStorageKwh: number;
  storageToHomeKwh: number;
  storageToGridKwh: number;
};

export type EnergySummary = {
  totals: EnergyTotals;
  flows: EnergyFlows;
  selfConsumptionPct?: number;
};

export type EnergyBucket = {
  startsAt: string;
  energy: EnergyTotals;
  averagePower: {
    solarKw: number;
    consumptionKw: number;
    exportKw: number;
    importKw: number;
  };
};

export type EnergySeries = { buckets: EnergyBucket[] };

/** `from` and `to` are ISO date-times. */
export type TimeRange = { from: string; to: string };

export type SeriesRange = TimeRange & { bucket: EnergyBucketSize; timeZone: string };

function housePath(houseId: string) {
  return `/api/v1/iot/houses/${encodeURIComponent(houseId)}`;
}

function query(params: Record<string, string>) {
  return Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&');
}

export function listHouses() {
  return apiRequest<{ houses: House[] }>('/api/v1/iot/houses');
}

export function getHouse(houseId: string) {
  return apiRequest<HouseDetails>(housePath(houseId));
}

export function getLatestReading(houseId: string) {
  return apiRequest<MeterReading>(`${housePath(houseId)}/latest-reading`);
}

export function getEnergySummary(houseId: string, { from, to }: TimeRange) {
  return apiRequest<EnergySummary>(`${housePath(houseId)}/energy-summary?${query({ from, to })}`);
}

export function getEnergySeries(houseId: string, { from, to, bucket, timeZone }: SeriesRange) {
  return apiRequest<EnergySeries>(
    `${housePath(houseId)}/energy-series?${query({ from, to, bucket, timeZone })}`,
  );
}
