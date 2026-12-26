import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Crown, Gem, Gift, Sparkles, Tv } from 'lucide-react';
import { AD_DAILY_LIMIT, formatChips } from '../../shared/catalog';
import type { AdSlotInfo, AdStartResponse, AdStatusView, Profile } from '../../shared/types';
import { api } from '../lib/api';
import { playSound } from '../lib/sound';
import type { ToastTone } from '../types';
import { ChipIcon, Modal } from './ui';

const AD_CREATIVES = [
  {
    brand: 'Table Spotlight',
    title: 'The big table is calling',
    text: 'New tables and late-night games every night.',
    accent: '#e9bd6d',
    icon: Crown
  },
  {
    brand: 'Vault & Co.',
    title: 'Shine brighter',
    text: 'The Diamond collection drops this weekend.',
    accent: '#8fe2ff',
    icon: Gem
  },
  {
    brand: 'Royal Rewards',
    title: 'Double XP weekend',
    text: 'Climb the table ladder faster.',
    accent: '#ffb5c8',
    icon: Sparkles
  },
  {
    brand: 'Late Night Bites',
    title: 'Open all night',
    text: 'Hot food at your table, 24 hours a day.',
    accent: '#9ce8c3',
    icon: Gift
  }
];

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

/**
 * Full-screen advert break. Plays each advert for its set time, then calls
 * onComplete once after the last advert ends. The parent closes it.
 */
export function AdBreakPlayer({
  sessionId,
  ads,
  rewardNote,
  loadingText,
  onComplete
}: {
  sessionId: string;
  ads: AdSlotInfo[];
  rewardNote: ReactNode;
  loadingText: string;
  onComplete: (sessionId: string) => Promise<void> | void;
}) {
  const firstMs = Math.max(0, (ads[0]?.seconds ?? 0) * 1000);
  const [adIndex, setAdIndex] = useState(0);
  const [adRemainingMs, setAdRemainingMs] = useState(firstMs);
  const adDeadlineRef = useRef(Date.now() + firstMs);
  const completingRef = useRef(false);

  /* Count down each ad. The completion call goes out only after the last ad ends. */
  useEffect(() => {
    const tick = () => {
      const remaining = adDeadlineRef.current - Date.now();
      if (remaining > 0) {
        setAdRemainingMs(remaining);
        return;
      }
      if (adIndex + 1 < ads.length) {
        const nextIndex = adIndex + 1;
        const nextMs = ads[nextIndex].seconds * 1000;
        adDeadlineRef.current = Date.now() + nextMs;
        setAdIndex(nextIndex);
        setAdRemainingMs(nextMs);
        return;
      }
      setAdRemainingMs(0);
      if (!completingRef.current) {
        completingRef.current = true;
        void onComplete(sessionId);
      }
    };
    const id = window.setInterval(tick, 200);
    tick();
    return () => window.clearInterval(id);
  }, [adIndex, ads, onComplete, sessionId]);

  const adCreative = AD_CREATIVES[adIndex % AD_CREATIVES.length];
  const AdIcon = adCreative.icon;
  const adLast = adIndex === ads.length - 1;
  const adSecondsLeft = Math.max(1, Math.ceil(adRemainingMs / 1000));
  const adTotalMs = Math.max(1, ads[adIndex].seconds * 1000);
  const adPct = Math.min(100, Math.max(0, (1 - adRemainingMs / adTotalMs) * 100));

  return (
    <Modal dismissable={false} className="ad-modal">
      {adRemainingMs <= 0 && adLast ? (
        <div className="ad-loading" role="status">
          <span className="boot-dice">
            <Tv size={24} />
          </span>
          <h2>Both ads watched.</h2>
          <p>{loadingText}</p>
        </div>
      ) : (
        <div
          className="ad-player"
          style={{ '--ad-accent': adCreative.accent } as CSSProperties}
          role="region"
          aria-label={`Advert ${adIndex + 1} of ${ads.length}`}
        >
          <div className="ad-player-top">
            <span className="ad-player-tag">SPONSORED</span>
            <span className="ad-player-step">
              AD {adIndex + 1} OF {ads.length}
            </span>
          </div>
          <div className="ad-player-creative" key={adIndex}>
            <span className="ad-player-icon" aria-hidden="true">
              <AdIcon size={42} strokeWidth={1.9} />
            </span>
            <span className="ad-player-brand">{adCreative.brand}</span>
            <strong>{adCreative.title}</strong>
            <p>{adCreative.text}</p>
          </div>
          <div
            className="ad-player-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(adPct)}
            aria-label="Advert progress"
          >
            <span style={{ width: `${adPct}%` }} />
          </div>
          <div className="ad-player-foot">
            <span className="ad-player-count">{adSecondsLeft}s left</span>
            <span className="ad-player-reward">{rewardNote}</span>
          </div>
          <p className="fine-print center-fineprint">
            Keep this screen open until both ads finish. The reward is paid at the end.
          </p>
        </div>
      )}
    </Modal>
  );
}

