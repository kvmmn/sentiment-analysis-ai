import { useEffect, useRef } from 'react';
import { STAGE_CONFIG } from '@/lib/stage';

// Stage-aware URLs for the active coding stage (/code or /code-80).
export const COMPARE_URL = `${STAGE_CONFIG.basePath}/compare`;
export const CODES_URL = `${STAGE_CONFIG.basePath}/codes`;
export const REVIEW_URL = `${STAGE_CONFIG.basePath}/review`;

const HUB = { key: 'hub', href: '/hub', label: 'هاب وضعیت' };

const STAGES: { step: number; key: string; num: string; label: string; shortLabel: string; count?: string; href: string; experimental?: boolean }[] = [
  { step: 1, key: 'swipe', num: '۱', label: 'غربالگری', shortLabel: 'غربال', count: '۱٬۸۵۸', href: '/swipe' },
  { step: 2, key: 'kept', num: '۲', label: 'منتخب‌ها', shortLabel: 'منتخب', count: '۳۹۵', href: '/kept' },
  { step: 3, key: 'code', num: '۳', label: 'کدگذاری ۵۰', shortLabel: 'کد ۵۰', href: '/code/' },
  { step: 4, key: 'code80', num: '۴', label: 'کدگذاری ۸۰', shortLabel: 'کد ۸۰', href: '/code-80/' },
  { step: 5, key: 'book', num: '۵', label: 'دفترچهٔ کد', shortLabel: 'دفترچه', href: '/code-80/codebook' },
  { step: 6, key: 'space', num: '۶', label: 'فضای کدها', shortLabel: 'فضا', href: '/code-80/space', experimental: true },
];

/** Brand mark: two opposing corner brackets (same geometry as assets/sentiment-ai-logo.png). */
export function HubHomeIcon({ size = 20 }: { size?: number }) {
  return (
    <svg className="hub-home-mark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M3.5 3.5H13a1.25 1.25 0 0 1 0 2.5H6V13a1.25 1.25 0 0 1-2.5 0V3.5z" />
      <path fill="currentColor" d="M20.5 20.5H11a1.25 1.25 0 0 1 0-2.5H18V11a1.25 1.25 0 0 1 2.5 0v9.5z" />
    </svg>
  );
}

export function CompareIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="5" height="16" rx="1" /><rect x="9.5" y="4" width="5" height="16" rx="1" /><rect x="16" y="4" width="5" height="16" rx="1" />
    </svg>
  );
}

/** The review desk tab: the sign of the consensus coder «مثلث», in the app accent. Same shape as web/shared/app-shell. */
export function TriangleIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false" style={{ display: 'block' }}>
      <path d="M8 2.6 14 13H2z" fill="#0f766e" stroke="#0f766e" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function CompareLink({ post, label = 'مقایسهٔ کدگذارها', compact = false, className = '' }: { post?: string | null; label?: string; compact?: boolean; className?: string }) {
  const href = post ? `${COMPARE_URL}#${encodeURIComponent(post)}` : COMPARE_URL;
  return (
    <a href={href} className={`compare-link ${className}`} title="همهٔ کدگذارها کنار هم، پست به پست" aria-label={label}>
      <CompareIcon /><span className={compact ? 'max-sm:hidden' : ''}>{label}</span>
    </a>
  );
}

/** Scroll the tab strip only. Scrolling the anchor itself follows its href on some mobile browsers. */
function revealStageTab(tab: HTMLElement | null) {
  const nav = tab?.closest('.stage-nav');
  if (!nav || !tab) return;
  const navRect = nav.getBoundingClientRect();
  const tabRect = tab.getBoundingClientRect();
  if (!navRect.width || !tabRect.width) return;
  let delta = 0;
  if (tabRect.left < navRect.left) delta = tabRect.left - navRect.left - 8;
  else if (tabRect.right > navRect.right) delta = tabRect.right - navRect.right + 8;
  if (delta) nav.scrollBy({ left: delta, top: 0 });
}

