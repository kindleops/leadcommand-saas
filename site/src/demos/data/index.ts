import type { DemoDataset } from './types';
import type { DemoVerticalId } from '../../verticals';
import { REAL_ESTATE } from './real-estate';
import { HOME_SERVICES } from './home-services';
import { ROOFING } from './roofing';
import { B2B_SALES } from './b2b-sales';

export * from './types';

export const DATASETS: Record<DemoVerticalId, DemoDataset> = {
  'real-estate': REAL_ESTATE,
  'home-services': HOME_SERVICES,
  roofing: ROOFING,
  'b2b-sales': B2B_SALES,
};

export const DEFAULT_DATASET: DemoVerticalId = 'real-estate';
