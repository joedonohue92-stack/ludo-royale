import { useState } from 'react';
import { Check, Eye, Gem, Lock, X } from 'lucide-react';
import {
  RARITY_ORDER,
  STORE_ITEMS,
  avatarImage,
  formatChips,
  hasItemAccess
} from '../../shared/catalog';
import type { GamePlayer, GameState, Profile, StoreItem, StoreItemType } from '../../shared/types';
import { t, useI18n } from '../i18n';
import { api } from '../lib/api';
import { playSound } from '../lib/sound';
import { PAYMENTS_ENABLED } from '../lib/features';
import type { StoreTab, ToastTone } from '../types';
import { BoardSwatch, ChipIcon, Dice, Modal, TopBar } from '../components/ui';
import { Board } from '../components/Board';
import { CoinShopScreen } from './CoinShopScreen';
import type { WheelShowMode } from '../components/WheelShow';

const raritySlug = (rarity: string) => rarity.toLowerCase().replace(/\s+/g, '-');

interface StoreScreenProps {
  profile: Profile;
  tab: StoreTab;
  onTabChange: (tab: StoreTab) => void;
  onProfileChange: (profile: Profile) => void;
  onToast: (text: string, tone?: ToastTone) => void;
  onOpenProfile: () => void;
  onOpenWheel: (mode: WheelShowMode) => void;
}

const TABS: { id: StoreTab; label: string }[] = [
  ...(PAYMENTS_ENABLED ? [{ id: 'coins' as StoreTab, label: 'Coins' }] : []),
  { id: 'boards', label: 'Boards' },
  { id: 'dice', label: 'Dice' },
  { id: 'avatars', label: 'Avatars' }
];

const TAB_TO_TYPE: Record<Exclude<StoreTab, 'coins'>, StoreItemType> = {
  boards: 'board',
  dice: 'dice',
  avatars: 'avatar'
};

const TAB_INTRO: Record<Exclude<StoreTab, 'coins'>, { kicker: string; title: string; note: string }> = {
  boards: {
    kicker: 'BOARDS',
    title: 'Set the scene.',
    note: 'Your chosen board appears at every table you join.'
  },
  dice: {
    kicker: 'DICE',
    title: 'Roll in style.',
    note: 'Your dice style follows you into every game.'
  },
  avatars: {
    kicker: 'AVATARS',
    title: 'Show your face.',
    note: 'Pick the portrait other players see at the table.'
  }
};

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

const PREVIEW_PLAYERS: GamePlayer[] = [
  { id: 'preview-red', name: 'You', avatarId: 'avatar_ace', level: 1, color: 'red', isBot: false, tokens: [0, 6, -1, -1], captured: 0, connected: true, timeouts: 0 },
  { id: 'preview-green', name: 'Rita', avatarId: 'avatar_tycoon', level: 1, color: 'green', isBot: true, tokens: [13, 21, -1, -1], captured: 0, connected: true, timeouts: 0 },
  { id: 'preview-yellow', name: 'Theo', avatarId: 'avatar_roller', level: 1, color: 'yellow', isBot: true, tokens: [26, 34, -1, -1], captured: 0, connected: true, timeouts: 0 },
  { id: 'preview-blue', name: 'Marco', avatarId: 'avatar_duchess', level: 1, color: 'blue', isBot: true, tokens: [39, 47, -1, -1], captured: 0, connected: true, timeouts: 0 }
];

const PREVIEW_GAME: GameState = {
  id: 'preview-game',
  roomCode: 'PREVIEW',
  tierId: 'fremont',
  entry: 0,
  pot: 0,
  players: PREVIEW_PLAYERS,
  turnColor: 'red',
  phase: 'roll',
  dice: null,
  rollSeq: 0,
  legalMoves: [],
  turnDeadline: 0,
  consecutiveSixes: 0,
  message: null,
  winnerId: null,
  quick: false,
  private: true,
  fair: { algorithm: 'preview', serverSeedHash: '', clientSeed: null, playerSeeds: 0, rollCount: 0 },
  createdAt: 0
};

