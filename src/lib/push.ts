import { api } from './api';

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
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(config.vapidPublicKey)
      });
    }
    const json = subscription.toJSON();
    await api('/api/push/subscribe', {
      method: 'POST',
      body: { endpoint: subscription.endpoint, keys: json.keys }
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.message === 'timeout') {
      return { ok: false, error: 'Notifications are not ready yet. Reload the app and try again.' };
    }
    return { ok: false, error: 'Could not turn on notifications.' };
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
