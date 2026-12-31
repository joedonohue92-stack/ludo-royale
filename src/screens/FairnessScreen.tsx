import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  RefreshCw,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { getTier } from '../../shared/catalog';
import {
  FAIR_ALGORITHM,
  FAIR_REJECTION_LIMIT,
  verifyFairGame,
  type FairVerifyResult
} from '../../shared/fair';
import type { FairGameRecord } from '../../shared/types';
import { api } from '../lib/api';
import { localeFor, useI18n } from '../i18n';

interface FairnessScreenProps {
  onBack: () => void;
}

function formatDate(ts: number, locale: string): string {
  return new Date(ts).toLocaleString(locale, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });
}

function FairGameCard({ game, latest }: { game: FairGameRecord; latest: boolean }) {
  const { t, lang } = useI18n();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<FairVerifyResult | null>(null);
  const [verifyError, setVerifyError] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const tier = getTier(game.tierId);

  useEffect(
    () => () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const runVerify = async () => {
    if (checking) return;
    setChecking(true);
    setVerifyError('');
    setResult(null);
    try {
      const outcome = await verifyFairGame(game);
      setResult(outcome);
    } catch (error) {
      setVerifyError(error instanceof Error ? t(error.message) : t('Could not verify this proof.'));
    } finally {
      setChecking(false);
    }
  };

  const copyProof = async () => {
    const proof = JSON.stringify(
      {
        algorithm: game.algorithm,
        gameId: game.id,
        serverSeedHash: game.serverSeedHash,
        serverSeed: game.serverSeed,
        clientSeed: game.clientSeed,
        rolls: game.rolls
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(proof);
      setCopied(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        copyTimerRef.current = null;
        setCopied(false);
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className={`fair-game-card ${latest ? 'fair-game-latest' : ''}`}>
      <div className="fair-game-head">
        <div>
          <span className="fair-date">
            {formatDate(game.finishedAt, localeFor(lang))}
            {latest ? ` · ${t('Latest')}` : ''}
          </span>
          <strong>
            {tier ? t(tier.name) : t('Ludo table')}
            {game.won ? ` · ${t('You won')}` : ''}
          </strong>
          <small>
            {t('{players} players · {rolls} rolls · {seeds}', {
              players: game.playerCount,
              rolls: game.rolls.length,
              seeds:
                game.playerSeeds > 0
                  ? t(
                      game.playerSeeds === 1
                        ? '{count} player seed mixed'
                        : '{count} player seeds mixed',
                      { count: game.playerSeeds }
                    )
                  : t('server fallback client seed')
            })}
          </small>
        </div>
        <span
          className={`fair-status ${
            result ? (result.ok ? 'fair-status-ok' : 'fair-status-bad') : ''
          }`}
        >
          {result ? (
            result.ok ? (
              <>
                <Check size={12} strokeWidth={3} /> {t('Verified')}
              </>
            ) : (
              <>
                <ShieldAlert size={12} /> {t('Failed')}
              </>
            )
          ) : (
            t('Proof ready')
          )}
        </span>
      </div>

      <dl className="fair-proof-list">
        <div>
          <dt>{t('Game ID')}</dt>
          <dd>
            <code>{game.id}</code>
          </dd>
        </div>
        <div>
          <dt>{t('Seed fingerprint (SHA-256, shown before roll 1)')}</dt>
          <dd>
            <code>{game.serverSeedHash}</code>
          </dd>
        </div>
        <div>
          <dt>{t('Server seed (revealed after the game)')}</dt>
          <dd>
            <code>{game.serverSeed}</code>
          </dd>
        </div>
        <div>
          <dt>{t('Client seed (locked before roll 1)')}</dt>
          <dd>
            <code>{game.clientSeed}</code>
          </dd>
        </div>
      </dl>

      <details className="fair-rolls-details">
        <summary>{t('Show all {count} rolled numbers', { count: game.rolls.length })}</summary>
        <div className="fair-rolls">
          {game.rolls.map((roll, index) => (
            <span
              key={`${index}-${roll}`}
              className={`fair-roll ${roll === 6 ? 'fair-roll-six' : ''}`}
              title={t('Roll {number}', { number: index + 1 })}
            >
              {roll}
            </span>
          ))}
        </div>
      </details>

      {result ? (
        result.ok ? (
          <p className="fair-result fair-result-ok" role="status">
            <Check size={15} strokeWidth={2.8} />{' '}
            {t(
              'Verified: the fingerprint matches the revealed seed, and all {count} rolls match the formula.',
              { count: result.checked }
            )}
          </p>
        ) : (
          <p className="fair-result fair-result-bad" role="alert">
            {t('This record did not match.')}{' '}
            {!result.hashOk ? `${t('The fingerprint does not match the revealed server seed.')} ` : ''}
            {result.mismatches.length
              ? t('Rolls {list} differed.', {
                  list: `${result.mismatches.slice(0, 6).join(', ')}${
                    result.mismatches.length > 6 ? '…' : ''
                  }`
                })
              : ''}
          </p>
        )
      ) : null}
      {verifyError ? (
        <p className="form-error" role="alert">
          {verifyError}
        </p>
      ) : null}

      <div className="fair-card-actions">
        <button type="button" className="btn btn-gold" onClick={() => void runVerify()} disabled={checking}>
          <ShieldCheck size={16} />{' '}
          {checking ? t('Checking…') : result ? t('Verify again') : t('Verify all rolls')}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => void copyProof()}>
          <Copy size={15} /> {copied ? t('Proof copied') : t('Copy proof')}
        </button>
      </div>
    </article>
  );
}

export function FairnessScreen({ onBack }: FairnessScreenProps) {
  const { t, lang } = useI18n();
  const [games, setGames] = useState<FairGameRecord[] | null>(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setGames(null);
    setError('');
    api<{ algorithm: string; games: FairGameRecord[] }>('/api/fairness')
      .then((res) => {
        if (!cancelled) setGames(res.games ?? []);
      })
      .catch((loadError) => {
        if (!cancelled)
          setError(loadError instanceof Error ? t(loadError.message) : t('Could not load your proofs.'));
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div className="screen fair-screen">
      <header className="subpage-topbar">
        <button type="button" className="icon-btn" onClick={onBack} aria-label={t('Back to profile')}>
          <ArrowLeft size={20} />
        </button>
        <div className="subpage-title">
          <span className="kicker">{t('PROVABLY FAIR')}</span>
          <strong>{t('Dice fairness')}</strong>
        </div>
        <span className="fair-top-icon" aria-hidden="true">
          <ShieldCheck size={20} />
        </span>
      </header>

      <div className="screen-body fairness-body">
        <section className="fair-intro-card">
          <div className="fair-intro-art" aria-hidden="true">
            <ShieldCheck size={28} />
          </div>
          <span className="kicker">{t('HOW A ROLL IS MADE')}</span>
          <h1>{t('Open proof for every roll.')}</h1>
          <p>
            {t(
              'Before roll 1, the server locks a secret seed and shows you its SHA-256 fingerprint. Player devices also add random seeds. When the game ends, the server reveals its secret seed.'
            )}
          </p>
          <p>
            {t(
              'You can then recompute every roll from those seeds and compare it with what you saw. Board positions, players, turns and chip amounts are never used in the roll.'
            )}
          </p>
          <p className="fair-honest-note">
            {t(
              'This page lets you check the maths for yourself. It is not a third-party gaming licence or audit certificate.'
            )}
          </p>
        </section>

        <section className="fair-formula-card">
          <span className="kicker">{t('THE FORMULA · {algorithm}', { algorithm: FAIR_ALGORITHM.toUpperCase() })}</span>
          <h2>HMAC-SHA256</h2>
          <ol>
            <li>
              {t('Key = the revealed server seed. Text =')}{' '}
              <code>gameId:rollNumber:clientSeed:attempt</code>
              {t(', starting with attempt 0.')}
            </li>
            <li>
              {t('Read the first 4 bytes of the result as a big-endian number from 0 to 4,294,967,295.')}
            </li>
            <li>
              {t('If the number is under {limit}, the die is', {
                limit: FAIR_REJECTION_LIMIT.toLocaleString(localeFor(lang))
              })}{' '}
              <code>(number mod 6) + 1</code>. {t('Otherwise add 1 to')} <code>attempt</code>{' '}
              {t('and try again.')}
            </li>
          </ol>
          <p>
            {t(
              'The fingerprint check uses SHA-256. It proves that the revealed server seed is the same seed that was committed before the first roll.'
            )}
          </p>
        </section>

        <section className="fair-history" aria-labelledby="fair-history-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">{t('REVEALED GAMES')}</span>
              <h2 id="fair-history-heading">{t('Your last games')}</h2>
            </div>
            <span className="section-note">{t('Last 12')}</span>
          </div>

          {error ? (
            <div className="fair-empty-card">
              <ShieldAlert size={24} />
              <strong>{t('Could not load your proofs.')}</strong>
              <p>{error}</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setReloadKey((value) => value + 1)}
              >
                <RefreshCw size={14} /> {t('Try again')}
              </button>
            </div>
          ) : games === null ? (
            <div className="fair-empty-card">
              <span className="spin fair-loader" aria-hidden="true" />
              <strong>{t('Loading your proofs…')}</strong>
            </div>
          ) : games.length === 0 ? (
            <div className="fair-empty-card">
              <ShieldCheck size={26} />
              <strong>{t('No finished games yet.')}</strong>
              <p>
                {t(
                  'Finish a game, then come back here. Its server seed will be revealed, and you can verify every roll.'
                )}
              </p>
            </div>
          ) : (
            <div className="fair-game-list">
              {games.map((game, index) => (
                <FairGameCard key={game.id} game={game} latest={index === 0} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
