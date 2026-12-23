import enterprise from '../../tenants/enterprise.json';
import apexFreight from '../../tenants/apex-freight.json';
import swiftport from '../../tenants/swiftport.json';
import nordicColdChain from '../../tenants/nordic-coldchain.json';
import { BrandConfig } from './types';

export const TENANT_PRESETS: BrandConfig[] = [
  enterprise as BrandConfig,
  apexFreight as BrandConfig,
  swiftport as BrandConfig,
  nordicColdChain as BrandConfig,
];

export const getTenantById = (id?: string | null): BrandConfig => {
  if (!id) return TENANT_PRESETS[0];
  return TENANT_PRESETS.find((t) => t.id === id) || TENANT_PRESETS[0];
};