function ItemPreview({ item }: { item: StoreItem }) {
  if (item.type === 'avatar') {
    return (
      <div className="item-preview preview-avatar">
        <img src={avatarImage(item.id)} alt="" loading="lazy" draggable={false} />
        <span className="preview-shade" aria-hidden="true" />
      </div>
    );
  }
  if (item.type === 'dice') {
    return (
      <div className="item-preview preview-dice">
        <span className="dice-pedestal" aria-hidden="true" />
        <Dice value={5} styleId={item.id} size="lg" />
      </div>
    );
  }
  return (
    <div className="item-preview preview-board">
      <BoardSwatch swatch={item.swatch} boardId={item.id} size={86} />
    </div>
  );
}

/** Large, full-size item art used in the preview and confirmation dialogs. */
function FullItemPreview({ item }: { item: StoreItem }) {
  const { t } = useI18n();
  if (item.type === 'avatar') {
    return (
      <div className="full-preview-avatar">
        <img src={avatarImage(item.id)} alt={t('{item} portrait', { item: t(item.name) })} draggable={false} />
      </div>
    );
  }
  if (item.type === 'dice') {
    return (
      <div className="full-preview-dice">
        <Dice value={5} styleId={item.id} size="xl" />
        <div className="dice-demo-faces" aria-hidden="true">
          {[1, 3, 6].map((face) => (
            <Dice key={face} value={face} styleId={item.id} size="md" popKey={face} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="full-preview-board" aria-hidden="true">
      <Board
        game={PREVIEW_GAME}
        boardId={item.id}
        localPlayerId="preview-red"
        perspectiveColor="red"
        interactive={false}
        onMove={() => undefined}
        preview
      />
    </div>
  );
}

export function StoreScreen({
  profile,
  tab,
  onTabChange,
  onProfileChange,
  onToast,
  onOpenProfile,
  onOpenWheel
}: StoreScreenProps) {
  const { t } = useI18n();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<StoreItem | null>(null);
  const [confirmItem, setConfirmItem] = useState<StoreItem | null>(null);
  const [buyBusy, setBuyBusy] = useState(false);
  const [buyError, setBuyError] = useState('');

  // The Coin Shop tab exists only while payments are switched on.
  const activeTab: StoreTab = PAYMENTS_ENABLED ? tab : tab === 'coins' ? 'boards' : tab;
  const shopTab = activeTab === 'coins' ? null : activeTab;
  const itemType = shopTab ? TAB_TO_TYPE[shopTab] : null;
  const items = itemType
    ? STORE_ITEMS.filter(
        (item) =>
          item.type === itemType &&
          (PAYMENTS_ENABLED || !item.vaultOnly || profile.owned.includes(item.id))
      ).sort(
        (a, b) =>
          (RARITY_ORDER[a.rarity] ?? 0) - (RARITY_ORDER[b.rarity] ?? 0) ||
          a.priceChips - b.priceChips
      )
    : [];

  const equipItem = async (item: StoreItem) => {
    if (busyId) return;
    setBusyId(item.id);
    try {
      const res = await api<{ profile: Profile }>('/api/profile/equip', {
        method: 'POST',
        body: { slot: item.type, itemId: item.id }
      });
      onProfileChange(res.profile);
      onToast(t('{item} equipped.', { item: t(item.name) }), 'success');
    } catch (error) {
      onToast(t(errorText(error)), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const confirmBuy = async () => {
    if (!confirmItem || buyBusy) return;
    setBuyBusy(true);
    setBuyError('');
    const name = confirmItem.name;
    try {
      const res = await api<{ profile: Profile }>('/api/store/buy', {
        method: 'POST',
        body: { itemId: confirmItem.id }
      });
      onProfileChange(res.profile);
      setConfirmItem(null);
      onToast(t('{item} is yours and equipped.', { item: t(name) }), 'success');
      playSound('coin');
    } catch (error) {
      setBuyError(errorText(error));
    } finally {
      setBuyBusy(false);
    }
  };

  const handleItemClick = (item: StoreItem) => {
    if (busyId) return;
    const access = hasItemAccess(profile, item);
    const equipped = profile.equipped[item.type] === item.id;
    if (equipped) return;
    if (access) {
      void equipItem(item);
      return;
    }
    if (PAYMENTS_ENABLED && item.vaultOnly && !profile.vaultUnlocked) {
      onTabChange('coins');
      onToast(t('Buy any chip pack to open the Lotus Garden collection.'), 'info');
      return;
    }
    if (item.unlockLevel) {
      onToast(
        t('Reach level {level} to unlock {item}.', { level: item.unlockLevel, item: t(item.name) }),
        'info'
      );
      return;
    }
    if (profile.chips < item.priceChips) {
      onToast(t(PAYMENTS_ENABLED ? 'Not enough chips. Pick a chip pack to top up your stack.' : 'Not enough chips.'), 'info');
      return;
    }
    setBuyError('');
    setConfirmItem(item);
  };

  const openConfirm = (item: StoreItem) => setConfirmItem(item);

  const renderItemAction = (item: StoreItem) => {
    const access = hasItemAccess(profile, item);
    const equipped = profile.equipped[item.type] === item.id;
    const busy = busyId === item.id;
    const vaultClosed = Boolean(PAYMENTS_ENABLED && item.vaultOnly && !profile.vaultUnlocked && !access);

    if (equipped) {
      return (
        <button type="button" className="btn item-action action-equipped" disabled>
          <Check size={15} strokeWidth={2.8} />
          <span>{t('Equipped')}</span>
        </button>
      );
    }
    if (busy) {
      return (
        <button type="button" className="btn item-action action-equipped" disabled>
          <span>{t('Working…')}</span>
        </button>
      );
    }
    if (access) {
      return (
        <button type="button" className="btn item-action action-equip" onClick={() => handleItemClick(item)}>
          <Check size={15} />
          <span>{t('Equip')}</span>
        </button>
      );
    }
    if (vaultClosed) {
      return (
        <button type="button" className="btn item-action action-vault" onClick={() => handleItemClick(item)}>
          <Gem size={15} />
          <span>{t('Unlock Lotus Garden')}</span>
        </button>
      );
    }
    if (item.unlockLevel) {
      return (
        <button type="button" className="btn item-action action-locked" disabled>
          <Lock size={14} />
          <span>{t('Level {level}', { level: item.unlockLevel })}</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        className="btn item-action action-buy"
        onClick={() => {
          if (profile.chips < item.priceChips) {
            onToast(t(PAYMENTS_ENABLED ? 'Not enough chips. Pick a chip pack to top up your stack.' : 'Not enough chips.'), 'info');
            return;
          }
          openConfirm(item);
        }}
      >
        <ChipIcon size={15} />
        <span>{formatChips(item.priceChips)}</span>
      </button>
    );
  };

  return (
    <div className="screen store-screen">
      <TopBar
        profile={profile}
        onChips={PAYMENTS_ENABLED ? () => onTabChange('coins') : undefined}
        onProfile={onOpenProfile}
        showAvatar={false}
      />

      <div className="screen-body store-body">
        <div className="section-heading store-heading">
          <div>
            <span className="kicker">{t('THE BOUTIQUE')}</span>
            <h1>{t('Style your table.')}</h1>
          </div>
          {PAYMENTS_ENABLED ? (
            <span className={`vault-chip ${profile.vaultUnlocked ? 'vault-chip-open' : ''}`}>
              <Gem size={12} /> {profile.vaultUnlocked ? t('Lotus Garden open') : t('Lotus Garden locked')}
            </span>
          ) : null}
        </div>

        <div className="segment-tabs" role="tablist" aria-label={t('Shop sections')}>
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activeTab === item.id}
              className={`segment-tab ${activeTab === item.id ? 'segment-tab-active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </div>

        {PAYMENTS_ENABLED && activeTab === 'coins' ? (
          <CoinShopScreen
            profile={profile}
            onProfileChange={onProfileChange}
            onToast={onToast}
            onOpenBoards={() => onTabChange('boards')}
            onOpenWheel={onOpenWheel}
          />
        ) : shopTab ? (
          <div className="items-panel">
            <div className="items-intro">
              <div>
                <span className="kicker">{t(TAB_INTRO[shopTab].kicker)}</span>
                <h2>{t(TAB_INTRO[shopTab].title)}</h2>
                <p>{t(TAB_INTRO[shopTab].note)}</p>
              </div>
            </div>
            <div className="item-grid">
              {items.map((item) => {
                const access = hasItemAccess(profile, item);
                const equipped = profile.equipped[item.type] === item.id;
                const lockedLook =
                  !access &&
                  (Boolean(item.unlockLevel) ||
                    (PAYMENTS_ENABLED && Boolean(item.vaultOnly && !profile.vaultUnlocked)));
                return (
                  <article
                    key={item.id}
                    className={`item-card rarity-${raritySlug(item.rarity)} ${
                      equipped ? 'item-equipped' : ''
                    } ${lockedLook ? 'item-locked' : ''}`}
                  >
                    <div className="item-preview-wrap">
                      <button
                        type="button"
                        className="item-preview-open"
                        onClick={() => setPreviewItem(item)}
                        aria-label={t('Preview {item} in full', { item: t(item.name) })}
                      >
                        <ItemPreview item={item} />
                        <span className="preview-open-tag" aria-hidden="true">
                          <Eye size={12} /> {t('Preview')}
                        </span>
                      </button>
                      <span className={`rarity-tag rarity-tag-${raritySlug(item.rarity)}`}>{t(item.rarity)}</span>
                      {PAYMENTS_ENABLED && item.vaultOnly ? (
                        <span className="vault-ribbon">
                          <Gem size={11} /> {t('Limited')}
                        </span>
                      ) : null}
                      {equipped ? (
                        <span className="equipped-dot" title={t('Equipped')}>
                          <Check size={12} strokeWidth={3} />
                        </span>
                      ) : null}
                    </div>
                    <div className="item-info">
                      <h3>{t(item.name)}</h3>
                      <p>{t(item.description)}</p>
                      {renderItemAction(item)}
                    </div>
                  </article>
                );
              })}
            </div>
            {PAYMENTS_ENABLED && !profile.vaultUnlocked ? (
              <button type="button" className="vault-inline-link" onClick={() => handleVaultTeaser(onTabChange, onToast)}>
                <Gem size={14} /> {t('How do I open the Lotus Garden?')}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {previewItem ? (
        <Modal onClose={() => setPreviewItem(null)} className="item-preview-modal" ariaLabel={t(previewItem.name)}>
          <button
            type="button"
            className="modal-x"
            onClick={() => setPreviewItem(null)}
            aria-label={t('Close preview')}
          >
            <X size={19} />
          </button>
          <span className="modal-kicker">{t('FULL PREVIEW')}</span>
          <h2>{t(previewItem.name)}</h2>
          <p className="preview-meta">
            {t(previewItem.rarity)} · {previewItem.type === 'board' ? t('Board') : previewItem.type === 'dice' ? t('Dice') : t('Avatar')}
          </p>
          <div className="full-preview-stage">
            <FullItemPreview item={previewItem} />
          </div>
          <p className="confirm-desc">{t(previewItem.description)}</p>
          {(() => {
            const access = hasItemAccess(profile, previewItem);
            const equipped = profile.equipped[previewItem.type] === previewItem.id;
            const vaultClosed = Boolean(PAYMENTS_ENABLED && previewItem.vaultOnly && !profile.vaultUnlocked && !access);
            const closeThenAct = () => {
              const chosen = previewItem;
              setPreviewItem(null);
              handleItemClick(chosen);
            };
            return (
              <>
                <div className="order-summary">
                  <div>
                    <span>{t('Status')}</span>
                    <span>
                      {equipped
                        ? t('Equipped')
                        : access
                          ? t('Owned')
                          : previewItem.unlockLevel
                            ? t('Unlocks at level {level}', { level: previewItem.unlockLevel })
                            : vaultClosed
                              ? t('Lotus Garden pack needed')
                              : t('{chips} chips', { chips: formatChips(previewItem.priceChips) })}
                    </span>
                  </div>
                  {!access && previewItem.priceChips > 0 ? (
                    <div>
                      <span>{t('Your balance')}</span>
                      <span>
                        <ChipIcon size={14} /> {t('{chips} chips', { chips: formatChips(profile.chips) })}
                      </span>
                    </div>
                  ) : null}
                </div>
                {equipped ? (
                  <button type="button" className="btn btn-secondary btn-block" disabled>
                    <Check size={16} /> {t('Equipped')}
                  </button>
                ) : access ? (
                  <button type="button" className="btn btn-gold btn-block btn-lg" onClick={closeThenAct}>
                    <Check size={16} /> {t('Equip now')}
                  </button>
                ) : vaultClosed ? (
                  <button type="button" className="btn btn-gold btn-block btn-lg" onClick={closeThenAct}>
                    <Gem size={16} /> {t('Unlock the Lotus Garden')}
                  </button>
                ) : previewItem.unlockLevel ? (
                  <button type="button" className="btn btn-secondary btn-block" disabled>
                    <Lock size={15} /> {t('Reach level {level} to unlock', { level: previewItem.unlockLevel })}
                  </button>
                ) : (
                  <button type="button" className="btn btn-gold btn-block btn-lg" onClick={closeThenAct}>
                    <ChipIcon size={16} /> {t('Unlock for {chips} chips', { chips: formatChips(previewItem.priceChips) })}
                  </button>
                )}
              </>
            );
          })()}
          <button type="button" className="btn btn-ghost btn-block" onClick={() => setPreviewItem(null)}>
            {t('Back to shop')}
          </button>
        </Modal>
      ) : null}

      {confirmItem ? (
        <Modal
          onClose={() => {
            if (!buyBusy) setConfirmItem(null);
          }}
          dismissable={!buyBusy}
          className="confirm-modal"
          ariaLabel={t(confirmItem.name)}
        >
          <button
            type="button"
            className="modal-x"
            onClick={() => setConfirmItem(null)}
            disabled={buyBusy}
            aria-label={t('Close')}
          >
            <X size={19} />
          </button>
          <span className="modal-kicker">{t('UNLOCK STYLE')}</span>
          <div className="confirm-preview confirm-preview-full">
            <FullItemPreview item={confirmItem} />
          </div>
          <h2>{t(confirmItem.name)}</h2>
          <p className="confirm-desc">{t(confirmItem.description)}</p>
          <div className="order-summary">
            <div>
              <span>{t('Price')}</span>
              <span>
                <ChipIcon size={14} /> {t('{chips} chips', { chips: formatChips(confirmItem.priceChips) })}
              </span>
            </div>
            <div>
              <span>{t('Balance after')}</span>
              <span>
                {t('{chips} chips', { chips: formatChips(profile.chips - confirmItem.priceChips) })}
              </span>
            </div>
          </div>
          {buyError ? (
            <p className="form-error" role="alert">
              {t(buyError)}
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn-gold btn-block btn-lg"
            disabled={buyBusy}
            onClick={() => void confirmBuy()}
          >
            {buyBusy
              ? t('Unlocking…')
              : t('Unlock for {chips} chips', { chips: formatChips(confirmItem.priceChips) })}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            disabled={buyBusy}
            onClick={() => setConfirmItem(null)}
          >
            {t('Not now')}
          </button>
        </Modal>
      ) : null}
    </div>
  );
}

function handleVaultTeaser(onTabChange: (tab: StoreTab) => void, onToast: (text: string, tone?: ToastTone) => void) {
  onToast(t('The Lotus Garden opens after any chip purchase. Lotus Garden access cannot be earned by playing.'), 'info');
  onTabChange('coins');
}
