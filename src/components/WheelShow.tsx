import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, X } from 'lucide-react';
import {
  DAILY_WHEEL_SEGMENTS,
  MEGA_SPIN_PACK,
  MEGA_WHEEL_MULTIPLIER,
  WHEEL_SPIN_MS,
  WHEEL_SPIN_TURNS,
  formatChips,
  megaSpinPrize
} from '../../shared/catalog';
import { formatLocalPrice, savedCurrency } from '../../shared/currency';
import type { Profile } from '../../shared/types';
import { api, newRequestId } from '../lib/api';
import { PAYMENTS_ENABLED } from '../lib/features';
import { useI18n } from '../i18n';
import { playSound } from '../lib/sound';
import { ChipIcon } from './ui';

export type WheelShowMode = 'daily' | 'mega' | 'offer';

interface WheelShowProps {
  profile: Profile;
  initialMode: WheelShowMode;
  onProfileChange: (profile: Profile) => void;
  onClose: () => void;
}

interface WheelResponse {
  profile: Profile;
  segmentIndex: number;
  prize: number;
  label: string;
}

type Phase = 'ready' | 'spinning' | 'won' | 'offer';

export const SEGMENT_ANGLE = 360 / DAILY_WHEEL_SEGMENTS.length;
export const WHEEL_GRADIENT = `conic-gradient(${DAILY_WHEEL_SEGMENTS.map(
  (segment, index) =>
    `${segment.color} ${index * SEGMENT_ANGLE}deg ${(index + 1) * SEGMENT_ANGLE}deg`
).join(', ')})`;

/** Prize odds grouped by prize, so repeated prize slices show one line. */
export const WHEEL_ODDS: { chips: number; weight: number }[] = [];
for (const segment of DAILY_WHEEL_SEGMENTS) {
  const entry = WHEEL_ODDS.find((odd) => odd.chips === segment.chips);
  if (entry) entry.weight += segment.weight;
  else WHEEL_ODDS.push({ chips: segment.chips, weight: segment.weight });
}
WHEEL_ODDS.sort((a, b) => a.chips - b.chips);

/** Labels drawn on the wheel: Mega spins show the multiplied prize. */
function wheelSegments(mega: boolean) {
  return DAILY_WHEEL_SEGMENTS.map((segment) => {
    const chips = mega ? megaSpinPrize(segment.chips) : segment.chips;
    return { ...segment, chips, label: formatChips(chips) };
  });
}
const DAILY_SEGMENTS = wheelSegments(false);
const MEGA_SEGMENTS = wheelSegments(true);
const MEGA_MIN_PRIZE = Math.min(...MEGA_SEGMENTS.map((segment) => segment.chips));
const MEGA_MAX_PRIZE = Math.max(...MEGA_SEGMENTS.map((segment) => segment.chips));

/* The big wheel show: long spin with a slow, teasing stop. */
const REVEAL_MS = WHEEL_SPIN_MS + 500;
const RIM_BULBS = Array.from({ length: 24 }, (_, index) => index);
const GLITTER = Array.from({ length: 16 }, (_, index) => ({
  left: `${((index * 37 + 9) % 92) + 3}%`,
  top: `${((index * 53 + 11) % 86) + 4}%`,
  delay: `${((index * 7) % 10) * 0.24}s`,
  size: 5 + ((index * 3) % 8)
}));

/** Miss Vega: the show host who spins the big wheel. */
const HOST_FEATHER_ANGLES = [-80, -64, -48, -32, -16, 0, 16, 32, 48, 64, 80];
const HOST_FEATHER_RY = [22, 25, 28, 30, 31, 32, 31, 30, 28, 25, 22];
const HOST_FEATHER_FILLS = [
  'url(#hostFeatherGold)',
  'url(#hostFeatherPink)',
  'url(#hostFeatherViolet)',
  'url(#hostFeatherPink)',
  'url(#hostFeatherGold)',
  'url(#hostFeatherViolet)'
];
const HOST_FEATHER_BASE_Y = 76;
const HOST_FEATHER_PIVOT_Y = 80;

