export type StoreTab = 'coins' | 'boards' | 'dice' | 'avatars';
export type ToastTone = 'info' | 'success' | 'error';

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}