/** Numbered stage stepper — same links/labels as web/shared/app-shell (hub is the home icon, not a tab). */
export function AppNav({ className = '' }: { className?: string }) {
  const activeRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    revealStageTab(activeRef.current);
  }, []);

  return (
    <nav aria-label="مراحل پروژه" className={`stage-nav ${className}`}>
      {STAGES.map((st, i) => {
        const on = st.step === STAGE_CONFIG.step;
        return (
          <span key={st.key} className="contents">
            {i > 0 ? ' ' : null}
            <a
              ref={on ? activeRef : undefined}
              href={st.href}
              data-nav={st.key}
              title={st.experimental ? `${st.label} (آزمایشی)` : st.label}
              aria-current={on ? 'page' : undefined}
              className={`stage-tab ${st.experimental ? 'stage-tab-exp' : ''} ${on ? 'stage-tab-on on' : ''}`}
            >
              <span className="stage-num">{st.num}</span>{' '}
              <span className="stage-label">
                <span className="stage-label-full">{st.label}</span>
                <span className="stage-label-short">{st.shortLabel}</span>
              </span>
              {st.count && <>{' '}<span className="stage-cnt">{st.count}</span></>}
            </a>
          </span>
        );
      })}
    </nav>
  );
}

export function StageSubNav({ active, coderId, post, className = '' }: { active: 'studio' | 'compare' | 'codes' | 'review'; coderId?: number | null; post?: string | null; className?: string }) {
  const base = STAGE_CONFIG.basePath;
  const studioHref = coderId ? `${base}/#coder-${coderId}${post ? `/${encodeURIComponent(post)}` : ''}` : `${base}/`;
  const compareHref = post ? `${COMPARE_URL}#${encodeURIComponent(post)}` : COMPARE_URL;
  const codesHref = coderId ? `${CODES_URL}#c=${coderId}` : CODES_URL;
  return (
    <nav aria-label="نماهای این مرحله" className={`sub-nav ${className}`}>
      <a href={studioHref} aria-current={active === 'studio' ? 'page' : undefined} className={`sub-tab ${active === 'studio' ? 'sub-tab-on' : ''}`}>استودیو</a>{' '}
      <a href={compareHref} aria-current={active === 'compare' ? 'page' : undefined} className={`sub-tab ${active === 'compare' ? 'sub-tab-on' : ''}`}>مقایسه</a>{' '}
      <a href={codesHref} aria-current={active === 'codes' ? 'page' : undefined} className={`sub-tab ${active === 'codes' ? 'sub-tab-on' : ''}`}>نقشهٔ کدها</a>
      {STAGE_CONFIG.basePath === '/code-80' && <>{' '}<a href={post ? `${REVIEW_URL}#${encodeURIComponent(post)}` : REVIEW_URL} className="sub-tab" title="جمع‌بندی" aria-label="جمع‌بندی"><TriangleIcon /></a></>}
    </nav>
  );
}

/** Shared sticky header: hub-home icon + stage stepper + logout. Coding tools sit in ToolsSubnav below. */
export function GlobalHeader({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  return (
    <header className="global-header" id="appNav" data-saintiment-shell>
      <a href={HUB.href} className="hub-home" data-nav={HUB.key} title={HUB.label} aria-label={HUB.label}>
        <HubHomeIcon />
      </a>
      <span className="nav-div" aria-hidden="true" />
      <AppNav />
      {onLogout && (
        <div className="shell-actions">
          <button type="button" className="shell-logout" onClick={onLogout}>خروج</button>
        </div>
      )}
    </header>
  );
}

/** Secondary coding tools bar under the shared header (not a second brand/stepper). */
export function ToolsSubnav({
  active,
  coderId,
  post,
}: {
  active: 'studio' | 'compare' | 'codes';
  coderId?: number | null;
  post?: string | null;
}) {
  return (
    <nav className="tools-subnav" data-saintiment-tools aria-label="نماهای این مرحله">
      <StageSubNav active={active} coderId={coderId} post={post} />
    </nav>
  );
}

export function MapIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="12" cy="18" r="2.5" /><path d="M8 7.5l3 8M16 7.5l-3 8M8.5 6h7" />
    </svg>
  );
}

/** The coder's code map: all their codes on one page, apart from the post texts. */
export function CodesLink({ coderId, label = 'نقشهٔ کدها', compact = false, className = '' }: { coderId?: number | null; label?: string; compact?: boolean; className?: string }) {
  const href = coderId ? `${CODES_URL}#c=${coderId}` : CODES_URL;
  return (
    <a href={href} className={`compare-link ${className}`} title="همهٔ کدهای این کدگذار با متن کامل، جدا از پست‌ها" aria-label={label}>
      <MapIcon /><span className={compact ? 'max-sm:hidden' : ''}>{label}</span>
    </a>
  );
}
