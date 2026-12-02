import React from 'react';

export type ByteSpriteState =
  | 'idle'
  | 'walking'
  | 'thinking'
  | 'happy'
  | 'confused'
  | 'damaged'
  | 'charging'
  | 'powered_off'
  | 'celebrating';

interface BytePixelSpriteProps {
  state?: ByteSpriteState;
  size?: number;
  facing?: 'right' | 'left' | 'down' | 'up';
  className?: string;
}

/**
 * Original 16-bit crisp pixel-art SVG sprite for BYTE (the recurring robot companion).
 * Transparent background, pixel-aligned grid (24x24), supports 9 distinct animation states.
 */
export const BytePixelSprite: React.FC<BytePixelSpriteProps> = ({
  state = 'idle',
  size = 64,
  facing = 'right',
  className = '',
}) => {
  const isOff = state === 'powered_off';
  const isDamaged = state === 'damaged';
  const isCharging = state === 'charging';
  const isHappy = state === 'happy' || state === 'celebrating';
  const isThinking = state === 'thinking';
  const isConfused = state === 'confused';

  const glowColor = isOff
    ? '#475569'
    : isDamaged
    ? '#f43f5e'
    : isCharging
    ? '#facc15'
    : isHappy
    ? '#34d399'
    : isThinking
    ? '#a78bfa'
    : isConfused
    ? '#fb923c'
    : '#38bdf8';

  const bodyMain = isOff ? '#1e293b' : '#334155';
  const bodyLight = isOff ? '#334155' : '#64748b';
  const bodyDark = '#0f172a';
  const visorBg = isOff ? '#090d16' : '#0b1224';

  const flipTransform = facing === 'left' ? 'scale(-1, 1) translate(-24, 0)' : undefined;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className={`pixel-sprite byte-sprite-state-${state} ${className}`}
      aria-hidden="true"
    >
      <g transform={flipTransform}>
        {/* Ground shadow */}
        <rect x="6" y="22" width="12" height="2" fill="#020617" opacity="0.55" />

        {/* Antenna stem & beacon */}
        <rect x="11" y="2" width="2" height="3" fill={bodyLight} />
        <rect x="10" y="1" width="4" height="2" fill={glowColor} />
        {isCharging && (
          <>
            <rect x="8" y="0" width="1" height="1" fill="#fde047" />
            <rect x="15" y="0" width="1" height="1" fill="#fde047" />
          </>
        )}
        {state === 'celebrating' && (
          <>
            <rect x="3" y="2" width="2" height="2" fill="#34d399" />
            <rect x="19" y="2" width="2" height="2" fill="#fbbf24" />
            <rect x="2" y="6" width="1" height="1" fill="#38bdf8" />
            <rect x="21" y="6" width="1" height="1" fill="#f472b6" />
          </>
        )}

        {/* Head chassis (pixel bevel) */}
        <rect x="5" y="5" width="14" height="1" fill={bodyLight} />
        <rect x="4" y="6" width="16" height="8" fill={bodyMain} />
        <rect x="5" y="14" width="14" height="1" fill={bodyDark} />
        {/* Side ear pods */}
        <rect x="3" y="8" width="1" height="4" fill={glowColor} />
        <rect x="20" y="8" width="1" height="4" fill={glowColor} />

        {/* Screen visor */}
        <rect x="6" y="7" width="12" height="6" fill={visorBg} />

        {/* Eyes based on animation state */}
        {isOff ? (
          <>
            <rect x="8" y="10" width="3" height="1" fill="#334155" />
            <rect x="13" y="10" width="3" height="1" fill="#334155" />
          </>
        ) : isHappy ? (
          <>
            {/* Pixel ^ ^ happy eyes */}
            <rect x="8" y="9" width="1" height="1" fill={glowColor} />
            <rect x="9" y="8" width="1" height="1" fill={glowColor} />
            <rect x="10" y="9" width="1" height="1" fill={glowColor} />
            <rect x="13" y="9" width="1" height="1" fill={glowColor} />
            <rect x="14" y="8" width="1" height="1" fill={glowColor} />
            <rect x="15" y="9" width="1" height="1" fill={glowColor} />
            {/* Smile */}
            <rect x="10" y="11" width="4" height="1" fill={glowColor} />
          </>
        ) : isDamaged ? (
          <>
            {/* Pixel X X damaged eyes + spark */}
            <rect x="8" y="8" width="1" height="1" fill={glowColor} />
            <rect x="10" y="8" width="1" height="1" fill={glowColor} />
            <rect x="9" y="9" width="1" height="1" fill={glowColor} />
            <rect x="8" y="10" width="1" height="1" fill={glowColor} />
            <rect x="10" y="10" width="1" height="1" fill={glowColor} />
            <rect x="13" y="8" width="1" height="1" fill={glowColor} />
            <rect x="15" y="8" width="1" height="1" fill={glowColor} />
            <rect x="14" y="9" width="1" height="1" fill={glowColor} />
            <rect x="13" y="10" width="1" height="1" fill={glowColor} />
            <rect x="15" y="10" width="1" height="1" fill={glowColor} />
            <rect x="18" y="4" width="2" height="1" fill="#facc15" />
            <rect x="19" y="3" width="1" height="1" fill="#f43f5e" />
          </>
        ) : isConfused ? (
          <>
            <rect x="8" y="8" width="2" height="2" fill={glowColor} />
            <rect x="14" y="9" width="2" height="2" fill={glowColor} />
            <rect x="10" y="11" width="3" height="1" fill={glowColor} />
            <rect x="19" y="3" width="2" height="1" fill="#fb923c" />
            <rect x="20" y="4" width="1" height="1" fill="#fb923c" />
            <rect x="19" y="6" width="1" height="1" fill="#fb923c" />
          </>
        ) : isThinking ? (
          <>
            <rect x="8" y="8" width="2" height="2" fill={glowColor} />
            <rect x="14" y="8" width="2" height="2" fill={glowColor} />
            <rect x="9" y="11" width="1" height="1" fill={glowColor} />
            <rect x="11" y="11" width="1" height="1" fill={glowColor} />
            <rect x="13" y="11" width="1" height="1" fill={glowColor} />
          </>
        ) : isCharging ? (
          <>
            {/* Lightning bolt visor */}
            <rect x="11" y="7" width="2" height="1" fill="#fde047" />
            <rect x="10" y="8" width="2" height="1" fill="#fde047" />
            <rect x="10" y="9" width="4" height="1" fill="#fde047" />
            <rect x="12" y="10" width="2" height="1" fill="#fde047" />
            <rect x="11" y="11" width="2" height="1" fill="#fde047" />
          </>
        ) : (
          <>
            {/* Standard alert glowing eyes */}
            <rect x="8" y="8" width="2" height="3" fill={glowColor} />
            <rect x="8" y="8" width="1" height="1" fill="#ffffff" />
            <rect x="14" y="8" width="2" height="3" fill={glowColor} />
            <rect x="14" y="8" width="1" height="1" fill="#ffffff" />
            <rect x="10" y="11" width="4" height="1" fill={glowColor} opacity="0.6" />
          </>
        )}

        {/* Neck */}
        <rect x="10" y="14" width="4" height="1" fill={bodyDark} />

        {/* Torso & glowing power core */}
        <rect x="7" y="15" width="10" height="5" fill={bodyMain} />
        <rect x="8" y="15" width="8" height="1" fill={bodyLight} />
        <rect x="10" y="16" width="4" height="3" fill={visorBg} />
        <rect x="11" y="17" width="2" height="1" fill={glowColor} />

        {/* Arms (raised when celebrating!) */}
        {state === 'celebrating' ? (
          <>
            <rect x="4" y="12" width="2" height="4" fill={bodyLight} />
            <rect x="18" y="12" width="2" height="4" fill={bodyLight} />
          </>
        ) : (
          <>
            <rect x="5" y="15" width="2" height="4" fill={bodyLight} />
            <rect x="17" y="15" width="2" height="4" fill={bodyLight} />
          </>
        )}

        {/* Legs / Hover treads */}
        {state === 'walking' ? (
          <>
            <rect x="7" y="20" width="3" height="2" fill={bodyLight} />
            <rect x="14" y="19" width="3" height="2" fill={bodyLight} />
          </>
        ) : (
          <>
            <rect x="8" y="20" width="3" height="2" fill={bodyLight} />
            <rect x="13" y="20" width="3" height="2" fill={bodyLight} />
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Pixel-art Energy Crystal sprite (collectable object in Robot Factory & Rewards)
 */
export const EnergyCrystalSprite: React.FC<{ size?: number; color?: string; className?: string }> = ({
  size = 28,
  color = '#38bdf8',
  className = '',
}) => (
  <svg
    viewBox="0 0 16 16"
    width={size}
    height={size}
    shapeRendering="crispEdges"
    className={`pixel-sprite ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="2" fill="#e0f2fe" />
    <rect x="5" y="3" width="6" height="3" fill={color} />
    <rect x="6" y="3" width="2" height="3" fill="#ffffff" opacity="0.65" />
    <rect x="4" y="6" width="8" height="4" fill={color} />
    <rect x="5" y="6" width="2" height="3" fill="#ffffff" opacity="0.45" />
    <rect x="5" y="10" width="6" height="3" fill={color} opacity="0.85" />
    <rect x="7" y="13" width="2" height="2" fill={color} opacity="0.7" />
  </svg>
);

/**
 * Pixel-art Code Fragment relic sprite
 */
export const CodeFragmentSprite: React.FC<{ size?: number; color?: string; collected?: boolean }> = ({
  size = 32,
  color = '#34d399',
  collected = true,
}) => {
  const fill = collected ? color : '#334155';
  const hi = collected ? '#ffffff' : '#475569';
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      className="pixel-sprite"
      aria-hidden="true"
    >
      <rect x="4" y="2" width="8" height="12" fill="#0f172a" />
      <rect x="3" y="3" width="10" height="10" fill={fill} opacity={collected ? 0.3 : 0.2} />
      <rect x="5" y="1" width="6" height="1" fill={fill} />
      <rect x="5" y="14" width="6" height="1" fill={fill} />
      <rect x="2" y="4" width="1" height="8" fill={fill} />
      <rect x="13" y="4" width="1" height="8" fill={fill} />
      {/* Pixel < / > code glyphs */}
      <rect x="5" y="7" width="1" height="2" fill={hi} />
      <rect x="6" y="6" width="1" height="1" fill={hi} />
      <rect x="6" y="9" width="1" height="1" fill={hi} />
      <rect x="8" y="6" width="1" height="4" fill={fill} />
      <rect x="10" y="7" width="1" height="2" fill={hi} />
      <rect x="9" y="6" width="1" height="1" fill={hi} />
      <rect x="9" y="9" width="1" height="1" fill={hi} />
    </svg>
  );
};

/**
 * Pixel-art Mechanical Security Door sprite (visually opens/closes based on condition)
 */
export const SecurityDoorSprite: React.FC<{ isOpen: boolean; size?: number }> = ({
  isOpen,
  size = 110,
}) => (
  <svg
    viewBox="0 0 64 48"
    width={size}
    height={Math.round(size * 0.75)}
    shapeRendering="crispEdges"
    className="pixel-sprite"
    aria-hidden="true"
  >
    {/* Outer steel frame */}
    <rect x="4" y="4" width="56" height="42" fill="#1e293b" />
    <rect x="6" y="6" width="52" height="38" fill="#090d16" />
    {/* Top indicator lights */}
    <rect x="24" y="1" width="16" height="4" fill="#334155" />
    <rect
      x="28"
      y="2"
      width="8"
      height="2"
      fill={isOpen ? '#34d399' : '#f43f5e'}
    />
    {/* Glowing inner doorway when open */}
    {isOpen && (
      <>
        <rect x="16" y="10" width="32" height="34" fill="#064e3b" opacity="0.55" />
        <rect x="22" y="14" width="20" height="30" fill="#10b981" opacity="0.35" />
        <rect x="28" y="20" width="8" height="24" fill="#6ee7b7" opacity="0.45" />
      </>
    )}
    {/* Left sliding blast door panel */}
    <rect
      x={isOpen ? 6 : 8}
      y="8"
      width={isOpen ? 10 : 23}
      height="36"
      fill="#334155"
    />
    <rect
      x={isOpen ? 14 : 29}
      y="8"
      width="2"
      height="36"
      fill={isOpen ? '#34d399' : '#f43f5e'}
    />
    {/* Right sliding blast door panel */}
    <rect
      x={isOpen ? 48 : 33}
      y="8"
      width={isOpen ? 10 : 23}
      height="36"
      fill="#334155"
    />
    <rect
      x={isOpen ? 48 : 33}
      y="8"
      width="2"
      height="36"
      fill={isOpen ? '#34d399' : '#f43f5e'}
    />
    {/* Hazard stripes on closed doors */}
    {!isOpen && (
      <>
        <rect x="12" y="22" width="14" height="4" fill="#fbbf24" opacity="0.75" />
        <rect x="38" y="22" width="14" height="4" fill="#fbbf24" opacity="0.75" />
      </>
    )}
    {/* Floor threshold */}
    <rect x="2" y="44" width="60" height="4" fill="#475569" />
  </svg>
);

/**
 * Pixel-art Computer Terminal sprite (corrupted vs online)
 */
export const TerminalSprite: React.FC<{ online: boolean; size?: number }> = ({
  online,
  size = 96,
}) => (
  <svg
    viewBox="0 0 48 40"
    width={size}
    height={Math.round(size * 0.83)}
    shapeRendering="crispEdges"
    className="pixel-sprite"
    aria-hidden="true"
  >
    {/* Stand & desk */}
    <rect x="18" y="28" width="12" height="6" fill="#334155" />
    <rect x="10" y="34" width="28" height="4" fill="#475569" />
    {/* Monitor casing */}
    <rect x="6" y="4" width="36" height="24" fill="#334155" />
    <rect x="8" y="6" width="32" height="20" fill="#090d16" />
    {/* Screen lines */}
    {online ? (
      <>
        <rect x="11" y="9" width="18" height="2" fill="#34d399" />
        <rect x="11" y="13" width="24" height="2" fill="#38bdf8" />
        <rect x="11" y="17" width="14" height="2" fill="#6ee7b7" />
        <rect x="11" y="21" width="6" height="2" fill="#34d399" />
      </>
    ) : (
      <>
        <rect x="11" y="9" width="22" height="2" fill="#f43f5e" />
        <rect x="15" y="13" width="12" height="2" fill="#fb923c" />
        <rect x="11" y="17" width="18" height="2" fill="#f43f5e" opacity="0.6" />
        {/* Glitch crack */}
        <rect x="28" y="8" width="2" height="4" fill="#fda4af" />
        <rect x="26" y="12" width="2" height="4" fill="#fda4af" />
      </>
    )}
    {/* Power LED */}
    <rect x="37" y="25" width="3" height="2" fill={online ? '#34d399' : '#f43f5e'} />
  </svg>
);

/**
 * Pixel-art Charging Station sprite
 */
export const ChargingStationSprite: React.FC<{ active?: boolean; size?: number }> = ({
  active = true,
  size = 44,
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    shapeRendering="crispEdges"
    className="pixel-sprite"
    aria-hidden="true"
  >
    <rect x="5" y="3" width="14" height="17" fill="#334155" />
    <rect x="7" y="5" width="10" height="11" fill="#0f172a" />
    {/* Lightning icon */}
    <rect x="11" y="6" width="3" height="2" fill={active ? '#facc15' : '#475569'} />
    <rect x="10" y="8" width="3" height="2" fill={active ? '#facc15' : '#475569'} />
    <rect x="9" y="10" width="6" height="2" fill={active ? '#fde047' : '#475569'} />
    <rect x="11" y="12" width="3" height="2" fill={active ? '#facc15' : '#475569'} />
    <rect x="10" y="14" width="2" height="1" fill={active ? '#facc15' : '#475569'} />
    <rect x="3" y="20" width="18" height="3" fill="#475569" />
    <rect x="6" y="18" width="12" height="2" fill={active ? '#34d399' : '#ef4444'} />
  </svg>
);
