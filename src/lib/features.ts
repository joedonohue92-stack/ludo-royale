/**
 * Payments switch.
 *
 * v1 launches without paid chips. While this is false, the Coin Shop tab, chip
 * packs, Vault promotions and paid Mega Wheel offers stay hidden. Their screens,
 * text and styles stay in the code, and the server keeps the Vault and checkout
 * logic.
 *
 * When real payments are ready (Apple In-App Purchase, Google Play Billing or a
 * hosted web checkout), connect the checkout calls to the payment provider and
 * set this to true to turn the Coin Shop and the other purchases back on. Test
 * checkout stays off in production until then.
 */
export const PAYMENTS_ENABLED = false;
