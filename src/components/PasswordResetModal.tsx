import { useState, type FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { Profile } from '../../shared/types';
import { api } from '../lib/api';
import { useI18n } from '../i18n';
import { Modal } from './ui';

interface PasswordResetModalProps {
  token: string;
  onClose: () => void;
  onSession: (profile: Profile, token: string) => void;
}

/** Opened from a password reset email link (?reset_password=...). */
export function PasswordResetModal({ token, onClose, onSession }: PasswordResetModalProps) {
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (password.length < 8) {
      setError(t('Use at least 8 characters for your password.'));
      return;
    }
    if (password !== confirm) {
      setError(t('Passwords do not match.'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await api<{ profile: Profile; token: string }>('/api/auth/password/reset', {
        method: 'POST',
        body: { token, password }
      });
      setBusy(false);
      setPassword('');
      setConfirm('');
      onSession(res.profile, res.token);
    } catch (err) {
      setError(
        t(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      );
      setBusy(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      dismissable={!busy}
      className="confirm-modal auth-modal"
      ariaLabel={t('Choose a new password')}
    >
      <span className="modal-kicker">{t('YOUR ACCOUNT')}</span>
      <h2>{t('Choose a new password')}</h2>
      <form className="auth-form" onSubmit={submit}>
        <label className="auth-label" htmlFor="reset-password">
          {t('New password')}
        </label>
        <div className="auth-password-wrap">
          <input
            id="reset-password"
            type={show ? 'text' : 'password'}
            className="text-input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={t('At least 8 characters')}
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            autoFocus
          />
          <button
            type="button"
            className="auth-eye"
            onClick={() => setShow((value) => !value)}
            aria-label={show ? t('Hide password') : t('Show password')}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <label className="auth-label" htmlFor="reset-password-confirm">
          {t('Confirm new password')}
        </label>
        <input
          id="reset-password-confirm"
          type={show ? 'text' : 'password'}
          className="text-input"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          placeholder={t('Confirm new password')}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
        />
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-gold btn-block btn-lg" disabled={busy}>
          {busy ? t('Please wait…') : t('Update password')}
        </button>
      </form>
      <button
        type="button"
        className="btn btn-ghost btn-block auth-later"
        onClick={onClose}
        disabled={busy}
      >
        {t('Not now')}
      </button>
    </Modal>
  );
}
