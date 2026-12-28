import type { Dict } from '../types';
import app from './app';
import home from './home';
import rewards from './rewards';
import game from './game';
import profile from './profile';
import room from './room';
import shared from './shared';
import server from './server';
import common from './common';
import { PASSWORD_RESET_DICTS } from '../passwordReset';
import { EMAIL_VERIFICATION_DICTS } from '../emailVerification';
import { ONLINE_DICTS } from '../online';

/** All fragments merged. Common words win on conflicts. */
const merged: Dict = {
  ...shared,
  ...app,
  ...home,
  ...rewards,
  ...game,
  ...profile,
  ...room,
  ...server,
  ...common,
  ...PASSWORD_RESET_DICTS.gu,
  ...EMAIL_VERIFICATION_DICTS.gu,
  ...ONLINE_DICTS.gu
};

export default merged;