function WheelHost({ spinning, won }: { spinning: boolean; won: boolean }) {
  return (
    <div
      className={`wheel-show-host ${spinning ? 'host-spinning' : ''} ${won ? 'host-won' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 180 300" className="wheel-show-host-svg" role="presentation">
        <defs>
          <linearGradient id="hostSkin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe7d1" />
            <stop offset="0.55" stopColor="#fbc6a2" />
            <stop offset="1" stopColor="#ef9f78" />
          </linearGradient>
          <radialGradient id="hostSkinGlow" cx="0.5" cy="0.3" r="0.62">
            <stop offset="0" stopColor="#fff3e6" stopOpacity="0.85" />
            <stop offset="0.55" stopColor="#ffe6cf" stopOpacity="0.25" />
            <stop offset="1" stopColor="#ffe6cf" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hostBlush" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ff5f92" stopOpacity="0.5" />
            <stop offset="0.65" stopColor="#ff7aa3" stopOpacity="0.26" />
            <stop offset="1" stopColor="#ff7aa3" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hostHair" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6a2136" />
            <stop offset="0.5" stopColor="#43101f" />
            <stop offset="1" stopColor="#22060e" />
          </linearGradient>
          <linearGradient id="hostHairShine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffa3c2" />
            <stop offset="1" stopColor="#c25578" />
          </linearGradient>
          <linearGradient id="hostDress" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff6db6" />
            <stop offset="0.5" stopColor="#d11d84" />
            <stop offset="1" stopColor="#7a1288" />
          </linearGradient>
          <linearGradient id="hostSkirt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9a45f2" />
            <stop offset="0.55" stopColor="#6a1cd0" />
            <stop offset="1" stopColor="#32097a" />
          </linearGradient>
          <linearGradient id="hostGlove" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.6" stopColor="#f6e9ff" />
            <stop offset="1" stopColor="#d9c2f5" />
          </linearGradient>
          <linearGradient id="hostGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff4c9" />
            <stop offset="0.5" stopColor="#ffd166" />
            <stop offset="1" stopColor="#c98a2a" />
          </linearGradient>
          <linearGradient id="hostLip" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff5c97" />
            <stop offset="0.55" stopColor="#e32a6c" />
            <stop offset="1" stopColor="#b0164c" />
          </linearGradient>
          <linearGradient id="hostEyeWhite" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#f3e3ee" />
          </linearGradient>
          <radialGradient id="hostIris" cx="0.5" cy="0.42" r="0.62">
            <stop offset="0" stopColor="#9ff6e4" />
            <stop offset="0.45" stopColor="#2cc6a2" />
            <stop offset="0.82" stopColor="#12806e" />
            <stop offset="1" stopColor="#0a4b42" />
          </radialGradient>
          <linearGradient id="hostShadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b04fe8" />
            <stop offset="1" stopColor="#ff5fa8" />
          </linearGradient>
          <linearGradient id="hostGem" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd6f1" />
            <stop offset="0.45" stopColor="#ff4db0" />
            <stop offset="1" stopColor="#8b2be0" />
          </linearGradient>
          <radialGradient id="hostStarGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff6cf" stopOpacity="0.95" />
            <stop offset="0.5" stopColor="#ffd166" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hostFeatherGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff3c4" />
            <stop offset="1" stopColor="#eea436" />
          </linearGradient>
          <linearGradient id="hostFeatherPink" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd1ec" />
            <stop offset="1" stopColor="#e83e9c" />
          </linearGradient>
          <linearGradient id="hostFeatherViolet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e6c8ff" />
            <stop offset="1" stopColor="#8b3ee8" />
          </linearGradient>
        </defs>

        {/* Feather headdress fan */}
        <g className="host-fan">
          {HOST_FEATHER_ANGLES.map((angle, index) => {
            const ry = HOST_FEATHER_RY[index];
            const cy = HOST_FEATHER_BASE_Y - ry;
            return (
              <g key={angle} transform={`rotate(${angle} 90 ${HOST_FEATHER_PIVOT_Y})`}>
                <ellipse
                  cx="90"
                  cy={cy}
                  rx="5.8"
                  ry={ry}
                  fill={HOST_FEATHER_FILLS[Math.abs(index - 5) % 6]}
                />
                <path
                  d={`M90 70 L90 ${HOST_FEATHER_BASE_Y - ry * 1.72}`}
                  stroke="#fff8e2"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  opacity="0.65"
                />
                <circle cx="90" cy={HOST_FEATHER_BASE_Y - ry * 1.86} r="1.7" fill="#fffbe6" opacity="0.95" />
                <circle cx="90" cy={HOST_FEATHER_BASE_Y} r="2.4" fill="#ffe08f" stroke="#fff8e2" strokeWidth="0.6" />
              </g>
            );
          })}
        </g>

        {/* Hair behind the head, falling slim past the shoulders */}
        <path
          d="M73 82 C68 62 77 49 90 49 C103 49 112 62 107 82 C114 94 118 112 115 132 C113.4 143 109 148 105 147 C107.4 130 106 110 100 96 L80 96 C74 110 72.6 130 75 147 C71 148 66.6 143 65 132 C62 112 66 94 73 82 Z"
          fill="url(#hostHair)"
        />

        {/* Long slim legs and gold heels */}
        <g className="host-legs">
          <path
            d="M79.5 226 C78.4 240 79.8 250 82.2 260 C81.2 268 81.8 274 83.6 282 L87 282 C88.6 274 89.2 268 87.8 260 C89.6 250 90 240 88.6 228 Z"
            fill="url(#hostSkin)"
          />
          <path
            d="M100.5 226 C101.6 240 100.2 250 97.8 260 C98.8 268 98.2 274 96.4 282 L93 282 C91.4 274 90.8 268 92.2 260 C90.4 250 90 240 91.4 228 Z"
            fill="url(#hostSkin)"
          />
          <path d="M85.2 232 C84.6 244 85 254 85.8 262" fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.28" />
          <path d="M94.8 232 C95.4 244 95 254 94.2 262" fill="none" stroke="#ffffff" strokeWidth="0.9" strokeLinecap="round" opacity="0.28" />
          <path d="M83.2 280 L87 280 L87.4 287 L86.2 295 L84.8 295 L84.6 288 L79.2 291.6 L78 290.4 L82 284 Z" fill="url(#hostGold)" />
          <path d="M96.8 280 L93 280 L92.6 287 L93.8 295 L95.2 295 L95.4 288 L100.8 291.6 L102 290.4 L98 284 Z" fill="url(#hostGold)" />
          <circle cx="81" cy="289.6" r="0.9" fill="#fff8e2" opacity="0.9" />
          <circle cx="99" cy="289.6" r="0.9" fill="#fff8e2" opacity="0.9" />
        </g>

        {/* Petal skirt with a gold hem */}
        <path
          d="M76 190 Q90 195 104 190 L126 228 Q120 236 112 233.6 Q106 243 98 238 Q90 247 82 238 Q74 243 68 233.6 Q60 236 54 228 Z"
          fill="url(#hostSkirt)"
        />
        <path d="M84 193 Q79 212 68 232 Q77 238 84 220 Z" fill="#b06bff" opacity="0.32" />
        <path d="M96 193 Q101 212 112 232 Q103 238 96 220 Z" fill="#b06bff" opacity="0.32" />
        <path d="M90 196 L90 240" fill="none" stroke="#c79bff" strokeWidth="0.9" opacity="0.4" />
        <path d="M54 228 Q90 242 126 228" fill="none" stroke="url(#hostGold)" strokeWidth="1.5" strokeLinecap="round" opacity="0.9" />
        <g fill="#ffe08f">
          <circle cx="70" cy="222" r="1.2" />
          <circle cx="104" cy="218" r="1.2" />
          <circle cx="88" cy="232" r="1.3" />
          <circle cx="112" cy="229" r="1" />
          <circle cx="62" cy="228" r="1" />
          <circle cx="78" cy="208" r="0.9" />
          <circle cx="99" cy="204" r="0.9" />
        </g>

        {/* Slender neck, necklace and sloped shoulders */}
        <path
          d="M85 98 L84.4 117 C84.2 120.6 85.6 122.8 90 124.4 C94.4 122.8 95.8 120.6 95.6 117 L95 98 Z"
          fill="url(#hostSkin)"
        />
        <path d="M85.8 104.5 Q90 108.4 94.2 104.5 L94.2 107.6 Q90 111 85.8 107.6 Z" fill="#d98e6c" opacity="0.45" />
        <path
          d="M84.6 117 C80 120.6 74 124.4 70.5 128 C69 129.6 69.6 132.2 71.6 134.2 L78 141 L102 141 L108.4 134.2 C110.4 132.2 111 129.6 109.5 128 C106 124.4 100 120.6 95.4 117 Z"
          fill="url(#hostSkin)"
        />
        <path
          d="M80 126.2 Q85.6 128.6 88.6 127.2 M100 126.2 Q94.4 128.6 91.4 127.2"
          fill="none"
          stroke="#dc9272"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.6"
        />
        <path d="M84.8 118.6 Q90 123.4 95.2 118.6" fill="none" stroke="url(#hostGold)" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="90" cy="122.6" r="1.6" fill="url(#hostGem)" stroke="#fff3c4" strokeWidth="0.5" />

        {/* Slim corset bodice */}
        <path
          d="M70.6 130.2 C74.6 133 78 135.2 80.2 137.6 C82.4 133.6 86 132.4 87.6 136.2 C88.3 137.8 89.2 138.6 90 138.6 C90.8 138.6 91.7 137.8 92.4 136.2 C94 132.4 97.6 133.6 99.8 137.6 C102 135.2 105.4 133 109.4 130.2 C107.4 137 104.6 143 103 148 C101 153 100 156 99.4 160 C98.6 165 99 171 100.2 175 C101.6 179 103.6 182.6 105 186 L75 186 C76.4 182.6 78.4 179 79.8 175 C81 171 81.4 165 80.6 160 C80 156 79 153 77 148 C75.4 143 72.6 137 70.6 130.2 Z"
          fill="url(#hostDress)"
        />
        <path
          d="M84.2 143 Q83 157 85.2 177 M95.8 143 Q97 157 94.8 177 M90 142 L90 182"
          fill="none"
          stroke="#ffffff"
          strokeWidth="0.7"
          opacity="0.22"
          strokeLinecap="round"
        />
        <path
          d="M70.6 130.2 C74.6 133 78 135.2 80.2 137.6 C82.4 133.6 86 132.4 87.6 136.2 C88.3 137.8 89.2 138.6 90 138.6 C90.8 138.6 91.7 137.8 92.4 136.2 C94 132.4 97.6 133.6 99.8 137.6 C102 135.2 105.4 133 109.4 130.2"
          fill="none"
          stroke="url(#hostGold)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g fill="#ffe9a8">
          <circle cx="78.4" cy="146" r="1" />
          <circle cx="82" cy="156" r="0.9" />
          <circle cx="98" cy="151" r="0.9" />
          <circle cx="96.4" cy="168" r="0.8" />
          <circle cx="85" cy="170" r="0.8" />
          <circle cx="90" cy="147" r="0.9" />
        </g>
        <g fill="#ffd1ec">
          <circle cx="77.6" cy="139.4" r="0.9" />
          <circle cx="102.4" cy="139.4" r="0.9" />
          <circle cx="90.4" cy="163" r="0.8" />
        </g>

        {/* Gold belt and gem */}
        <path d="M75.2 184.4 Q90 190.2 104.8 184.4 L104.2 190.4 Q90 196.4 75.8 190.4 Z" fill="url(#hostGold)" />
        <path d="M90 183.2 L94.4 189.6 L90 196.4 L85.6 189.6 Z" fill="url(#hostGem)" stroke="#fff3c4" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="90" cy="189.4" r="1.3" fill="#fff8e2" opacity="0.85" />

        {/* Left arm: slim upper arm and opera glove, hand on hip */}
        <g className="host-arm-left">
          <path d="M72.6 132.4 Q61.4 141 56.4 155.6" fill="none" stroke="url(#hostSkin)" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M56.4 152 Q53.4 158.4 57.4 164.4 Q64.2 173.6 72.6 180.4" fill="none" stroke="url(#hostGlove)" strokeWidth="5.4" strokeLinecap="round" />
          <path d="M53.6 152.6 Q56.6 150 59.4 151.6" fill="none" stroke="url(#hostGold)" strokeWidth="1.7" strokeLinecap="round" />
          <ellipse cx="76.4" cy="184.2" rx="3.6" ry="2.9" fill="#f3e6ff" transform="rotate(24 76.4 184.2)" />
          <path d="M74.6 186.6 Q77.6 187.6 79.8 185.6" fill="none" stroke="#c9b0e6" strokeWidth="0.7" strokeLinecap="round" />
        </g>

        {/* Right arm: raised with the star wand */}
        <g className="host-arm-right">
          <path d="M107.4 132.4 Q119.4 137.6 123.6 148" fill="none" stroke="url(#hostSkin)" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M121.4 147.6 Q128.8 141 131.6 124.4" fill="none" stroke="url(#hostGlove)" strokeWidth="5.4" strokeLinecap="round" />
          <path d="M121.4 150.4 Q125.2 151.6 128.4 149.6" fill="none" stroke="url(#hostGold)" strokeWidth="1.7" strokeLinecap="round" />
          <ellipse cx="132.2" cy="119.4" rx="3.6" ry="3" fill="#f3e6ff" transform="rotate(-18 132.2 119.4)" />
          <circle cx="148" cy="54" r="15" fill="url(#hostStarGlow)" />
          <path d="M131.8 114 L145.6 67" fill="none" stroke="url(#hostGold)" strokeWidth="2.2" strokeLinecap="round" />
          <path
            d="M148 38.5 L151.6 50.4 L163.5 54 L151.6 57.6 L148 69.5 L144.4 57.6 L132.5 54 L144.4 50.4 Z"
            fill="#ffe9a8"
            stroke="#fff8e2"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <circle cx="160" cy="42" r="1.2" fill="#fff3c4" />
          <circle cx="134" cy="66" r="1" fill="#fff3c4" />
          <circle cx="160" cy="66" r="0.9" fill="#fff3c4" />
        </g>

        {/* Ears and hoop earrings */}
        <ellipse cx="72.6" cy="84.4" rx="2.3" ry="3.8" fill="#f7b992" />
        <ellipse cx="107.4" cy="84.4" rx="2.3" ry="3.8" fill="#f7b992" />
        <circle cx="70.8" cy="94.4" r="3.8" fill="none" stroke="url(#hostGold)" strokeWidth="1.4" />
        <circle cx="109.2" cy="94.4" r="3.8" fill="none" stroke="url(#hostGold)" strokeWidth="1.4" />
        <circle cx="71" cy="89.6" r="1.2" fill="#fff3c4" />
        <circle cx="109" cy="89.6" r="1.2" fill="#fff3c4" />

        {/* Face: soft heart shape with glow and contour */}
        <path
          d="M90 56 C101 56 107 65 106.5 78 C106 91 100 104 90 109 C80 104 74 91 73.5 78 C73 65 79 56 90 56 Z"
          fill="url(#hostSkin)"
        />
        <path
          d="M90 56 C101 56 107 65 106.5 78 C106 91 100 104 90 109 C80 104 74 91 73.5 78 C73 65 79 56 90 56 Z"
          fill="url(#hostSkinGlow)"
        />
        <path d="M102.4 68 C105.4 76 105.6 88 103 97 C101 102 97.4 106 94 108 C99.4 102 102 92 101.4 80 Z" fill="#d98a68" opacity="0.28" />
        <ellipse cx="90" cy="105.4" rx="4" ry="1.6" fill="#fff0dd" opacity="0.4" />
        <circle cx="77.8" cy="93" r="5.2" fill="url(#hostBlush)" />
        <circle cx="102.2" cy="93" r="5.2" fill="url(#hostBlush)" />

        {/* Eyes: eyeshadow, whites, irises and lashes */}
        <path d="M76.8 82 Q82.6 75.6 88.8 81.4 Q82.6 78.8 76.8 82 Z" fill="url(#hostShadow)" opacity="0.5" />
        <path d="M103.2 82 Q97.4 75.6 91.2 81.4 Q97.4 78.8 103.2 82 Z" fill="url(#hostShadow)" opacity="0.5" />
        <path d="M78 83.6 Q83 78.6 88.2 83.4 Q83.2 87.4 78 83.6 Z" fill="url(#hostEyeWhite)" />
        <path d="M102 83.6 Q97 78.6 91.8 83.4 Q96.8 87.4 102 83.6 Z" fill="url(#hostEyeWhite)" />
        <circle cx="83.3" cy="83.2" r="3" fill="url(#hostIris)" stroke="#0a4b42" strokeWidth="0.45" />
        <circle cx="96.7" cy="83.2" r="3" fill="url(#hostIris)" stroke="#0a4b42" strokeWidth="0.45" />
        <circle cx="83.3" cy="83.2" r="1.35" fill="#150a14" />
        <circle cx="96.7" cy="83.2" r="1.35" fill="#150a14" />
        <circle cx="82.2" cy="82" r="1" fill="#ffffff" />
        <circle cx="95.6" cy="82" r="1" fill="#ffffff" />
        <circle cx="84.4" cy="84.5" r="0.5" fill="#ffffff" opacity="0.85" />
        <circle cx="97.8" cy="84.5" r="0.5" fill="#ffffff" opacity="0.85" />
        <path d="M79 85.6 Q83 87.9 86.8 86" fill="none" stroke="#7a3d4c" strokeWidth="0.55" strokeLinecap="round" opacity="0.5" />
        <path d="M101 85.6 Q97 87.9 93.2 86" fill="none" stroke="#7a3d4c" strokeWidth="0.55" strokeLinecap="round" opacity="0.5" />
        <path d="M77.4 83.6 Q83 78 88.6 83.3" fill="none" stroke="#2a0d16" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M102.6 83.6 Q97 78 91.4 83.3" fill="none" stroke="#2a0d16" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M77.2 83.4 Q75.6 82.6 74.6 81" fill="none" stroke="#2a0d16" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M102.8 83.4 Q104.4 82.6 105.4 81" fill="none" stroke="#2a0d16" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M78 85 L75.8 85.4 M102 85 L104.2 85.4" fill="none" stroke="#2a0d16" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />

        {/* Fine arched brows */}
        <path d="M77.2 77.6 Q82.2 73.4 88.6 75.8" fill="none" stroke="#3a131f" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M102.8 77.6 Q97.8 73.4 91.4 75.8" fill="none" stroke="#3a131f" strokeWidth="1.4" strokeLinecap="round" />

        {/* Small nose */}
        <path d="M89.6 88.2 Q88.8 92 89.8 93.5 Q90.6 93.9 91.4 93.3" fill="none" stroke="#db947c" strokeWidth="0.8" strokeLinecap="round" />
        <ellipse cx="88.9" cy="94.4" rx="0.65" ry="0.4" fill="#c27a63" opacity="0.45" />
        <ellipse cx="91.1" cy="94.4" rx="0.65" ry="0.4" fill="#c27a63" opacity="0.45" />
        <ellipse cx="89.8" cy="90.4" rx="0.8" ry="1.1" fill="#ffffff" opacity="0.4" />

        {/* Soft glossy smile */}
        <path d="M84.4 98.2 Q87 96.2 90 97.2 Q93 96.2 95.6 98.2 Q94 102.6 90 102.8 Q86 102.6 84.4 98.2 Z" fill="url(#hostLip)" />
        <path d="M86.6 98.9 Q90 99.9 93.4 98.9 Q92.2 101.2 90 101.2 Q87.8 101.2 86.6 98.9 Z" fill="#6b0c2a" />
        <path d="M87.6 99.1 Q90 99.8 92.4 99.1 Q91.4 100.2 90 100.3 Q88.6 100.2 87.6 99.1 Z" fill="#fffaf6" />
        <path d="M87.6 101.8 Q90 102.6 92.4 101.8" fill="none" stroke="#ffc6da" strokeWidth="0.8" strokeLinecap="round" opacity="0.8" />
        <circle cx="97" cy="99.4" r="0.65" fill="#5a2030" />

        {/* Front hair: swept fringe and slim side locks */}
        <path d="M73.6 80 C73 62 81 52 90 52 C100 52 108 62 106.6 80 C104 71 98 65.4 90 65.4 C83 65.4 78.4 69 76.4 77 Z" fill="url(#hostHair)" />
        <path d="M98 58 Q84.4 59.6 77.2 74 Q82.4 63.6 92.4 60 Z" fill="url(#hostHair)" />
        <path d="M74 76 C68 88 68 104 72 118 C73.6 124 74.8 128 73.2 134 C69.6 128 66 116 66.6 102 C67 90 70 82 74 76 Z" fill="url(#hostHair)" />
        <path d="M106.8 76 C112 86 114 102 111.6 118 C110.6 126 113 132 116 136 C120 128 120.6 112 118 98 C115.6 86 111 80 106.8 76 Z" fill="url(#hostHair)" />
        <path d="M80 62 Q88 53.6 98 54.6" fill="none" stroke="url(#hostHairShine)" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
        <path d="M110 90 Q113 102 111 114" fill="none" stroke="url(#hostHairShine)" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        <path d="M68.6 94 Q67 104 69 114" fill="none" stroke="url(#hostHairShine)" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />

        {/* Jewel tiara */}
        <path d="M78 67 Q90 50 102 67" fill="none" stroke="url(#hostGold)" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M81 64 Q90 52.5 99 64" fill="none" stroke="#fff3c4" strokeWidth="0.9" strokeLinecap="round" opacity="0.9" />
        <circle cx="82.6" cy="61.4" r="1.5" fill="#ffd1ec" stroke="#fff8e2" strokeWidth="0.5" />
        <circle cx="97.4" cy="61.4" r="1.5" fill="#ffd1ec" stroke="#fff8e2" strokeWidth="0.5" />
        <path d="M90 46.4 L93.6 54.4 L90 62.4 L86.4 54.4 Z" fill="url(#hostGem)" stroke="#fff3c4" strokeWidth="1" strokeLinejoin="round" />
        <circle cx="89.2" cy="52.6" r="0.9" fill="#fff8e2" opacity="0.9" />
      </svg>
    </div>
  );
}

function canSpinMega(profile: Profile): boolean {
  return profile.daily.megaSpins > 0 || profile.daily.unlimitedSpins;
}

function resolveMode(mode: WheelShowMode, profile: Profile): WheelShowMode {
  // Without payments, never show the paid Mega Wheel offer.
  if (!PAYMENTS_ENABLED) return mode === 'mega' && canSpinMega(profile) ? 'mega' : 'daily';
  if (mode === 'daily') return profile.daily.wheelAvailable ? 'daily' : 'offer';
  if (mode === 'mega') return canSpinMega(profile) ? 'mega' : 'offer';
  return 'offer';
}

export function WheelShow({ profile, initialMode, onProfileChange, onClose }: WheelShowProps) {
  const { t } = useI18n();
  const resolved = resolveMode(initialMode, profile);
  const [mode, setMode] = useState<WheelShowMode>(resolved);
  const [phase, setPhase] = useState<Phase>(resolved === 'offer' ? 'offer' : 'ready');
  const [rotation, setRotation] = useState(0);
  const [reveal, setReveal] = useState<{ prize: number; mega: boolean } | null>(null);
  const [nearlyThere, setNearlyThere] = useState(false);
  const [error, setError] = useState('');
  const [coinRain, setCoinRain] = useState(0);
  const [buying, setBuying] = useState(false);
  const [checkoutOn, setCheckoutOn] = useState(true);
  const [currency] = useState(savedCurrency);
  const resultTimer = useRef<number | null>(null);
  const rainTimer = useRef<number | null>(null);
  const teaseTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resultTimer.current) window.clearTimeout(resultTimer.current);
      if (rainTimer.current) window.clearTimeout(rainTimer.current);
      if (teaseTimer.current) window.clearTimeout(teaseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!PAYMENTS_ENABLED) return;
    let cancelled = false;
    api<{ testCheckout: boolean }>('/api/config')
      .then((res) => {
        if (!cancelled) setCheckoutOn(Boolean(res.testCheckout));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  /* If the offer behind the wheel changes (for example after a race), switch to the offer.
     With payments off, close the wheel when there is no spin left to use. */
  useEffect(() => {
    if (phase !== 'ready') return;
    if (mode === 'daily' && !profile.daily.wheelAvailable) {
      if (PAYMENTS_ENABLED) {
        setMode('offer');
        setPhase('offer');
      } else {
        onClose();
      }
    } else if (mode === 'mega' && !canSpinMega(profile)) {
      if (PAYMENTS_ENABLED) {
        setMode('offer');
        setPhase('offer');
      } else {
        onClose();
      }
    }
  }, [phase, mode, profile, onClose]);

  const pourCoins = () => {
    setCoinRain((count) => count + 1);
    if (rainTimer.current) window.clearTimeout(rainTimer.current);
    rainTimer.current = window.setTimeout(() => {
      rainTimer.current = null;
      setCoinRain(0);
    }, 3200);
  };

  const refreshProfile = async () => {
    try {
      const res = await api<{ profile: Profile }>('/api/profile');
      onProfileChange(res.profile);
    } catch {
      // The message on screen already explains the failed action.
    }
  };

  const startSpin = async (kind: 'daily' | 'mega') => {
    if (phase === 'spinning' || phase === 'offer' || buying) return;
    if (kind === 'daily' && !profile.daily.wheelAvailable) return;
    if (kind === 'mega' && !canSpinMega(profile)) return;
    setMode(kind);
    setPhase('spinning');
    setNearlyThere(false);
    setError('');
    setReveal(null);
    playSound('wheel');
    try {
      const res = await api<WheelResponse>('/api/daily/wheel', {
        method: 'POST',
        body: kind === 'mega' ? { mega: true } : {}
      });
      onProfileChange(res.profile);
      // Let the stage paint at its start angle first, so the rotor always animates.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 120));
      const target = res.segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
      setRotation((previous) => {
        const current = ((previous % 360) + 360) % 360;
        const delta = (360 - ((current + target) % 360)) % 360;
        return previous + WHEEL_SPIN_TURNS * 360 + delta;
      });
      teaseTimer.current = window.setTimeout(() => setNearlyThere(true), WHEEL_SPIN_MS - 1900);
      resultTimer.current = window.setTimeout(() => {
        setNearlyThere(false);
        setReveal({ prize: res.prize, mega: kind === 'mega' });
        setPhase('won');
        playSound('prize');
        pourCoins();
      }, REVEAL_MS);
    } catch (spinError) {
      setNearlyThere(false);
      setPhase('ready');
      setError(spinError instanceof Error ? t(spinError.message) : t('Could not spin the wheel.'));
      await refreshProfile();
    }
  };

  const collectDaily = () => {
    setError('');
    setReveal(null);
    // An extra spin earned from adverts goes right after the free spin.
    if (profile.daily.wheelAvailable) {
      setMode('daily');
      setPhase('ready');
      return;
    }
    if (!PAYMENTS_ENABLED) {
      onClose();
      return;
    }
    setMode('offer');
    setPhase('offer');
  };

  const megaBuyKeyRef = useRef('');
  const buyMegaSpins = async () => {
    if (buying) return;
    // The same id is reused after an error, so a retry cannot buy twice.
    if (!megaBuyKeyRef.current) megaBuyKeyRef.current = newRequestId();
    setBuying(true);
    setError('');
    try {
      const res = await api<{ profile: Profile }>('/api/wallet/test-purchase', {
        method: 'POST',
        body: { packId: MEGA_SPIN_PACK.id, currency, idempotencyKey: megaBuyKeyRef.current }
      });
      megaBuyKeyRef.current = '';
      onProfileChange(res.profile);
      playSound('coin');
      setMode('mega');
      setPhase('ready');
      setReveal(null);
    } catch (buyError) {
      setError(buyError instanceof Error ? t(buyError.message) : t('Could not buy Mega spins.'));
      await refreshProfile();
    } finally {
      setBuying(false);
    }
  };

  const segments = mode === 'mega' ? MEGA_SEGMENTS : DAILY_SEGMENTS;
  const megaSpins = profile.daily.megaSpins;
  const unlimitedSpins = profile.daily.unlimitedSpins;
  const megaReady = megaSpins > 0 || unlimitedSpins;
  const megaPrice = formatLocalPrice(MEGA_SPIN_PACK.priceUsd, currency);
  const spinning = phase === 'spinning';
  const won = phase === 'won';
  const showClose = phase !== 'spinning' && !buying;

  return (
    <>
      {coinRain > 0
        ? createPortal(
            <div className="coin-rain" key={coinRain} aria-hidden="true">
              {Array.from({ length: 30 }).map((_, index) => (
                <span
                  key={index}
                  className="coin-drop"
                  style={
                    {
                      left: `${(index * 37 + 5) % 96}%`,
                      animationDelay: `${(index % 10) * 0.09 + ((index * 13) % 7) * 0.01}s`,
                      animationDuration: `${1.45 + (index % 5) * 0.22}s`,
                      '--coin-drift': `${((index % 7) - 3) * 16}px`
                    } as CSSProperties
                  }
                >
                  <ChipIcon size={22 + (index % 4) * 6} />
                </span>
              ))}
            </div>,
            document.body
          )
        : null}

      {createPortal(
        <div
          className={`wheel-show ${mode === 'mega' ? 'wheel-show-mega' : ''} ${
            spinning ? 'wheel-show-spinning' : ''
          } ${won ? 'wheel-show-won' : ''} ${phase === 'offer' ? 'wheel-show-offer' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={
            phase === 'offer'
              ? t('Mega Wheel offer')
              : mode === 'mega'
                ? t('Mega prize wheel show')
                : t('Daily prize wheel show')
          }
          style={{ '--spin-ms': `${WHEEL_SPIN_MS}ms` } as CSSProperties}
        >
          <div className="wheel-show-beams" aria-hidden="true" />
          <div className="wheel-show-glitter" aria-hidden="true">
            {GLITTER.map((spark, index) => (
              <i
                key={index}
                style={{
                  left: spark.left,
                  top: spark.top,
                  width: spark.size,
                  height: spark.size,
                  animationDelay: spark.delay
                }}
              />
            ))}
          </div>
          {showClose ? (
            <button
              type="button"
              className="icon-btn wheel-show-close"
              onClick={onClose}
              aria-label={t('Close the wheel')}
            >
              <X size={19} />
            </button>
          ) : null}

          {phase === 'offer' ? (
            <div className="mega-offer">
              <span className="wheel-show-kicker">{t('MEGA WHEEL')}</span>
              <h2 className="mega-offer-title">{t('The Mega Wheel')}</h2>
              <p className="mega-offer-tag">
                {t('Every prize is {multiplier}× bigger.', { multiplier: MEGA_WHEEL_MULTIPLIER })}
              </p>
              <div className="mega-offer-art" aria-hidden="true">
                <div className="mega-offer-aura" />
                <div className="mega-offer-wheel" style={{ background: WHEEL_GRADIENT }}>
                  <span className="mega-offer-wheel-shine" />
                </div>
                <span className="mega-offer-badge">×{MEGA_WHEEL_MULTIPLIER}</span>
              </div>
              <div className="mega-offer-chips">
                <span>
                  <ChipIcon size={13} />{' '}
                  {t('{min} – {max} chips a spin', {
                    min: formatChips(MEGA_MIN_PRIZE),
                    max: formatChips(MEGA_MAX_PRIZE)
                  })}
                </span>
                <span>{t('{n} spins', { n: 3 })}</span>
              </div>
              {megaReady ? (
                <>
                  <p className="mega-offer-note">
                    {unlimitedSpins ? (
                      <>
                        {t('You have')} <strong>{t('unlimited Mega spins')}</strong> {t('ready.')}
                      </>
                    ) : (
                      <>
                        {t('You have')}{' '}
                        <strong>
                          {megaSpins === 1
                            ? t('{n} Mega spin', { n: megaSpins })
                            : t('{n} Mega spins', { n: megaSpins })}
                        </strong>{' '}
                        {t('ready.')}
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    className="btn btn-gold btn-block btn-lg mega-offer-buy"
                    onClick={() => {
                      setError('');
                      setMode('mega');
                      setPhase('ready');
                    }}
                  >
                    <Sparkles size={18} /> {t('Spin the Mega Wheel')}
                  </button>
                </>
              ) : (
                <>
                  <p className="mega-offer-note">
                    {t('Three Mega spins for')} <strong>{megaPrice}</strong>.
                  </p>
                  {checkoutOn ? (
                    <button
                      type="button"
                      className="btn btn-gold btn-block btn-lg mega-offer-buy"
                      onClick={() => void buyMegaSpins()}
                      disabled={buying}
                    >
                      {buying
                        ? t('Processing payment…')
                        : t('Get {name} · {price}', {
                            name: t(MEGA_SPIN_PACK.name),
                            price: megaPrice
                          })}
                    </button>
                  ) : (
                    <p className="mega-offer-off">{t('Mega spins are not on sale right now.')}</p>
                  )}
                </>
              )}
              {error ? (
                <p className="form-error" role="alert">
                  {error}
                </p>
              ) : null}
              <button type="button" className="btn btn-ghost btn-block" onClick={onClose} disabled={buying}>
                {t('No thanks')}
              </button>
              <p className="mega-offer-fine">
                {t('Prizes are {multiplier}× the daily wheel, from {min} to {max} chips. Play chips only.', {
                  multiplier: MEGA_WHEEL_MULTIPLIER,
                  min: formatChips(MEGA_MIN_PRIZE),
                  max: formatChips(MEGA_MAX_PRIZE)
                })}
              </p>
            </div>
          ) : (
            <>
              <header className="wheel-show-head">
                <span className="wheel-show-kicker">
                  {mode === 'mega'
                    ? t('MEGA WHEEL · PRIZES ×{multiplier}', { multiplier: MEGA_WHEEL_MULTIPLIER })
                    : t('DAILY JACKPOT SPIN')}
                </span>
                <h2>{mode === 'mega' ? t('The Mega Wheel') : t('The Golden Wheel')}</h2>
              </header>

              <div className="wheel-show-stage" aria-hidden="true">
                <div className="wheel-show-halo" />
                <div className="wheel-show-rim">
                  {RIM_BULBS.map((bulb) => (
                    <i
                      key={bulb}
                      style={{
                        transform: `rotate(${bulb * (360 / RIM_BULBS.length)}deg) translateY(calc(var(--wheel-size) / -2 - 9px))`,
                        animationDelay: `${(bulb % 6) * -0.14}s`
                      }}
                    />
                  ))}
                </div>
                <div className="wheel-show-pointer" />
                <div className="wheel-show-rotor" style={{ transform: `rotate(${rotation}deg)` }}>
                  <div className="wheel-show-disc" style={{ background: WHEEL_GRADIENT }}>
                    <div
                      className="wheel-show-lines"
                      style={{ '--seg-angle': `${SEGMENT_ANGLE}deg` } as CSSProperties}
                    />
                    <div className="wheel-show-shine" />
                    {segments.map((segment, index) => (
                      <span
                        key={segment.id}
                        className={`wheel-show-slot ${segment.chips >= 500 ? 'wheel-show-slot-big' : ''} ${
                          mode === 'mega' ? 'wheel-show-slot-mega' : ''
                        }`}
                        style={{ transform: `rotate(${index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2}deg)` }}
                      >
                        <span className="wheel-show-label" style={{ color: segment.ink }}>
                          {segment.label}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="wheel-show-hub">
                  <Sparkles size={mode === 'mega' ? 15 : 17} />
                  <small>
                    {mode === 'mega'
                      ? t('MEGA ×{multiplier}', { multiplier: MEGA_WHEEL_MULTIPLIER })
                      : t('DAILY')}
                  </small>
                </div>
                <WheelHost spinning={spinning} won={won} />
              </div>

              <div className="wheel-show-foot">
                {phase === 'ready' ? (
                  <div className="wheel-show-ready" role="status">
                    <p className="wheel-show-copy">
                      {mode === 'mega'
                        ? unlimitedSpins
                          ? t('Unlimited Mega spins.')
                          : megaSpins === 1
                            ? t('{n} Mega spin left.', { n: megaSpins })
                            : t('{n} Mega spins left.', { n: megaSpins })
                        : profile.daily.wheelClaimedToday && profile.daily.bonusSpins > 0
                          ? t('Your extra spin is ready.')
                          : t('Your free spin is ready.')}
                    </p>
                    <button
                      type="button"
                      className="btn btn-gold btn-block btn-lg wheel-show-collect wheel-show-spin"
                      onClick={() => void startSpin(mode === 'mega' ? 'mega' : 'daily')}
                    >
                      <Sparkles size={18} /> {t('Spin')}
                    </button>
                  </div>
                ) : spinning ? (
                  <p className="wheel-show-copy" role="status">
                    {nearlyThere
                      ? t('Easy now… almost there…')
                      : mode === 'mega'
                        ? t('Miss Vega gives the Mega Wheel a spin…')
                        : t('Miss Vega gives the wheel a spin…')}
                  </p>
                ) : won && reveal ? (
                  <div className="wheel-show-result" role="status">
                    <span className="wheel-show-won-kicker">
                      {reveal.mega
                        ? t('MEGA WIN · PRIZES ×{multiplier}', { multiplier: MEGA_WHEEL_MULTIPLIER })
                        : t('YOU WON')}
                    </span>
                    <strong>{t('+{chips} chips!', { chips: formatChips(reveal.prize) })}</strong>
                    {reveal.mega ? (
                      megaReady ? (
                        <button
                          type="button"
                          className="btn btn-gold btn-block btn-lg wheel-show-collect"
                          onClick={() => void startSpin('mega')}
                        >
                          {unlimitedSpins
                            ? t('Spin again')
                            : t('Spin again · {n} left', { n: megaSpins })}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-gold btn-block btn-lg wheel-show-collect"
                          onClick={onClose}
                        >
                          {t('Collect chips')}
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        className="btn btn-gold btn-block btn-lg wheel-show-collect"
                        onClick={collectDaily}
                      >
                        {t('Collect chips')}
                      </button>
                    )}
                  </div>
                ) : null}
                {error ? (
                  <p className="form-error wheel-show-error" role="alert">
                    {error}
                  </p>
                ) : null}
              </div>
            </>
          )}
        </div>,
        document.body
      )}
    </>
  );
}
