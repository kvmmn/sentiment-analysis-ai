export interface StageConfig {
  id: 'code50' | 'code80';
  step: 3 | 4;
  basePath: '/code' | '/code-80';
  apiBase: '/api/coding' | '/api/coding-80';
  shortTitle: string;
  title: string;
  subtitle: string;
  sampleSize: 50 | 80;
  exportPrefix: string;
  canSyncFrom50: boolean;
}

export function detectStage80(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.location.pathname.startsWith('/code-80')) return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('stage') === '80';
}

export const IS_STAGE_80 = detectStage80();

// Coder 4, "مثلث" (Triangle), is the team's joint consensus coding in Stage 4. It has no Stage-3 codebook.
export const TRIANGLE_CODER_ID = 4;
export const canSyncFrom50For = (coderId: number) => STAGE_CONFIG.canSyncFrom50 && coderId !== TRIANGLE_CODER_ID;

export const STAGE_CONFIG: StageConfig = IS_STAGE_80
  ? {
      id: 'code80',
      step: 4,
      basePath: '/code-80',
      apiBase: '/api/coding-80',
      shortTitle: 'کدگذاری ۸۰',
      title: 'کدگذاری اصلی · ۸۰ پست',
      subtitle: 'کدگذاری مشترک هر سه نفر روی ۸۰ پست یکسان و تازه (C01–C80) با کدنامهٔ منتقل‌شدهٔ هر کدگذار از مرحلهٔ ۵۰.',
      sampleSize: 80,
      exportPrefix: 'saintiment_coding_80',
      canSyncFrom50: true,
    }
  : {
      id: 'code50',
      step: 3,
      basePath: '/code',
      apiBase: '/api/coding',
      shortTitle: 'کدگذاری ۵۰',
      title: 'کدگذاری اولیه · ۵۰ پست',
      subtitle: 'مرحلهٔ کالیبراسیون و کدگذاری باز روی نمونهٔ ۵۰ پستی (S01–S50). داده‌های این مرحله مستقل و آرشیوی می‌مانند.',
      sampleSize: 50,
      exportPrefix: 'saintiment_coding_50',
      canSyncFrom50: false,
    };
