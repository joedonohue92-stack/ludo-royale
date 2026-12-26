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
import { api } from '../lib/api';
import { playSound } from '../lib/sound';
import type { StoreTab, ToastTone } from '../types';
import { BoardSwatch, ChipIcon, Dice, Modal, TopBar } from '../components/ui';
import { Board } from '../components/Board';
import { CoinShopScreen } from './CoinShopScreen';
import type { WheelShowMode } from '../components/WheelShow';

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
  { id: 'coins', label: 'Coins' },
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
  if (item.type === 'avatar') {
    return (
      <div className="full-preview-avatar">
        <img src={avatarImage(item.id)} alt={`${item.name} portrait`} draggable={false} />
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
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<StoreItem | null>(null);
  const [confirmItem, setConfirmItem] = useState<StoreItem | null>(null);
  const [buyBusy, setBuyBusy] = useState(false);
  const [buyError, setBuyError] = useState('');

  const itemType = tab === 'coins' ? null : TAB_TO_TYPE[tab];
  const items = itemType
    ? STORE_ITEMS.filter((item) => item.type === itemType).sort(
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
      onToast(`${item.name} equipped.`, 'success');
    } catch (error) {
      onToast(errorText(error), 'error');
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
      onToast(`${name} is yours and equipped.`, 'success');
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
    if (item.vaultOnly && !profile.vaultUnlocked) {
      onTabChange('coins');
      onToast('Buy any chip pack to open the Vault collection.', 'info');
      return;
    }
    if (item.unlockLevel) {
      onToast(`Reach level ${item.unlockLevel} to unlock ${item.name}.`, 'info');
      return;
    }
    if (profile.chips < item.priceChips) {
      onToast('Not enough chips. Pick a chip pack to top up your stack.', 'info');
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
    const vaultClosed = Boolean(item.vaultOnly && !profile.vaultUnlocked && !access);

    if (equipped) {
      return (
        <button type="button" className="btn item-action action-equipped" disabled>
          <Check size={15} strokeWidth={2.8} />
          <span>Equipped</span>
        </button>
      );
    }
    if (busy) {
      return (
        <button type="button" className="btn item-action action-equipped" disabled>
          <span>Working…</span>
        </button>
      );
    }
    if (access) {
      return (
        <button type="button" className="btn item-action action-equip" onClick={() => handleItemClick(item)}>
          <Check size={15} />
          <span>Equip</span>
        </button>
      );
    }
    if (vaultClosed) {
      return (
        <button type="button" className="btn item-action action-vault" onClick={() => handleItemClick(item)}>
          <Gem size={15} />
          <span>Unlock Vault</span>
        </button>
      );
    }
    if (item.unlockLevel) {
      return (
        <button type="button" className="btn item-action action-locked" disabled>
          <Lock size={14} />
          <span>Level {item.unlockLevel}</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        className="btn item-action action-buy"
        onClick={() => {
          if (profile.chips < item.priceChips) {
            onToast('Not enough chips. Pick a chip pack to top up your stack.', 'info');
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
        onChips={() => onTabChange('coins')}
        onProfile={onOpenProfile}
        showAvatar={false}
      />

      <div className="screen-body store-body">
        <div className="section-heading store-heading">
          <div>
            <span className="kicker">THE BOUTIQUE</span>
            <h1>Style your table.</h1>
          </div>
          <span className={`vault-chip ${profile.vaultUnlocked ? 'vault-chip-open' : ''}`}>
            <Gem size={12} /> {profile.vaultUnlocked ? 'Vault open' : 'Vault locked'}
          </span>
        </div>

        <div className="segment-tabs" role="tablist" aria-label="Shop sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`segment-tab ${tab === item.id ? 'segment-tab-active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'coins' ? (
          <CoinShopScreen
            profile={profile}
            onProfileChange={onProfileChange}
            onToast={onToast}
            onOpenBoards={() => onTabChange('boards')}
            onOpenWheel={onOpenWheel}
          />
        ) : (
          <div className="items-panel">
            <div className="items-intro">
              <div>
                <span className="kicker">{TAB_INTRO[tab].kicker}</span>
                <h2>{TAB_INTRO[tab].title}</h2>
                <p>{TAB_INTRO[tab].note}</p>
              </div>
            </div>
            <div className="item-grid">
              {items.map((item) => {
                const access = hasItemAccess(profile, item);
                const equipped = profile.equipped[item.type] === item.id;
                const lockedLook =
                  !access && (Boolean(item.unlockLevel) || Boolean(item.vaultOnly && !profile.vaultUnlocked));
                return (
                  <article
                    key={item.id}
                    className={`item-card rarity-${item.rarity.toLowerCase()} ${
                      equipped ? 'item-equipped' : ''
                    } ${lockedLook ? 'item-locked' : ''}`}
                  >
                    <div className="item-preview-wrap">
                      <button
                        type="button"
                        className="item-preview-open"
                        onClick={() => setPreviewItem(item)}
                        aria-label={`Preview ${item.name} in full`}
                      >
                        <ItemPreview item={item} />
                        <span className="preview-open-tag" aria-hidden="true">
                          <Eye size={12} /> Preview
                        </span>
                      </button>
                      <span className={`rarity-tag rarity-tag-${item.rarity.toLowerCase()}`}>{item.rarity}</span>
                      {item.vaultOnly ? (
                        <span className="vault-ribbon">
                          <Gem size={11} /> Limited
                        </span>
                      ) : null}
                      {equipped ? (
                        <span className="equipped-dot" title="Equipped">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      ) : null}
                    </div>
                    <div className="item-info">
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>
                      {renderItemAction(item)}
                    </div>
                  </article>
                );
              })}
            </div>
            {!profile.vaultUnlocked ? (
              <button type="button" className="vault-inline-link" onClick={() => handleVaultTeaser(onTabChange, onToast)}>
                <Gem size={14} /> How do I open the Vault?
              </button>
            ) : null}
          </div>
        )}
      </div>

      {previewItem ? (
        <Modal onClose={() => setPreviewItem(null)} className="item-preview-modal">
          <button
            type="button"
            className="modal-x"
            onClick={() => setPreviewItem(null)}
            aria-label="Close preview"
          >
            <X size={19} />
          </button>
          <span className="modal-kicker">FULL PREVIEW</span>
          <h2>{previewItem.name}</h2>
          <p className="preview-meta">
            {previewItem.rarity} · {previewItem.type === 'board' ? 'Board' : previewItem.type === 'dice' ? 'Dice' : 'Avatar'}
          </p>
          <div className="full-preview-stage">
            <FullItemPreview item={previewItem} />
          </div>
          <p className="confirm-desc">{previewItem.description}</p>
          {(() => {
            const access = hasItemAccess(profile, previewItem);
            const equipped = profile.equipped[previewItem.type] === previewItem.id;
            const vaultClosed = Boolean(previewItem.vaultOnly && !profile.vaultUnlocked && !access);
            const closeThenAct = () => {
              const chosen = previewItem;
              setPreviewItem(null);
              handleItemClick(chosen);
            };
            return (
              <>
                <div className="order-summary">
                  <div>
                    <span>Status</span>
                    <span>
                      {equipped
                        ? 'Equipped'
                        : access
                          ? 'Owned'
                          : previewItem.unlockLevel
                            ? `Unlocks at level ${previewItem.unlockLevel}`
                            : vaultClosed
                              ? 'Vault pack needed'
                              : `${formatChips(previewItem.priceChips)} chips`}
                    </span>
                  </div>
                  {!access && previewItem.priceChips > 0 ? (
                    <div>
                      <span>Your balance</span>
                      <span>
                        <ChipIcon size={14} /> {formatChips(profile.chips)} chips
                      </span>
                    </div>
                  ) : null}
                </div>
                {equipped ? (
                  <button type="button" className="btn btn-secondary btn-block" disabled>
                    <Check size={16} /> Equipped
                  </button>
                ) : access ? (
                  <button type="button" className="btn btn-gold btn-block btn-lg" onClick={closeThenAct}>
                    <Check size={16} /> Equip now
                  </button>
                ) : vaultClosed ? (
                  <button type="button" className="btn btn-gold btn-block btn-lg" onClick={closeThenAct}>
                    <Gem size={16} /> Unlock the Vault
                  </button>
                ) : previewItem.unlockLevel ? (
                  <button type="button" className="btn btn-secondary btn-block" disabled>
                    <Lock size={15} /> Reach level {previewItem.unlockLevel} to unlock
                  </button>
                ) : (
                  <button type="button" className="btn btn-gold btn-block btn-lg" onClick={closeThenAct}>
                    <ChipIcon size={16} /> Unlock for {formatChips(previewItem.priceChips)} chips
                  </button>
                )}
              </>
            );
          })()}
          <button type="button" className="btn btn-ghost btn-block" onClick={() => setPreviewItem(null)}>
            Back to shop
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
        >
          <button
            type="button"
            className="modal-x"
            onClick={() => setConfirmItem(null)}
            disabled={buyBusy}
            aria-label="Close"
          >
            <X size={19} />
          </button>
          <span className="modal-kicker">UNLOCK STYLE</span>
          <div className="confirm-preview confirm-preview-full">
            <FullItemPreview item={confirmItem} />
          </div>
          <h2>{confirmItem.name}</h2>
          <p className="confirm-desc">{confirmItem.description}</p>
          <div className="order-summary">
            <div>
              <span>Price</span>
              <span>
                <ChipIcon size={14} /> {formatChips(confirmItem.priceChips)} chips
              </span>
            </div>
            <div>
              <span>Balance after</span>
              <span>{formatChips(profile.chips - confirmItem.priceChips)} chips</span>
            </div>
          </div>
          {buyError ? (
            <p className="form-error" role="alert">
              {buyError}
            </p>
          ) : null}
          <button
            type="button"
            className="btn btn-gold btn-block btn-lg"
            disabled={buyBusy}
            onClick={() => void confirmBuy()}
          >
            {buyBusy ? 'Unlocking…' : `Unlock for ${formatChips(confirmItem.priceChips)} chips`}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-block"
            disabled={buyBusy}
            onClick={() => setConfirmItem(null)}
          >
            Not now
          </button>
        </Modal>
      ) : null}
    </div>
  );
}

function handleVaultTeaser(onTabChange: (tab: StoreTab) => void, onToast: (text: string, tone?: ToastTone) => void) {
  onToast('The Vault opens after any chip purchase. Vault access cannot be earned by playing.', 'info');
  onTabChange('coins');
}
