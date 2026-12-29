import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bell,
  BellRing,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Flame,
  Gamepad2,
  Globe,
  Info,
  LogIn,
  LogOut,
  Mail,
  MailCheck,
  Pencil,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  UserMinus,
  UserPlus,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import {
  MAX_PLAYER_LEVEL,
  MAX_TIMEOUTS,
  STORE_ITEMS,
  formatChips,
  getItem,
  levelUpChips,
  xpProgress
} from '../../shared/catalog';
import type { Profile, StoreItem } from '../../shared/types';
import { validateDisplayName } from '../../shared/safety';
import { api, clearSavedToken } from '../lib/api';
import { PAYMENTS_ENABLED } from '../lib/features';
import { disablePush, enablePush, getPushState, sendTestPush, syncPush, type PushUiState } from '../lib/push';
import { localeFor, useI18n } from '../i18n';
import { LanguagePicker } from '../components/LanguagePicker';
import type { StoreTab, ToastTone } from '../types';
import { Avatar, BoardSwatch, ChipIcon, Dice, Modal, TopBar } from '../components/ui';

interface ProfileScreenProps {
  profile: Profile;
  soundOn: boolean;
  supportEmail: string;
  googleAuth: boolean;
  microsoftAuth: boolean;
  passwordResetEnabled: boolean;
  emailEnabled: boolean;
  onToggleSound: () => void;
  onProfileChange: (profile: Profile) => void;
  onAccountSession: (profile: Profile, token: string, notice?: string) => void;
  onRemoveFriend: (playerId: string) => Promise<{ ok: boolean; error?: string }>;
  onRespondFriendRequest: (playerId: string, action: 'accept' | 'decline') => Promise<{ ok: boolean; error?: string }>;
  onCancelFriendRequest: (playerId: string) => Promise<{ ok: boolean; error?: string }>;
  onUnblockPlayer: (playerId: string) => Promise<{ ok: boolean; error?: string }>;
  onRestoreAccount: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onToast: (text: string, tone?: ToastTone) => void;
  onOpenStore: (tab: StoreTab) => void;
  onOpenFairness: () => void;
}

const RULES = [
  'Each player starts with four tokens in their yard.',
  'Roll a 6 to move a token onto your coloured start square.',
  'Move clockwise by the number on the dice. Tokens can share a square; there are no blockades.',
  'Land on an opponent on a normal square to send them back to their yard.',
  'Start squares and star squares are safe. No token can be captured there.',
  'A 6, a capture, or a token reaching home earns another roll. Three 6s in a row pass the turn.',
  'You get 10 seconds to roll and 10 seconds to choose a move. On timeout, the game acts for you. After {max} timeouts, the next one removes you from the game and a bot takes over. Pass and play and tables with one human and bots have no turn timer.',
  'If you disconnect, auto-play covers your turns and your seat is held for about 90 seconds so you can rejoin. If you do not make it back in time, a bot takes over your seat and your entry stays in the prize pool.',
  'The first player to bring all four tokens home takes first place and the prize. Play goes on until a second player finishes; second place gets their entry fee back.'
];

function equippedPreview(slot: 'board' | 'dice' | 'avatar', profile: Profile): StoreItem | undefined {
  const id = profile.equipped[slot];
  return getItem(id) ?? STORE_ITEMS.find((item) => item.type === slot && item.default);
}

