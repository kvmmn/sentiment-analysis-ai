import { useEffect, useRef } from 'react';
import { STAGE_CONFIG } from '@/lib/stage';

// Stage-aware URLs for the active coding stage (/code or /code-80).
export const COMPARE_URL = `${STAGE_CONFIG.basePath}/compare`;
export const CODES_URL = `${STAGE_CONFIG.basePath}/codes`;

const STAGES: { step: number; key: string; num: string; label: string; count?: string; href: string }[] = [
  { step: 1, key: 'swipe', num: '۱', label: 'غربالگری', count: '۱٬۸۵۸', href: '/' },
  { step: 2, key: 'kept', num: '۲', label: 'منتخب‌ها', count: '۳۹۵', href: '/kept' },
  { step: 3, key: 'code', num: '۳', label: 'کدگذاری ۵۰', href: '/code/' },
  { step: 4, key: 'code80', num: '۴', label: 'کدگذاری ۸۰', href: '/code-80/' },
];

export function CompareIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="5" height="16" rx="1" /><rect x="9.5" y="4" width="5" height="16" rx="1" /><rect x="16" y="4" width="5" height="16" rx="1" />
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

/** Numbered stage stepper — same links/labels as web/shared/app-shell. */
export function AppNav({ className = '' }: { className?: string }) {
  const activeRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }, []);

  return (
    <nav aria-label="مراحل پروژه" className={`stage-nav ${className}`}>
      <a href="/hub" data-nav="hub" className="stage-tab">وضعیت</a>
      {STAGES.map(st => {
        const on = st.step === STAGE_CONFIG.step;
        return (
          <span key={st.key} className="contents">
            {' '}
            <a
              ref={on ? activeRef : undefined}
              href={st.href}
              data-nav={st.key}
              aria-current={on ? 'page' : undefined}
              className={`stage-tab ${on ? 'stage-tab-on on' : ''}`}
            >
              <span className="stage-num">{st.num}</span>{' '}
              <span>{st.label}</span>
              {st.count && <>{' '}<span className="stage-cnt">{st.count}</span></>}
            </a>
          </span>
        );
      })}
    </nav>
  );
}

export function StageSubNav({ active, coderId, post, className = '' }: { active: 'studio' | 'compare' | 'codes'; coderId?: number | null; post?: string | null; className?: string }) {
  const base = STAGE_CONFIG.basePath;
  const studioHref = coderId ? `${base}/#coder-${coderId}${post ? `/${encodeURIComponent(post)}` : ''}` : `${base}/`;
  const compareHref = post ? `${COMPARE_URL}#${encodeURIComponent(post)}` : COMPARE_URL;
  const codesHref = coderId ? `${CODES_URL}#c=${coderId}` : CODES_URL;
  return (
    <nav aria-label="نماهای این مرحله" className={`sub-nav ${className}`}>
      <a href={studioHref} aria-current={active === 'studio' ? 'page' : undefined} className={`sub-tab ${active === 'studio' ? 'sub-tab-on' : ''}`}>استودیو</a>{' '}
      <a href={compareHref} aria-current={active === 'compare' ? 'page' : undefined} className={`sub-tab ${active === 'compare' ? 'sub-tab-on' : ''}`}>مقایسه</a>{' '}
      <a href={codesHref} aria-current={active === 'codes' ? 'page' : undefined} className={`sub-tab ${active === 'codes' ? 'sub-tab-on' : ''}`}>نقشهٔ کدها</a>
    </nav>
  );
}

/** Shared sticky header: brand + stage stepper + logout. Coding tools sit in ToolsSubnav below. */
export function GlobalHeader({
  demoMode,
  onLogout,
}: {
  activeView?: 'studio' | 'compare' | 'codes';
  coderId?: number | null;
  post?: string | null;
  demoMode?: boolean;
  onLogout?: () => void;
}) {
  return (
    <header className="global-header" id="appNav" data-saintiment-shell>
      <a href="/hub" className="brand-link ltr">
        <i className="brand-dot" aria-hidden="true" />Saintiment
      </a>
      <span className="nav-div" aria-hidden="true" />
      <AppNav />
      {demoMode && <span className="demo-badge">حالت نمایشی</span>}
      {!demoMode && onLogout && (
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