/** Watch-ads-for-chips card and ad player. Used on the lobby and in the Coin Shop. */
export function AdRewardCard({
  profile,
  onProfileChange,
  onToast,
  className = ''
}: {
  profile: Profile;
  onProfileChange: (profile: Profile) => void;
  onToast: (text: string, tone?: ToastTone) => void;
  className?: string;
}) {
  const headingId = useId();
  const [adStatus, setAdStatus] = useState<AdStatusView | null>(null);
  const [adSession, setAdSession] = useState<{
    sessionId: string;
    ads: AdSlotInfo[];
    reward: number;
  } | null>(null);
  const [adBusy, setAdBusy] = useState(false);
  const [adResult, setAdResult] = useState<{
    reward: number;
    balance: number;
    remainingToday: number;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<AdStatusView>('/api/ads/status')
      .then((res) => {
        if (!cancelled) setAdStatus(res);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const finishAds = useCallback(
    async (sessionId: string) => {
      try {
        const res = await api<{
          profile: Profile;
          reward: number;
          remainingToday: number;
          limit: number;
        }>('/api/ads/complete', { method: 'POST', body: { sessionId, purpose: 'chips' } });
        setAdSession(null);
        setAdResult({
          reward: res.reward,
          balance: res.profile.chips,
          remainingToday: res.remainingToday
        });
        setAdStatus({ reward: res.reward, remainingToday: res.remainingToday, limit: res.limit });
        onProfileChange(res.profile);
        playSound('prize');
      } catch (error) {
        setAdSession(null);
        onToast(errorText(error), 'error');
      }
    },
    [onProfileChange, onToast]
  );

  const startAds = async () => {
    if (adBusy || adSession) return;
    setAdBusy(true);
    try {
      const res = await api<AdStartResponse>('/api/ads/start', { method: 'POST', body: { purpose: 'chips' } });
      const first = res.ads[0];
      if (!first) throw new Error('No adverts are ready. Please try again.');
      setAdResult(null);
      setAdSession({ sessionId: res.sessionId, ads: res.ads, reward: res.reward });
      setAdStatus({ reward: res.reward, remainingToday: res.remainingToday, limit: res.limit });
    } catch (error) {
      onToast(errorText(error), 'error');
    } finally {
      setAdBusy(false);
    }
  };

  const adLimitReached = adStatus !== null && adStatus.remainingToday <= 0;
  const adButtonLabel = adBusy
    ? 'Starting ad'
    : adLimitReached
      ? 'Free Chips: daily ad rewards used'
      : `Free Chips: watch ads for ${formatChips(adStatus?.reward ?? 200)} chips`;

  return (
    <>
      <section className={`ad-reward-card ${className}`} aria-labelledby={headingId}>
        <span className="ad-reward-icon" aria-hidden="true">
          <ChipIcon size={20} />
        </span>
        <h3 id={headingId} className="ad-reward-title">
          Free Chips
        </h3>
        <button
          type="button"
          className="ad-reward-btn"
          aria-label={adButtonLabel}
          disabled={adBusy || Boolean(adSession) || adLimitReached}
          onClick={() => void startAds()}
        >
          <Tv size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </section>

      {adSession ? (
        <AdBreakPlayer
          sessionId={adSession.sessionId}
          ads={adSession.ads}
          rewardNote={
            <>
              <ChipIcon size={14} /> +{formatChips(adSession.reward)} chips after both ads
            </>
          }
          loadingText={`Adding your ${formatChips(adSession.reward)} chips…`}
          onComplete={finishAds}
        />
      ) : null}

      {adResult ? (
        <Modal onClose={() => setAdResult(null)} className="ad-modal">
          <div className="checkout-success ad-success">
            <div className="success-confetti" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, index) => (
                <span key={index} style={{ '--i': index } as CSSProperties} />
              ))}
            </div>
            <span className="success-check">
              <Check size={28} strokeWidth={3} />
            </span>
            <span className="modal-kicker">ADS COMPLETE</span>
            <h2>+{formatChips(adResult.reward)} chips</h2>
            <p className="checkout-success-copy">
              Your balance is now <strong>{formatChips(adResult.balance)} chips</strong>.
            </p>
            <p className="fine-print center-fineprint">
              {adResult.remainingToday} of {AD_DAILY_LIMIT} ad rewards left today.
            </p>
            <button
              type="button"
              className="btn btn-gold btn-block btn-lg"
              onClick={() => setAdResult(null)}
            >
              Great
            </button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