function MicrosoftGlyph() {
  return (
    <svg width="17" height="17" viewBox="0 0 21 21" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M22.5 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.75h3.56c2.08-1.92 3.22-4.74 3.22-8.08Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.75c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.12A6.6 6.6 0 0 1 5.5 12c0-.74.13-1.45.34-2.12V7.04H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.96l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.04l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

export function ProfileScreen({
  profile,
  soundOn,
  supportEmail,
  googleAuth,
  microsoftAuth,
  passwordResetEnabled,
  emailEnabled,
  onToggleSound,
  onProfileChange,
  onAccountSession,
  onRemoveFriend,
  onRespondFriendRequest,
  onCancelFriendRequest,
  onUnblockPlayer,
  onRestoreAccount,
  onToast,
  onOpenStore,
  onOpenFairness
}: ProfileScreenProps) {
  const { t, lang } = useI18n();
  const locale = localeFor(lang);
  const xp = xpProgress(profile.xp);
  const winRate = profile.stats.games > 0 ? Math.round((profile.stats.wins / profile.stats.games) * 100) : 0;
  const nextUnlock = STORE_ITEMS.find((item) => item.unlockLevel === xp.level + 1);
  const boardItem = equippedPreview('board', profile);
  const diceItem = equippedPreview('dice', profile);
  const avatarItem = equippedPreview('avatar', profile);

  const [nameOpen, setNameOpen] = useState(false);
  const [nameValue, setNameValue] = useState(profile.name);
  const [nameError, setNameError] = useState('');
  const [nameBusy, setNameBusy] = useState(false);
  const [friendBusyId, setFriendBusyId] = useState('');
  const [unblockBusyId, setUnblockBusyId] = useState('');
  const [legalOpen, setLegalOpen] = useState<'privacy' | 'terms' | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryBusy, setRecoveryBusy] = useState(false);
  const [recoveryError, setRecoveryError] = useState('');
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreValue, setRestoreValue] = useState('');
  const [restoreBusy, setRestoreBusy] = useState(false);
  const [restoreError, setRestoreError] = useState('');
  const [exportBusy, setExportBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'create' | 'signin' | 'forgot'>('create');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authShowPassword, setAuthShowPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSent, setAuthSent] = useState(false);
  const [signOutBusy, setSignOutBusy] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [pushState, setPushState] = useState<PushUiState>({
    supported: false,
    permission: 'unsupported',
    subscribed: false
  });
  const [pushBusy, setPushBusy] = useState(false);
  const [pushTestBusy, setPushTestBusy] = useState(false);
  const pushOn = pushState.permission === 'granted' && pushState.subscribed;

  useEffect(() => {
    let cancelled = false;
    void syncPush().then((next) => {
      if (!cancelled) setPushState(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const suspended = typeof profile.suspendedUntil === 'number' && profile.suspendedUntil > Date.now();

  const handleRemoveFriend = async (playerId: string, name: string) => {
    if (friendBusyId) return;
    setFriendBusyId(playerId);
    const result = await onRemoveFriend(playerId);
    setFriendBusyId('');
    if (result.ok) onToast(t('{name} removed from friends.', { name }), 'success');
    else onToast(t(result.error ?? 'Could not remove friend.'), 'error');
  };

  const handleRespondFriend = async (playerId: string, name: string, action: 'accept' | 'decline') => {
    if (friendBusyId) return;
    setFriendBusyId(playerId);
    const result = await onRespondFriendRequest(playerId, action);
    setFriendBusyId('');
    if (result.ok) {
      onToast(t(action === 'accept' ? '{name} is now your friend.' : 'Request from {name} declined.', { name }), 'success');
    } else {
      onToast(t(result.error ?? 'Could not answer the friend request.'), 'error');
    }
  };

  const handleCancelRequest = async (playerId: string, name: string) => {
    if (friendBusyId) return;
    setFriendBusyId(playerId);
    const result = await onCancelFriendRequest(playerId);
    setFriendBusyId('');
    if (result.ok) onToast(t('Request to {name} cancelled.', { name }), 'success');
    else onToast(t(result.error ?? 'Could not cancel the request.'), 'error');
  };

  const handleUnblock = async (playerId: string, name: string) => {
    if (unblockBusyId) return;
    setUnblockBusyId(playerId);
    const result = await onUnblockPlayer(playerId);
    setUnblockBusyId('');
    if (result.ok) onToast(t('{name} unblocked.', { name }), 'success');
    else onToast(t(result.error ?? 'Could not unblock player.'), 'error');
  };

  const openRecovery = () => {
    setRecoveryCode('');
    setRecoveryError('');
    setRecoveryOpen(true);
  };

  const createRecoveryCode = async () => {
    if (recoveryBusy) return;
    setRecoveryBusy(true);
    setRecoveryError('');
    try {
      const res = await api<{ code: string; profile: Profile }>('/api/account/recovery', { method: 'POST' });
      setRecoveryCode(res.code);
      onProfileChange(res.profile);
    } catch (error) {
      setRecoveryError(t(error instanceof Error ? error.message : 'Could not create a recovery code.'));
    } finally {
      setRecoveryBusy(false);
    }
  };

  const copyRecoveryCode = async () => {
    try {
      await navigator.clipboard.writeText(recoveryCode);
      onToast(t('Recovery code copied.'), 'success');
    } catch {
      onToast(t('Select the code and copy it by hand.'), 'info');
    }
  };

  const openRestore = () => {
    setRestoreValue('');
    setRestoreError('');
    setRestoreOpen(true);
  };

  const handleRestore = async (event: FormEvent) => {
    event.preventDefault();
    if (restoreBusy) return;
    if (!restoreValue.trim()) {
      setRestoreError(t('Enter your recovery code.'));
      return;
    }
    setRestoreBusy(true);
    setRestoreError('');
    const result = await onRestoreAccount(restoreValue.trim());
    setRestoreBusy(false);
    if (result.ok) {
      setRestoreOpen(false);
      setRestoreValue('');
    } else {
      setRestoreError(t(result.error ?? 'Could not restore that account.'));
    }
  };

  const handleExportData = async () => {
    if (exportBusy) return;
    setExportBusy(true);
    try {
      const data = await api<Record<string, unknown>>('/api/profile/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ludo-royale-data-${profile.id}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      onToast(t('Your data file was downloaded.'), 'success');
    } catch (error) {
      onToast(t(error instanceof Error ? error.message : 'Could not export your data.'), 'error');
    } finally {
      setExportBusy(false);
    }
  };

  const openAuth = (mode: 'create' | 'signin' = 'create') => {
    setAuthMode(mode);
    setAuthEmail('');
    setAuthPassword('');
    setAuthShowPassword(false);
    setAuthError('');
    setAuthSent(false);
    setAuthOpen(true);
  };

  const closeAuth = () => {
    if (authBusy) return;
    setAuthOpen(false);
    setAuthError('');
    setAuthPassword('');
    setAuthSent(false);
  };

  const switchAuthMode = (mode: 'create' | 'signin' | 'forgot') => {
    if (authBusy) return;
    setAuthMode(mode);
    setAuthError('');
    setAuthSent(false);
  };

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault();
    if (authBusy) return;
    const email = authEmail.trim();
    if (!email) {
      setAuthError(t('Enter your email address.'));
      return;
    }
    if (authMode === 'forgot') {
      if (authSent) return;
      setAuthBusy(true);
      setAuthError('');
      try {
        await api('/api/auth/password/forgot', { method: 'POST', body: { email } });
        setAuthBusy(false);
        setAuthSent(true);
      } catch (error) {
        setAuthError(t(error instanceof Error ? error.message : 'Could not continue.'));
        setAuthBusy(false);
      }
      return;
    }
    if (authPassword.length < 8) {
      setAuthError(t('Use at least 8 characters for your password.'));
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      const path = authMode === 'create' ? '/api/auth/email/register' : '/api/auth/email/login';
      const res = await api<{ profile: Profile; token: string }>(path, {
        method: 'POST',
        body: { email, password: authPassword }
      });
      const notice = t(authMode === 'create' ? 'Account created. Your progress is saved.' : 'Signed in.');
      setAuthBusy(false);
      setAuthOpen(false);
      setAuthPassword('');
      onAccountSession(res.profile, res.token, notice);
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'email_in_use') setAuthMode('signin');
      setAuthError(t(error instanceof Error ? error.message : 'Could not continue.'));
      setAuthBusy(false);
    }
  };

  const startProvider = async (provider: 'google' | 'microsoft') => {
    if (authBusy) return;
    const label = provider === 'google' ? 'Google' : 'Microsoft';
    if (provider === 'google' ? !googleAuth : !microsoftAuth) {
      setAuthError(
        t(
          provider === 'google'
            ? 'Google sign-in is not set up on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.'
            : 'Microsoft sign-in is not set up on this server yet. Add MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.'
        )
      );
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await api<{ url: string }>(`/api/auth/${provider}/start`, { method: 'POST' });
      window.location.assign(res.url);
    } catch (error) {
      setAuthError(t(error instanceof Error ? error.message : 'Could not start {provider} sign-in.', { provider: label }));
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (signOutBusy) return;
    setSignOutBusy(true);
    try {
      const res = await api<{ profile: Profile; token: string }>('/api/auth/signout', { method: 'POST' });
      onAccountSession(res.profile, res.token, t('Signed out. You are now playing as a guest.'));
    } catch (error) {
      onToast(t(error instanceof Error ? error.message : 'Could not sign out.'), 'error');
      setSignOutBusy(false);
    }
  };

  const sendVerificationEmail = async () => {
    if (verifyBusy) return;
    setVerifyBusy(true);
    setVerifySent(false);
    try {
      await api('/api/auth/email/verify/resend', { method: 'POST' });
      setVerifyBusy(false);
      setVerifySent(true);
    } catch (error) {
      onToast(t(error instanceof Error ? error.message : 'Something went wrong. Please try again.'), 'error');
      setVerifyBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError('');
    try {
      await api('/api/profile', { method: 'DELETE' });
      clearSavedToken();
      window.location.reload();
    } catch (error) {
      setDeleteError(t(error instanceof Error ? error.message : 'Could not delete your account.'));
      setDeleteBusy(false);
    }
  };

  const joined = new Date(profile.createdAt).toLocaleDateString(locale, {
    month: 'short',
    year: 'numeric'
  });

  const openName = () => {
    setNameValue(profile.name);
    setNameError('');
    setNameOpen(true);
  };

  const saveName = async (event: FormEvent) => {
    event.preventDefault();
    if (nameBusy) return;
    const nameCheck = validateDisplayName(nameValue);
    if (!nameCheck.ok) {
      setNameError(t(nameCheck.error));
      return;
    }
    setNameBusy(true);
    setNameError('');
    try {
      const res = await api<{ profile: Profile }>('/api/profile', {
        method: 'PATCH',
        body: { name: nameCheck.text }
      });
      onProfileChange(res.profile);
      setNameOpen(false);
      onToast(t('Display name updated.'), 'success');
    } catch (error) {
      setNameError(t(error instanceof Error ? error.message : 'Could not update your name.'));
    } finally {
      setNameBusy(false);
    }
  };

  const togglePush = async () => {
    if (pushBusy || !pushState.supported) return;
    setPushBusy(true);
    try {
      if (pushOn) {
        await disablePush();
        onToast(t('Notifications are off.'), 'info');
      } else {
        const res = await enablePush();
        if (res.ok) onToast(t('Notifications are on for this device.'), 'success');
        else onToast(t(res.error ?? 'Could not turn on notifications.'), 'error');
      }
    } finally {
      setPushBusy(false);
      setPushState(await getPushState());
    }
  };

  const sendTestNotification = async () => {
    if (pushTestBusy || !pushOn) return;
    setPushTestBusy(true);
    try {
      const res = await sendTestPush();
      if (res.ok) onToast(t('Test notification sent. Check your device.'), 'success');
      else onToast(t(res.error ?? 'Could not send the test notification.'), 'error');
    } finally {
      setPushTestBusy(false);
    }
  };

  return (
    <div className="screen profile-screen">
      <TopBar
        profile={profile}
        onChips={PAYMENTS_ENABLED ? () => onOpenStore('coins') : undefined}
        onProfile={() => undefined}
        showAvatar={false}
      />

      <div className="screen-body profile-body">
        {suspended ? (
          <div className="suspension-banner" role="alert">
            <AlertTriangle size={18} aria-hidden="true" />
            <div>
              <strong>{t('Account suspended')}</strong>
              <span>
                {t('You cannot join tables or use chat until')}{' '}
                {new Date(profile.suspendedUntil as number).toLocaleString(locale, {
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })}.
                {profile.suspensionReason ? ` ${t('Reason: {reason}.', { reason: profile.suspensionReason })}` : ''}
              </span>
            </div>
          </div>
        ) : null}
        <section className="profile-hero">
          <div className="profile-avatar-wrap">
            <Avatar avatarId={profile.equipped.avatar} size={92} className="profile-avatar" />
            <span className="profile-level-badge">{xp.level}</span>
          </div>
          <div className="profile-identity">
                        <span className="kicker">{t('MEMBER SINCE {date}', { date: joined.toUpperCase() })}</span>

            <h1>{profile.name}</h1>
            <button type="button" className="name-edit-btn" onClick={openName}>
              <Pencil size={13} /> {t('Change name')}
            </button>
          </div>
          <div className="profile-chips">
            <ChipIcon size={22} />
            <span>
              <strong>{formatChips(profile.chips)}</strong>
              <small>{t('chips')}</small>
            </span>
          </div>
        </section>

        <section className="level-card">
          <div className="level-card-head">
            <div>
              <span className="kicker">{t('PLAYER LEVEL')}</span>
              <h2>{t('Level {level}', { level: xp.level })}</h2>
            </div>
            <span className="level-xp">
              {xp.inLevel} / {xp.needed} XP
            </span>
          </div>
          <div className="progress-track progress-track-lg">
            <span style={{ width: `${xp.pct}%` }} />
          </div>
          <div className="level-card-foot">
            <span>
              {xp.level >= MAX_PLAYER_LEVEL
                ? t('Top level reached')
                : t('{xp} XP to reach level {level}', { xp: xp.toNext, level: xp.level + 1 })}
            </span>
            {nextUnlock ? (
              <span className="next-unlock">
                <Sparkles size={13} /> {t('Next unlock: {name}', { name: t(nextUnlock.name) })}
              </span>
            ) : (
              <span className="next-unlock">{t('Keep rolling to climb the ranks.')}</span>
            )}
          </div>
          {xp.level < MAX_PLAYER_LEVEL ? (
            <p className="level-reward-hint">
              <ChipIcon size={13} />{' '}
              {t('Reach level {level} to earn +{amount} chips.', {
                level: xp.level + 1,
                amount: formatChips(levelUpChips(xp.level + 1))
              })}
            </p>
          ) : null}
        </section>

        <section className="account-card" aria-labelledby="account-heading">
          <div className="account-head">
            <span className="account-icon" aria-hidden="true">
              {profile.email ? <ShieldCheck size={20} /> : <Mail size={20} />}
            </span>
            <div className="account-copy">
              <span className="kicker">{t('YOUR ACCOUNT')}</span>
              <h2 id="account-heading">{profile.email ? t('Signed in') : t('Playing as a guest')}</h2>
              {profile.email ? (
                <>
                  <p className="account-email">{profile.email}</p>
                  <div className="account-badges">
                    {profile.hasGoogle ? <span className="account-badge">{t('Google linked')}</span> : null}
                    {profile.hasMicrosoft ? <span className="account-badge">{t('Microsoft linked')}</span> : null}
                    {profile.hasPassword ? (
                      <span className="account-badge">{t('Email + password')}</span>
                    ) : null}
                    <span className={`account-badge ${profile.emailVerified ? 'account-badge-ok' : 'account-badge-warn'}`}>
                      {profile.emailVerified ? t('Email verified') : t('Email not verified')}
                    </span>
                  </div>
                </>
              ) : (
                <p className="account-note">
                  {t('Add any email address to keep your chips, level and friends on any device. Gmail, Outlook, Yahoo, iCloud and other providers all work. Your guest progress stays with you.')}
                </p>
              )}
            </div>
          </div>
          {profile.email && !profile.emailVerified ? (
            <div className="account-verify">
              <p className="account-verify-note">
                {t('Verify your email address so we can send you receipts and account notices.')}
              </p>
              {!emailEnabled ? (
                <p className="fine-print">{t('Email verification is not available on this server yet.')}</p>
              ) : verifySent ? (
                <p className="auth-sent" role="status">
                  {t('Verification email sent. Check your inbox and spam folder. The link works for 24 hours.')}
                </p>
              ) : null}
              <button
                type="button"
                className="btn btn-secondary btn-block"
                onClick={() => void sendVerificationEmail()}
                disabled={verifyBusy || !emailEnabled}
              >
                <MailCheck size={16} /> {verifyBusy ? t('Please wait…') : t('Send verification email')}
              </button>
            </div>
          ) : null}
          {profile.email ? (
            <button
              type="button"
              className="btn btn-secondary btn-block"
              onClick={() => void handleSignOut()}
              disabled={signOutBusy}
            >
              <LogOut size={16} /> {signOutBusy ? t('Signing out…') : t('Sign out')}
            </button>
          ) : (
            <button type="button" className="btn btn-gold btn-block" onClick={() => openAuth('create')}>
              <LogIn size={16} /> {t('Create account or sign in')}
            </button>
          )}
        </section>

        <section className="stats-grid" aria-label={t('Your stats')}>
          <div className="stat-tile">
            <span className="stat-icon"><Gamepad2 size={18} /></span>
            <strong>{profile.stats.games}</strong>
            <span>{t('Games played')}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon"><Trophy size={18} /></span>
            <strong>{profile.stats.wins}</strong>
            <span>{t('Wins')}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon"><Target size={18} /></span>
            <strong>{winRate}%</strong>
            <span>{t('Win rate')}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon"><ChipIcon size={18} /></span>
            <strong>{formatChips(profile.stats.chipsWon)}</strong>
            <span>{t('Chips won')}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon"><Flame size={18} /></span>
            <strong>{profile.stats.bestStreak}</strong>
            <span>{t('Best win streak')}</span>
          </div>
          <div className="stat-tile">
            <span className="stat-icon"><Crosshair size={18} /></span>
            <strong>{profile.stats.captured}</strong>
            <span>{t('Tokens captured')}</span>
          </div>
        </section>

        <section className="friends-card" aria-labelledby="friends-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">{t('YOUR CIRCLE')}</span>
              <h2 id="friends-heading">{t('Friends')}</h2>
            </div>
            <span className="section-note">
              {profile.friends.length ? t('{count} added', { count: profile.friends.length }) : t('None yet')}
            </span>
          </div>
          {(profile.friendRequests ?? []).length ? (
            <div className="friend-requests" aria-label={t('Friend requests')}>
              <p className="friend-requests-title">
                <UserPlus size={13} /> {t('Friend requests · {count} waiting', { count: profile.friendRequests.length })}
              </p>
              <div className="friends-list">
                {profile.friendRequests.map((request) => (
                  <div key={request.playerId} className="friend-row friend-request-row">
                    <Avatar avatarId={request.avatarId} size={40} />
                    <div className="friend-copy">
                      <strong>{request.name}</strong>
                      <small>{t('Level {level} · wants to be your friend', { level: request.level })}</small>
                    </div>
                    <div className="friend-request-actions">
                      <button
                        type="button"
                        className="friend-accept-btn"
                        onClick={() => void handleRespondFriend(request.playerId, request.name, 'accept')}
                        disabled={friendBusyId === request.playerId}
                        aria-label={t('Accept friend request from {name}', { name: request.name })}
                      >
                        <Check size={14} /> {t('Accept')}
                      </button>
                      <button
                        type="button"
                        className="friend-decline-btn"
                        onClick={() => void handleRespondFriend(request.playerId, request.name, 'decline')}
                        disabled={friendBusyId === request.playerId}
                        aria-label={t('Decline friend request from {name}', { name: request.name })}
                      >
                        <X size={14} /> {t('Decline')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
          {profile.friends.length ? (
            <div className="friends-list">
              {profile.friends.map((friend) => (
                <div key={friend.playerId} className="friend-row">
                  <Avatar avatarId={friend.avatarId} size={40} />
                  <div className="friend-copy">
                    <strong>{friend.name}</strong>
                    <small>{t('Level {level}', { level: friend.level })}</small>
                  </div>
                  <button
                    type="button"
                    className="friend-remove-btn"
                    onClick={() => void handleRemoveFriend(friend.playerId, friend.name)}
                    disabled={friendBusyId === friend.playerId}
                    aria-label={t('Remove {name} from friends', { name: friend.name })}
                  >
                    <UserMinus size={14} />
                    {friendBusyId === friend.playerId ? t('Removing…') : t('Remove')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="friends-empty">
              <span className="friends-empty-icon" aria-hidden="true">
                <UserPlus size={19} />
              </span>
              <p>
                {t('No friends yet. Tap a player’s picture at a table, then choose')}{' '}
                <strong>{t('Add friend')}</strong>. {t('They get a request to accept or decline here.')}
              </p>
            </div>
          )}
          {(profile.sentFriendRequests ?? []).length ? (
            <div className="friend-sent" aria-label={t('Sent friend requests')}>
              <p className="friend-requests-title">
                <Clock size={13} /> {t('Waiting for an answer')}
              </p>
              <div className="friends-list">
                {profile.sentFriendRequests.map((request) => (
                  <div key={request.playerId} className="friend-row">
                    <Avatar avatarId={request.avatarId} size={36} />
                    <div className="friend-copy">
                      <strong>{request.name}</strong>
                      <small>{t('Request sent')}</small>
                    </div>
                    <button
                      type="button"
                      className="friend-remove-btn"
                      onClick={() => void handleCancelRequest(request.playerId, request.name)}
                      disabled={friendBusyId === request.playerId}
                      aria-label={t('Cancel friend request to {name}', { name: request.name })}
                    >
                      {friendBusyId === request.playerId ? t('Cancelling…') : t('Cancel')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </section>

        {profile.blocked.length ? (
          <section className="friends-card" aria-labelledby="blocked-heading">
            <div className="section-heading">
              <div>
                <span className="kicker">{t('MODERATION')}</span>
                <h2 id="blocked-heading">{t('Blocked players')}</h2>
              </div>
              <span className="section-note">{t('{count} blocked', { count: profile.blocked.length })}</span>
            </div>
            <div className="friends-list">
              {profile.blocked.map((entry) => (
                <div key={entry.playerId} className="friend-row">
                  <Avatar avatarId={entry.avatarId} size={40} />
                  <div className="friend-copy">
                    <strong>{entry.name}</strong>
                    <small>{t('Chat hidden at your tables')}</small>
                  </div>
                  <button
                    type="button"
                    className="friend-remove-btn"
                    onClick={() => void handleUnblock(entry.playerId, entry.name)}
                    disabled={unblockBusyId === entry.playerId}
                    aria-label={t('Unblock {name}', { name: entry.name })}
                  >
                    <UserMinus size={14} />
                    {unblockBusyId === entry.playerId ? t('Unblocking…') : t('Unblock')}
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="looks-section" aria-labelledby="looks-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">{t('YOUR LOOK')}</span>
              <h2 id="looks-heading">{t('At the table')}</h2>
            </div>
            <button type="button" className="text-link" onClick={() => onOpenStore('boards')}>
              {t('Boutique')} <ChevronRight size={14} />
            </button>
          </div>
          <div className="looks-grid">
            <button type="button" className="look-tile" onClick={() => onOpenStore('boards')}>
              <span className="look-preview">
                {boardItem ? <BoardSwatch swatch={boardItem.swatch} boardId={boardItem.id} size={54} /> : null}
              </span>
              <span className="look-meta">
                <small>{t('Board')}</small>
                <strong>{t(boardItem?.name ?? 'Emerald Classic')}</strong>
              </span>
              <Pencil size={13} className="look-edit" />
            </button>
            <button type="button" className="look-tile" onClick={() => onOpenStore('dice')}>
              <span className="look-preview">
                <Dice value={5} styleId={profile.equipped.dice} size="md" />
              </span>
              <span className="look-meta">
                <small>{t('Dice')}</small>
                <strong>{t(diceItem?.name ?? 'Lotus Ivory')}</strong>
              </span>
              <Pencil size={13} className="look-edit" />
            </button>
            <button type="button" className="look-tile" onClick={() => onOpenStore('avatars')}>
              <span className="look-preview">
                <Avatar avatarId={profile.equipped.avatar} size={48} />
              </span>
              <span className="look-meta">
                <small>{t('Avatar')}</small>
                <strong>{t(avatarItem?.name ?? 'Lucky Petal')}</strong>
              </span>
              <Pencil size={13} className="look-edit" />
            </button>
          </div>
        </section>

        <section className="settings-card">
          <div className="setting-row">
            <span className="setting-icon">
              <Globe size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Language')}</strong>
              <small>{t('Choose the language for the game.')}</small>
            </div>
            <LanguagePicker />
          </div>
          <div className="setting-divider" />
          <div className="setting-row">
            <span className="setting-icon">
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </span>
            <div className="setting-copy">
              <strong>{t('Sound effects')}</strong>
              <small>{t('Dice, captures and wins.')}</small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={soundOn}
              aria-label={t('Sound effects')}
              className={`switch ${soundOn ? 'switch-on' : ''}`}
              onClick={onToggleSound}
            >
              <span />
            </button>
          </div>
          <div className="setting-divider" />
          <div className="setting-row">
            <span className="setting-icon">
              {pushOn ? <BellRing size={18} /> : <Bell size={18} />}
            </span>
            <div className="setting-copy">
              <strong>{t('Notifications')}</strong>
              <small>
                {!pushState.supported
                  ? t('This browser cannot show notifications. On iPhone, add the app to your Home Screen first.')
                  : pushState.permission === 'denied'
                    ? t('Notifications are blocked. Allow them in your browser settings for this site.')
                    : pushOn
                      ? t('On for this device: your turn, friend requests and friends online.')
                      : t('Get alerts for your turn, friend requests and when friends come online.')}
              </small>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={pushOn}
              aria-label={t('Notifications')}
              className={`switch ${pushOn ? 'switch-on' : ''}`}
              disabled={!pushState.supported || pushBusy || pushState.permission === 'denied'}
              onClick={() => void togglePush()}
            >
              <span />
            </button>
          </div>
          {pushOn ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm push-test-btn"
              disabled={pushTestBusy || pushBusy}
              onClick={() => void sendTestNotification()}
            >
              <Send size={14} /> {t('Send test notification')}
            </button>
          ) : null}
          <div className="setting-divider" />
          <button type="button" className="setting-row setting-row-button" onClick={openRecovery}>
            <span className="setting-icon">
              <KeyRound size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Back up account')}</strong>
              <small>
                {profile.hasRecoveryCode
                  ? t('Recovery code is set. Create a new one to replace it.')
                  : t('Create a recovery code to open this profile on another device.')}
              </small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
          <div className="setting-divider" />
          <button type="button" className="setting-row setting-row-button" onClick={openRestore}>
            <span className="setting-icon">
              <KeyRound size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Restore account')}</strong>
              <small>{t('Have a recovery code? Move that account to this device.')}</small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
          <div className="setting-divider" />
          <button
            type="button"
            className="setting-row setting-row-button"
            disabled={exportBusy}
            onClick={() => void handleExportData()}
          >
            <span className="setting-icon">
              <Download size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Download my data')}</strong>
              <small>{exportBusy ? t('Preparing your file…') : t('Get a JSON copy of your profile and game history.')}</small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
          <div className="setting-divider" />
          <button type="button" className="setting-row setting-row-button" onClick={onOpenFairness}>
            <span className="setting-icon">
              <ShieldCheck size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Dice fairness')}</strong>
              <small>{t('Reveal seeds and verify every roll from your past games.')}</small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
          <div className="setting-divider" />
          <button type="button" className="setting-row setting-row-button" onClick={() => setLegalOpen('privacy')}>
            <span className="setting-icon">
              <FileText size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Privacy Policy')}</strong>
              <small>{t('What we store, why we store it, and how to delete it.')}</small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
          <div className="setting-divider" />
          <button type="button" className="setting-row setting-row-button" onClick={() => setLegalOpen('terms')}>
            <span className="setting-icon">
              <ShieldCheck size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Terms of Use')}</strong>
              <small>
                {t(PAYMENTS_ENABLED ? 'Free-play rules, fair play and purchase terms.' : 'Free-play rules and fair play.')}
              </small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
          <div className="setting-divider" />
          <div className="setting-row setting-row-static">
            <span className="setting-icon">
              <Info size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Play chips only')}</strong>
              <small>{t('Chips have no cash value and cannot be cashed out. Bonus breaks never block play.')}</small>
            </div>
          </div>
          <div className="setting-divider" />
          <button
            type="button"
            className="setting-row setting-row-button setting-row-danger"
            onClick={() => {
              setDeleteError('');
              setDeleteOpen(true);
            }}
          >
            <span className="setting-icon">
              <Trash2 size={18} />
            </span>
            <div className="setting-copy">
              <strong>{t('Delete account')}</strong>
              <small>
                {t(
                  PAYMENTS_ENABLED
                    ? 'Erase your profile, stats, friends, sign-in details and purchase history.'
                    : 'Erase your profile, stats, friends and sign-in details.'
                )}
              </small>
            </div>
            <ChevronRight size={17} className="setting-chevron" aria-hidden="true" />
          </button>
        </section>

        <section className="rules-card" aria-labelledby="rules-heading">
          <div className="section-heading">
            <div>
              <span className="kicker">{t('HOUSE RULES')}</span>
              <h2 id="rules-heading">{t('How to play')}</h2>
            </div>
          </div>
          <ol className="rules-list">
            {RULES.map((rule, index) => (
              <li key={rule}>
                <span className="rule-num">{index + 1}</span>
                <span>{t(rule, { max: MAX_TIMEOUTS })}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {legalOpen ? (
        <Modal
          onClose={() => setLegalOpen(null)}
          className="legal-modal"
          ariaLabel={legalOpen === 'privacy' ? t('Privacy Policy') : t('Terms of Use')}
        >
          <span className="modal-kicker">
            {legalOpen === 'privacy' ? t('PRIVACY POLICY') : t('TERMS OF USE')}
          </span>
          <h2>{legalOpen === 'privacy' ? t('Privacy Policy') : t('Terms of Use')}</h2>
          <div className="legal-copy">
            {legalOpen === 'privacy' ? (
              <>
                <p>
                  {t(
                    PAYMENTS_ENABLED
                      ? 'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status, dice fairness history and purchase records.'
                      : 'Ludo Lotus uses a guest account stored on this device, or an account with an email address that you choose to add. We keep a random account ID, your display name, game stats, friends, blocked players, chips, cosmetics, daily reward status and dice fairness history.'
                  )}
                </p>
                <p>
                  {t('If you add an email or use Google or Microsoft sign-in, we also keep your email address and either a one-way hash of your password or your Google or Microsoft account ID. We also keep table chat while a game is open, and moderation reports for safety. We do not collect your real name, phone number or card details.')}
                </p>
                <p>
                  {t('Data is used only to run the game, keep play fair and handle abuse. We do not sell personal data. You can remove the people on your friends list at any time, and you can delete your whole account from this screen.')}
                </p>
                <p>
                  {supportEmail ? (
                    <>
                      {t('Questions about your data can be sent to')}{' '}
                      <a className="legal-page-link" href={`mailto:${supportEmail}`}>
                        {supportEmail}
                      </a>
                      .{' '}
                    </>
                  ) : null}
                  {t('This is a play-chips-only game.')}
                </p>
                <p>
                  <a className="legal-page-link" href="/privacy" target="_blank" rel="noopener noreferrer">
                    {t('Open the full Privacy Policy')} <ExternalLink size={12} />
                  </a>
                </p>
              </>
            ) : (
              <>
                <p>
                  {t(
                    PAYMENTS_ENABLED
                      ? 'Ludo Lotus is a free-play, play-chips-only game. Chips, cosmetics and Lotus Garden items have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.'
                      : 'Ludo Lotus is a free-play, play-chips-only game. Chips and cosmetics have no cash value and cannot be exchanged for money. You can play as a guest or add an email, Google sign-in or Microsoft sign-in to keep your progress.'
                  )}
                </p>
                <p>
                  {t('Play fair. Do not use bots, scripts, multiple accounts to exploit tables, or abusive chat. We may remove players who break the rules. Timeouts and disconnects are covered by the game rules: after repeated timeouts, or after the reconnect window ends, a bot finishes the seat and the entry stays in the prize pool.')}
                </p>
                <p>
                  {t('Dice rolls use a committed server seed and a public client seed. You can check every past roll in Dice fairness. The game is provided as-is, with no guarantee of uninterrupted service or of any particular result.')}
                </p>
                {PAYMENTS_ENABLED ? (
                  <p>
                    {t('Chip pack prices and the payment method are shown before you pay. Purchases of chips and cosmetics are final, except where the law requires a refund. Cosmetics have no cash value.')}
                  </p>
                ) : null}
                {supportEmail ? (
                  <p>
                    {t('We may suspend accounts that break these rules. A suspended player cannot join tables or use chat. Questions can be sent to')}{' '}
                    <a className="legal-page-link" href={`mailto:${supportEmail}`}>
                      {supportEmail}
                    </a>
                    .
                  </p>
                ) : null}
                <p>
                  <a className="legal-page-link" href="/terms" target="_blank" rel="noopener noreferrer">
                    {t('Open the full Terms of Use')} <ExternalLink size={12} />
                  </a>
                </p>
              </>
            )}
          </div>
          <button type="button" className="btn btn-secondary btn-block" onClick={() => setLegalOpen(null)}>
            {t('Close')}
          </button>
        </Modal>
      ) : null}

      {deleteOpen ? (
        <Modal
          onClose={() => {
            if (!deleteBusy) setDeleteOpen(false);
          }}
          dismissable={!deleteBusy}
          className="confirm-modal"
          ariaLabel={t('Delete this account?')}
        >
          <span className="modal-kicker">{t('DELETE ACCOUNT')}</span>
          <h2>{t('Delete this account?')}</h2>
          <p className="confirm-desc">
            {t(
              PAYMENTS_ENABLED
                ? 'This erases your profile, stats, chips, cosmetics, friends, blocked list, sign-in details and purchase history. It cannot be undone. Any game or room you are in will hand your seat to a bot.'
                : 'This erases your profile, stats, chips, cosmetics, friends, blocked list and sign-in details. It cannot be undone. Any game you are in will hand your seat to a bot.'
            )}
          </p>
          {deleteError ? (
            <p className="form-error" role="alert">
              {deleteError}
            </p>
          ) : null}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={deleteBusy}
              onClick={() => setDeleteOpen(false)}
            >
              {t('Keep account')}
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={deleteBusy}
              onClick={() => void handleDeleteAccount()}
            >
              {deleteBusy ? t('Deleting…') : t('Delete for good')}
            </button>
          </div>
        </Modal>
      ) : null}

      {recoveryOpen ? (
        <Modal
          onClose={() => {
            if (!recoveryBusy) setRecoveryOpen(false);
          }}
          dismissable={!recoveryBusy}
          className="confirm-modal"
          ariaLabel={t('Back up this account')}
        >
          <span className="modal-kicker">{t('ACCOUNT RECOVERY')}</span>
          <h2>{t('Back up this account')}</h2>
          <p className="confirm-desc">
            {t('A recovery code lets you open this profile on another device. Keep it private: anyone with the code can take over this account. Creating a new code replaces the old one.')}
          </p>
          {recoveryCode ? (
            <>
              <div className="recovery-code-box" aria-live="polite">
                {recoveryCode}
              </div>
              <p className="fine-print">
                {t('Write this code down now. It is not shown again. Restoring the account signs out the old device.')}
              </p>
              <div className="modal-actions">
                <button type="button" className="btn btn-gold" onClick={() => void copyRecoveryCode()}>
                  <Copy size={15} /> {t('Copy code')}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setRecoveryOpen(false);
                    setRecoveryCode('');
                  }}
                >
                  {t('Done')}
                </button>
              </div>
            </>
          ) : (
            <>
              {recoveryError ? (
                <p className="form-error" role="alert">
                  {recoveryError}
                </p>
              ) : null}
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={recoveryBusy}
                  onClick={() => setRecoveryOpen(false)}
                >
                  {t('Cancel')}
                </button>
                <button
                  type="button"
                  className="btn btn-gold"
                  disabled={recoveryBusy}
                  onClick={() => void createRecoveryCode()}
                >
                  {recoveryBusy ? t('Creating…') : profile.hasRecoveryCode ? t('Replace code') : t('Create code')}
                </button>
              </div>
            </>
          )}
        </Modal>
      ) : null}

      {restoreOpen ? (
        <Modal
          onClose={() => {
            if (!restoreBusy) setRestoreOpen(false);
          }}
          dismissable={!restoreBusy}
          className="confirm-modal"
          ariaLabel={t('Move an account to this device')}
        >
          <span className="modal-kicker">{t('RESTORE ACCOUNT')}</span>
          <h2>{t('Move an account to this device')}</h2>
          <form onSubmit={handleRestore}>
            <p className="confirm-desc">
              {t('Enter the recovery code from your other device. This device switches to that profile, and the old device is signed out and starts as a new guest.')}
            </p>
            <label className="sr-only" htmlFor="recovery-code-input">
              {t('Recovery code')}
            </label>
            <input
              id="recovery-code-input"
              className="text-input recovery-input"
              value={restoreValue}
              onChange={(event) =>
                setRestoreValue(
                  event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9-]/g, '')
                    .slice(0, 19)
                )
              }
              placeholder="XXXX-XXXX-XXXX-XXXX"
              maxLength={19}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              autoFocus
            />
            {restoreError ? (
              <p className="form-error" role="alert">
                {restoreError}
              </p>
            ) : null}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={restoreBusy}
                onClick={() => setRestoreOpen(false)}
              >
                {t('Cancel')}
              </button>
              <button
                type="submit"
                className="btn btn-gold"
                disabled={restoreBusy || !restoreValue.trim()}
              >
                {restoreBusy ? t('Restoring…') : t('Restore account')}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}

      {authOpen ? (
        <Modal
          onClose={closeAuth}
          dismissable={!authBusy}
          className="confirm-modal auth-modal"
          ariaLabel={
            authMode === 'create'
              ? t('Create your account')
              : authMode === 'signin'
                ? t('Welcome back')
                : t('Forgot password?')
          }
        >
          <span className="modal-kicker">{t('YOUR ACCOUNT')}</span>
          <h2>
            {authMode === 'create'
              ? t('Create your account')
              : authMode === 'signin'
                ? t('Welcome back')
                : t('Forgot password?')}
          </h2>
          <p className="confirm-desc">
            {authMode === 'create'
              ? t('Use any email address and a password to keep your chips, level and friends on any device. Your guest progress moves with you.')
              : authMode === 'signin'
                ? t('Sign in with your email and password to open your account on this device.')
                : t('Enter your email address. We will send you a link to reset your password.')}
          </p>

          {authMode !== 'forgot' ? (
            <>
              <div className="auth-tabs" role="tablist" aria-label={t('Account option')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'create'}
                  className={`auth-tab ${authMode === 'create' ? 'auth-tab-active' : ''}`}
                  onClick={() => switchAuthMode('create')}
                  disabled={authBusy}
                >
                  {t('Create account')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'signin'}
                  className={`auth-tab ${authMode === 'signin' ? 'auth-tab-active' : ''}`}
                  onClick={() => switchAuthMode('signin')}
                  disabled={authBusy}
                >
                  {t('Sign in')}
                </button>
              </div>

              <button
                type="button"
                className="btn google-btn btn-block"
                onClick={() => void startProvider('google')}
                disabled={authBusy || !googleAuth}
              >
                <GoogleGlyph /> {t('Continue with Google')}
              </button>
              {!googleAuth ? (
                <p className="fine-print auth-google-note">{t('Google sign-in is not available on this server yet.')}</p>
              ) : null}
              <button
                type="button"
                className="btn microsoft-btn btn-block"
                onClick={() => void startProvider('microsoft')}
                disabled={authBusy || !microsoftAuth}
              >
                <MicrosoftGlyph /> {t('Continue with Microsoft')}
              </button>
              {!microsoftAuth ? (
                <p className="fine-print auth-google-note">
                  {t('Microsoft sign-in is not available on this server yet. Email works with every provider.')}
                </p>
              ) : null}

              <div className="auth-or" aria-hidden="true">
                <span>{t('or use any email address')}</span>
              </div>
            </>
          ) : null}

          <form className="auth-form" onSubmit={submitAuth}>
            <label className="auth-label" htmlFor="auth-email">
              {t('Email address')}
            </label>
            <input
              id="auth-email"
              type="email"
              className="text-input"
              value={authEmail}
              onChange={(event) => setAuthEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={254}
              autoFocus
            />
            {authMode !== 'forgot' ? (
              <>
                <label className="auth-label" htmlFor="auth-password">
                  {t('Password')}
                </label>
                <div className="auth-password-wrap">
                  <input
                    id="auth-password"
                    type={authShowPassword ? 'text' : 'password'}
                    className="text-input"
                    value={authPassword}
                    onChange={(event) => setAuthPassword(event.target.value)}
                    placeholder={authMode === 'create' ? t('At least 8 characters') : t('Your password')}
                    autoComplete={authMode === 'create' ? 'new-password' : 'current-password'}
                    minLength={8}
                    maxLength={128}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setAuthShowPassword((value) => !value)}
                    aria-label={authShowPassword ? t('Hide password') : t('Show password')}
                  >
                    {authShowPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {authMode === 'create' ? (
                  <p className="auth-hint">
                    {t('Works with any email provider. Use at least 8 characters and a password you do not use elsewhere.')}
                  </p>
                ) : null}
                {authMode === 'signin' ? (
                  <div className="auth-forgot-row">
                    <button
                      type="button"
                      className="auth-forgot-btn"
                      onClick={() => switchAuthMode('forgot')}
                      disabled={authBusy || !passwordResetEnabled}
                    >
                      {t('Forgot password?')}
                    </button>
                  </div>
                ) : null}
                {authMode === 'signin' && !passwordResetEnabled ? (
                  <p className="fine-print auth-forgot-note">
                    {t('Password reset by email is not available on this server yet.')}
                  </p>
                ) : null}
              </>
            ) : null}
            {authError ? (
              <p className="form-error" role="alert">
                {authError}
              </p>
            ) : null}
            {authMode === 'forgot' && authSent ? (
              <p className="auth-sent" role="status">
                {t('If an account exists for that email, we sent a reset link. Check your inbox and spam folder. The link works for 30 minutes.')}
              </p>
            ) : (
              <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={authBusy}>
                {authBusy
                  ? t('Please wait…')
                  : authMode === 'create'
                    ? t('Create account')
                    : authMode === 'signin'
                      ? t('Sign in')
                      : t('Send reset link')}
              </button>
            )}
          </form>

          {authMode === 'forgot' ? (
            <button
              type="button"
              className="btn btn-ghost btn-block auth-later"
              onClick={() => switchAuthMode('signin')}
              disabled={authBusy}
            >
              {t('Back to sign in')}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-block auth-later"
              onClick={closeAuth}
              disabled={authBusy}
            >
              {t('Not now')}
            </button>
          )}
          <p className="fine-print center-fineprint">
            {t('By continuing you agree to the Terms of Use and Privacy Policy in Profile. We use your email only for sign-in and account support.')}
          </p>
        </Modal>
      ) : null}

      {nameOpen ? (
        <Modal
          onClose={() => {
            if (!nameBusy) setNameOpen(false);
          }}
          dismissable={!nameBusy}
          className="name-modal"
          ariaLabel={t('What should the table call you?')}
        >
          <span className="modal-kicker">{t('DISPLAY NAME')}</span>
          <h2>{t('What should the table call you?')}</h2>
          <form onSubmit={saveName}>
            <label className="sr-only" htmlFor="display-name-input">
              {t('Display name')}
            </label>
            <input
              id="display-name-input"
              className="text-input"
              value={nameValue}
              onChange={(event) => setNameValue(event.target.value)}
              maxLength={16}
              autoComplete="nickname"
              placeholder={t('Your name')}
              autoFocus
            />
            <div className="input-hint">
              {t('2–16 characters. Letters, numbers, spaces and simple punctuation. No offensive words or contact details.')}
            </div>
            {nameError ? (
              <p className="form-error" role="alert">
                {nameError}
              </p>
            ) : null}
            <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={nameBusy}>
              {nameBusy ? t('Saving…') : t('Save name')}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              disabled={nameBusy}
              onClick={() => setNameOpen(false)}
            >
              {t('Cancel')}
            </button>
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
