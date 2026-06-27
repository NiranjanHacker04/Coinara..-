export const ADMOB_CONFIG = {
  appId: (import.meta as any).env.VITE_ADMOB_APP_ID || '',
  bannerUnitId: (import.meta as any).env.VITE_ADMOB_BANNER_UNIT_ID || '',
  rewardedUnitId: (import.meta as any).env.VITE_ADMOB_REWARDED_UNIT_ID || '',
};
