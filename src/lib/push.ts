import { api } from './api';
import { getLang } from '../i18n';

/** What the Profile screen needs to show the notification switch. */
export interface PushUiState {
  supported: boolean;
  permission: 'unsupported' | NotificationPermission;
  subscribed: boolean;
}

export function pushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

function urlBase64ToUint8Array(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (value.length % 4)) % 4);
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        window.clearTimeout(timer);
        reject(error);
      }
    );
  });
}

async function serviceWorkerReady(): Promise<ServiceWorkerRegistration> {
  return withTimeout(navigator.serviceWorker.ready, 8000);
}

/** True when the browser subscription uses the server's current push key. */
function sameServerKey(current: ArrayBuffer | null | undefined, publicKey: string): boolean {
  // Browsers that hide the key keep their existing subscription.
  if (!current) return true;
  const have = new Uint8Array(current);
  const want = urlBase64ToUint8Array(publicKey);
  if (have.length !== want.length) return false;
  for (let i = 0; i < have.length; i += 1) {
    if (have[i] !== want[i]) return false;
  }
  return true;
}

/** This device's time zone name, used for the local-time daily bonus reminder. */
function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return '';
  }
}

/** Makes sure this browser has a subscription for publicKey and the server knows it. */
async function saveSubscription(
  registration: ServiceWorkerRegistration,
  publicKey: string
): Promise<void> {
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !sameServerKey(subscription.options.applicationServerKey, publicKey)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey)
    });
  }
  const json = subscription.toJSON();
  await api('/api/push/subscribe', {
    method: 'POST',
    body: {
      endpoint: subscription.endpoint,
      keys: json.keys,
      timezone: browserTimeZone(),
      language: getLang()
    }
  });
}

/** Current permission and subscription state for this browser. */
export async function getPushState(): Promise<PushUiState> {
  if (!pushSupported()) return { supported: false, permission: 'unsupported', subscribed: false };
  const permission = Notification.permission;
  let subscribed = false;
  if (permission === 'granted') {
    try {
      const registration = await withTimeout(navigator.serviceWorker.ready, 4000);
      subscribed = Boolean(await registration.pushManager.getSubscription());
    } catch {
      subscribed = false;
    }
  }
  return { supported: true, permission, subscribed };
}

/**
 * Asks the player for permission, subscribes this device for Web Push and
 * sends the subscription to the server. Call it from a button tap.
 */
export async function enablePush(): Promise<{ ok: boolean; error?: string }> {
  if (!pushSupported()) return { ok: false, error: 'This browser cannot show notifications.' };
  try {
    let permission = Notification.permission;
    if (permission === 'default') permission = await Notification.requestPermission();
    if (permission === 'denied') {
      return { ok: false, error: 'Notifications are blocked in your browser settings.' };
    }
    if (permission !== 'granted') return { ok: false, error: 'Notifications were not allowed.' };

    const config = await api<{ pushEnabled?: boolean; vapidPublicKey?: string }>('/api/config');
    if (!config.pushEnabled || !config.vapidPublicKey) {
      return { ok: false, error: 'Notifications are not available right now.' };
    }
    const registration = await serviceWorkerReady();
    await saveSubscription(registration, config.vapidPublicKey);
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.message === 'timeout') {
      return { ok: false, error: 'Notifications are not ready yet. Reload the app and try again.' };
    }
    return { ok: false, error: 'Could not turn on notifications.' };
  }
}

/**
 * Registers this device again when notifications are already on. A free-plan
 * deploy wipes the stored subscriptions and makes new push keys, so the device
 * must send its subscription again, and renew it when the server key changed.
 */
export async function syncPush(): Promise<PushUiState> {
  if (!pushSupported()) return { supported: false, permission: 'unsupported', subscribed: false };
  const permission = Notification.permission;
  if (permission !== 'granted') return { supported: true, permission, subscribed: false };
  try {
    const config = await api<{ pushEnabled?: boolean; vapidPublicKey?: string }>('/api/config');
    if (!config.pushEnabled || !config.vapidPublicKey) return { supported: true, permission, subscribed: false };
    const registration = await withTimeout(navigator.serviceWorker.ready, 4000);
    await saveSubscription(registration, config.vapidPublicKey);
    return { supported: true, permission, subscribed: true };
  } catch {
    // Offline or storage blocked: show the browser state and try again later.
    return getPushState();
  }
}

/** Sends one test notification to every device that turned push on for this profile. */
export async function sendTestPush(): Promise<{ ok: boolean; error?: string }> {
  try {
    await api('/api/push/test', { method: 'POST', body: {} });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Could not send the test notification.'
    };
  }
}

/** Removes this device's subscription on the server and in the browser. */
export async function disablePush(): Promise<void> {
  if (!pushSupported()) return;
  try {
    const registration = await serviceWorkerReady();
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;
    try {
      await api('/api/push/unsubscribe', {
        method: 'POST',
        body: { endpoint: subscription.endpoint }
      });
    } catch {
      // The server may already have dropped this endpoint; still remove it here.
    }
    await subscription.unsubscribe();
  } catch {
    // Nothing else to clean up.
  }
}
