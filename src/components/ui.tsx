import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import {
  Crown,
  Dices,
  House,
  Plus,
  ShoppingBag,
  UserRound
} from 'lucide-react';
import { avatarImage } from '../../shared/catalog';
import type { AdsConfig, LobbyAdConfig, Profile } from '../../shared/types';
import { useI18n } from '../i18n';
import { adsenseBannerActive, useAdsConfig } from '../lib/ads';

/* --------------------------------- Brand --------------------------------- */

export function BrandMark({ small = false, tagline = false }: { small?: boolean; tagline?: boolean }) {
  return (
    <div className={`brand ${small ? 'brand-small' : ''}`}>
      <img
        className="brand-emblem"
        src="/logo-mark.svg"
        alt=""
        width={small ? 28 : 34}
        height={small ? 28 : 34}
        aria-hidden="true"
      />
      <span className="brand-text">
        <span className="brand-name">
          Ludo <b>Lotus</b>
        </span>
        {tagline ? <span className="brand-tagline">Let luck bloom.</span> : null}
      </span>
    </div>
  );
}

export function ChipIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      className={`chip-icon ${className}`}
      style={{ width: size, height: size, fontSize: size }}
      aria-hidden="true"
    />
  );
}

export function Avatar({
  avatarId,
  size = 40,
  ring,
  className = '',
  alt = ''
}: {
  avatarId: string;
  size?: number;
  ring?: string;
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = avatarImage(avatarId || 'avatar_ace');

  useEffect(() => {
    setFailed(false);
  }, [avatarId]);

  return (
    <span
      className={`avatar ${ring ? `avatar-ring-${ring}` : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      {failed ? (
        <span className="avatar-fallback" aria-hidden="true">
          ♠
        </span>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

/* --------------------------------- Dice ---------------------------------- */

const PIP_MAP: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

const PIP_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function Dice({
  value,
  styleId = 'dice_ivory',
  size = 'md',
  popKey = 0,
  rolling = false,
  className = ''
}: {
  value: number | null;
  styleId?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  popKey?: number;
  rolling?: boolean;
  className?: string;
}) {
  const theme = styleId.replace(/^dice_/, '');
  const { t } = useI18n();
  const [rattleFace, setRattleFace] = useState(1);

  /* While the die rattles, flash through faces so it never reveals the result early.
     Each tick picks a different face than the one before, so the die visibly tumbles. */
  useEffect(() => {
    if (!rolling) return;
    const rollFace = () =>
      setRattleFace((previous) => {
        const next = 1 + Math.floor(Math.random() * 6);
        return next === previous ? (next % 6) + 1 : next;
      });
    rollFace();
    const id = window.setInterval(rollFace, 60);
    return () => window.clearInterval(id);
  }, [rolling]);

  const shown = rolling ? rattleFace : value;
  const pips = shown ? PIP_MAP[shown] ?? [] : [];
  const stateClass = rolling
    ? 'die-rolling'
    : shown === null
      ? 'die-idle'
      : popKey > 0
        ? 'die-pop'
        : '';
  return (
    <div
      // Keep the same element through a rattle so the shake does not restart
      // when the server sends the roll. Remount on the number for the pop.
      key={rolling ? 'rolling' : popKey}
      className={`die die-${theme} die-${size} ${stateClass} ${className}`}
      role="img"
      aria-label={
        rolling ? t('Dice rolling') : shown ? t('Dice showing {n}', { n: shown }) : t('Dice')
      }
    >
      {shown === null ? (
        <span className="die-question">?</span>
      ) : (
        <div className="die-pips">
          {PIP_CELLS.map((index) => (
            <span key={index} className="pip-cell">
              {pips.includes(index) ? <span className="pip" /> : null}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------- Ad banner ------------------------------- */

/** Real 320×50 AdSense display unit. Hides itself on no fill, blocked script or offline. */
function AdSenseBanner({ config, placement }: { config: AdsConfig; placement: 'lobby' | 'game' }) {
  const { t } = useI18n();
  const insRef = useRef<HTMLModElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'filled' | 'unfilled'>('loading');
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );

  useEffect(() => {
    const goOnline = () => {
      setStatus('loading');
      setOnline(true);
    };
    const goOffline = () => {
      setStatus('unfilled');
      setOnline(false);
    };
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (!online) {
      setStatus('unfilled');
      return;
    }
    const ins = insRef.current;
    if (!ins) return;
    setStatus('loading');
    const adsWindow = window as Window & { adsbygoogle?: unknown[] };
    try {
      const queue = adsWindow.adsbygoogle ?? (adsWindow.adsbygoogle = []);
      queue.push({});
    } catch {
      setStatus('unfilled');
      return;
    }
    const read = () => {
      const value = ins.getAttribute('data-ad-status');
      if (value === 'filled') setStatus('filled');
      else if (value === 'unfilled') setStatus('unfilled');
    };
    const observer = new MutationObserver(read);
    observer.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    read();
    const timer = window.setTimeout(() => {
      if (ins.getAttribute('data-ad-status') !== 'filled') setStatus('unfilled');
    }, 8000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [online, config.adsenseClientId, config.bannerSlotId]);

  if (!online || status === 'unfilled') return null;

  return (
    <aside className={`lobby-ad lobby-ad-${placement} lobby-ad-network`} aria-label={t('Advertisement')}>
      <span className="lobby-ad-label">{t('Advertisement')}</span>
      <div className="lobby-ad-slot">
        <ins
          ref={insRef}
          className="adsbygoogle lobby-ad-ins"
          style={{ display: 'block', width: 320, height: 50 }}
          data-ad-client={config.adsenseClientId}
          data-ad-slot={config.bannerSlotId}
        />
      </div>
    </aside>
  );
}

/** Standard 320×50 mobile advert slot for the lobby and the game table. A direct
    sponsor image or a real AdSense unit fills it. Without either, the slot stays
    hidden so house promotions are never labelled as adverts. */
export function AdSlot({
  ad = null,
  placement = 'lobby'
}: {
  ad?: LobbyAdConfig | null;
  placement?: 'lobby' | 'game';
}) {
  const { t } = useI18n();
  const adsConfig = useAdsConfig();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [ad?.image]);

  const showSponsor = Boolean(ad && !imageFailed);
  if (showSponsor && ad) {
    return (
      <aside className={`lobby-ad lobby-ad-${placement}`} aria-label={t('Advertisement')}>
        <span className="lobby-ad-label">{t('Advertisement')}</span>
        <div className="lobby-ad-slot">
          <a className="lobby-ad-link" href={ad.url} target="_blank" rel="sponsored noopener noreferrer">
            <img
              src={ad.image}
              alt={ad.alt}
              width={320}
              height={50}
              decoding="async"
              onError={() => setImageFailed(true)}
            />
          </a>
        </div>
      </aside>
    );
  }
  if (adsenseBannerActive(adsConfig)) {
    return (
      <AdSenseBanner
        key={`${adsConfig.adsenseClientId}:${adsConfig.bannerSlotId}`}
        config={adsConfig}
        placement={placement}
      />
    );
  }
  return null;
}

/* --------------------------------- Modal --------------------------------- */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  children,
  onClose,
  className = '',
  dismissable = true,
  ariaLabel,
  ariaLabelledBy
}: {
  children: ReactNode;
  onClose?: () => void;
  className?: string;
  dismissable?: boolean;
  /** Accessible name when the dialog has no heading with an id. */
  ariaLabel?: string;
  /** Id of the dialog heading, when it exists. */
  ariaLabelledBy?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  // Move focus into the dialog when it opens, and return it to the trigger on close.
  // An input with autoFocus already holds focus inside the dialog, so keep it there.
  useEffect(() => {
    const card = cardRef.current;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (card && !card.contains(document.activeElement)) card.focus({ preventScroll: true });
    return () => {
      if (previous && !card?.contains(previous) && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!onClose) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && dismissable) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, dismissable]);

  // Keep Tab inside the dialog while it is open.
  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const card = cardRef.current;
    if (!card) return;
    const items = Array.from(card.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (item) => item.getAttribute('aria-hidden') !== 'true' && item.getClientRects().length > 0
    );
    if (items.length === 0) {
      event.preventDefault();
      card.focus();
      return;
    }
    const first = items[0]!;
    const last = items[items.length - 1]!;
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || active === card || !card.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !card.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && dismissable) onClose?.();
      }}
    >
      <div
        ref={cardRef}
        className={`modal-card ${className}`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        tabIndex={-1}
        onKeyDown={trapFocus}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

/* --------------------------------- Top bar ------------------------------- */

export function TopBar({
  profile,
  onChips,
  onProfile,
  showAvatar = true
}: {
  profile: Profile;
  /** Opens the Coin Shop. Only passed while payments are switched on. */
  onChips?: () => void;
  onProfile: () => void;
  showAvatar?: boolean;
}) {
  const { t } = useI18n();
  return (
    <header className="topbar">
      <BrandMark />
      <div className="topbar-right">
        {onChips ? (
          <button
            type="button"
            className="chip-pill"
            onClick={onChips}
            aria-label={t('{chips} chips. Open the Coin Shop.', {
              chips: profile.chips.toLocaleString('en-US')
            })}
          >
            <ChipIcon size={18} />
            <span className="chip-pill-num">{profile.chips.toLocaleString('en-US')}</span>
            <span className="chip-pill-plus" aria-hidden="true">
              <Plus size={13} strokeWidth={2.8} />
            </span>
          </button>
        ) : (
          <div
            className="chip-pill"
            aria-label={t('{chips} chips', { chips: profile.chips.toLocaleString('en-US') })}
          >
            <ChipIcon size={18} />
            <span className="chip-pill-num">{profile.chips.toLocaleString('en-US')}</span>
          </div>
        )}
        {showAvatar ? (
          <button
            type="button"
            className="avatar-btn"
            onClick={onProfile}
            aria-label={t('Open your profile')}
          >
            <Avatar avatarId={profile.equipped.avatar} size={36} />
          </button>
        ) : null}
      </div>
    </header>
  );
}

/* ------------------------------- Bottom nav ------------------------------ */

export type TabId = 'home' | 'store' | 'profile';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof House }[] = [
  { id: 'home', label: 'Lobby', icon: House },
  { id: 'store', label: 'Shop', icon: ShoppingBag },
  { id: 'profile', label: 'Profile', icon: UserRound }
];

export function BottomNav({
  active,
  onChange,
  badges
}: {
  active: TabId;
  onChange: (tab: TabId) => void;
  badges?: Partial<Record<TabId, number>>;
}) {
  const { t } = useI18n();
  return (
    <nav className="bottom-nav" aria-label={t('Main navigation')}>
      <div className="bottom-nav-inner">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === active;
          const badge = badges?.[item.id] ?? 0;
          const label = t(item.label);
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${isActive ? 'nav-btn-active' : ''}`}
              onClick={() => onChange(item.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={
                badge > 0 ? t('{label}, {count} waiting', { label, count: badge }) : undefined
              }
            >
              <span className="nav-icon">
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                {badge > 0 ? <span className="nav-badge">{badge > 9 ? '9+' : badge}</span> : null}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------------------------- Decorative extras -------------------------- */

export function BoardSwatch({
  swatch,
  boardId = '',
  size = 96
}: {
  swatch: string[];
  boardId?: string;
  size?: number | string;
}) {
  const bg = swatch[0] ?? '#0e4d3a';
  const panel = swatch[1] ?? '#e6b968';
  const frame = swatch[2] ?? panel;
  const theme = boardId.replace(/^board_/, '');
  const style = {
    width: size,
    height: size,
    '--sw-bg': bg,
    '--sw-panel': panel,
    '--sw-frame': frame
  } as CSSProperties;
  const cells = [
    'red', 'bg', 'p', 'bg', 'green',
    'bg', 'bg', 'p', 'bg', 'bg',
    'p', 'p', 'e', 'p', 'p',
    'bg', 'bg', 'p', 'bg', 'bg',
    'blue', 'bg', 'p', 'bg', 'yellow'
  ];
  return (
    <span className={`board-swatch ${theme ? `theme-${theme}` : ''}`} style={style} aria-hidden="true">
      {cells.map((cell, index) => (
        <span key={index} className={`sw-cell sw-${cell}`} />
      ))}
    </span>
  );
}

export function LevelPill({ level }: { level: number }) {
  const { t } = useI18n();
  return (
    <span className="level-pill">
      <Crown size={11} strokeWidth={2.4} />
      {t('LV {level}', { level })}
    </span>
  );
}

export function DicesGlyph() {
  return <Dices size={16} />;
}
