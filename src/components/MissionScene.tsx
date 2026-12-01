import React from 'react';
import { MissionDefinition, WorldDefinition } from '../types/game';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

interface MissionSceneProps {
  world: WorldDefinition;
  mission: MissionDefinition;
  solved: boolean;
  robotPosition?: number;
}

export const MissionScene: React.FC<MissionSceneProps> = ({
  world,
  mission,
  solved,
  robotPosition = 0,
}) => {
  const isBoss = world.slug === 'boss';
  const bossHpBefore = Math.max(20, 100 - (mission.orderInWorld - 1) * 20);
  const bossHp = solved ? Math.max(0, bossHpBefore - 20) : bossHpBefore;

  return (
    <div className={`mission-scene theme-${world.slug} ${solved ? 'is-restored' : 'is-corrupted'}`}>
      <div className="scene-status-bar">
        <span className={`scene-pill ${solved ? 'pill-ok' : 'pill-warn'}`}>
          {solved ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
          {solved ? mission.sceneAfterLabel : mission.sceneBeforeLabel}
        </span>
        {isBoss && (
          <div className="boss-hp-wrap" aria-label={`The Bug health ${bossHp}%`}>
            <span className="boss-hp-label">THE BUG HP</span>
            <div className="boss-hp-track">
              <div className="boss-hp-fill" style={{ width: `${bossHp}%` }} />
            </div>
            <span className="boss-hp-num">{bossHp}%</span>
          </div>
        )}
      </div>

      {mission.kind === 'robot-code' ? (
        <div className="robot-grid-stage" aria-label={`Robot at tile ${robotPosition} of 3`}>
          {[0, 1, 2, 3].map((tile) => {
            const hasRobot = Math.min(robotPosition, 3) === tile;
            const isGoal = tile === 3;
            return (
              <div
                key={tile}
                className={`robot-tile ${isGoal ? 'is-goal' : ''} ${hasRobot ? 'has-robot' : ''}`}
              >
                <span className="tile-coord">Tile {tile}</span>
                {isGoal && !hasRobot && <span className="goal-flag">EXIT</span>}
                {hasRobot && (
                  <div className={`lab-robot-sprite ${solved ? 'is-cheering' : ''}`}>
                    <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true">
                      <rect x="8" y="8" width="24" height="18" rx="4" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2" />
                      <rect x="13" y="13" width="4" height="4" fill="#0f172a" />
                      <rect x="23" y="13" width="4" height="4" fill="#0f172a" />
                      <rect x="14" y="26" width="12" height="8" rx="2" fill="#0284c7" />
                      <circle cx="15" cy="36" r="3" fill="#94a3b8" />
                      <circle cx="25" cy="36" r="3" fill="#94a3b8" />
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="scene-canvas" aria-hidden="true">
          <svg viewBox="0 0 460 120" className="scene-svg">
            <defs>
              <linearGradient id={`sky-${world.slug}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={solved ? '#0f172a' : '#1e1b2e'} />
                <stop offset="100%" stopColor={solved ? '#1e293b' : '#2a1a2e'} />
              </linearGradient>
            </defs>
            <rect width="460" height="120" fill={`url(#sky-${world.slug})`} rx="8" />

            {/* Subtle pixel stars / particles */}
            <rect x="28" y="16" width="4" height="4" fill={solved ? world.accentColor : '#f43f5e'} opacity="0.7" />
            <rect x="92" y="24" width="3" height="3" fill="#e2e8f0" opacity="0.5" />
            <rect x="374" y="18" width="4" height="4" fill={solved ? world.accentColor : '#fb7185'} opacity="0.7" />
            <rect x="422" y="34" width="3" height="3" fill="#e2e8f0" opacity="0.5" />

            {/* Ground strip */}
            <rect x="0" y="94" width="460" height="26" fill={solved ? '#162836' : '#261829'} />
            <rect x="0" y="92" width="460" height="4" fill={solved ? world.accentColor : '#ef4444'} opacity="0.55" />

            {/* World-specific centrepiece */}
            {world.slug === 'village' && (
              <g>
                {/* Cottage + Radio Tower */}
                <rect x="64" y="54" width="56" height="38" fill="#334155" stroke="#64748b" strokeWidth="2" />
                <polygon points="58,54 92,30 126,54" fill="#475569" />
                <rect x="84" y="68" width="14" height="24" fill={solved ? '#34d399' : '#0f172a'} />
                {/* Radio Tower */}
                <line x1="230" y1="22" x2="210" y2="92" stroke="#94a3b8" strokeWidth="3" />
                <line x1="230" y1="22" x2="250" y2="92" stroke="#94a3b8" strokeWidth="3" />
                <line x1="217" y1="68" x2="243" y2="68" stroke="#94a3b8" strokeWidth="2" />
                <circle cx="230" cy="20" r="6" fill={solved ? '#34d399' : '#ef4444'} />
                {solved && (
                  <>
                    <path d="M214 20 Q206 12 214 6" stroke="#34d399" strokeWidth="2.5" fill="none" />
                    <path d="M246 20 Q254 12 246 6" stroke="#34d399" strokeWidth="2.5" fill="none" />
                    <path d="M204 24 Q192 12 204 2" stroke="#34d399" strokeWidth="2" fill="none" opacity="0.6" />
                    <path d="M256 24 Q268 12 256 2" stroke="#34d399" strokeWidth="2" fill="none" opacity="0.6" />
                  </>
                )}
                {/* Welcome Sign */}
                <rect x="330" y="52" width="76" height="26" rx="3" fill="#1e293b" stroke={solved ? '#34d399' : '#f43f5e'} strokeWidth="2" />
                <rect x="364" y="78" width="8" height="14" fill="#64748b" />
                <text x="368" y="69" textAnchor="middle" fill={solved ? '#6ee7b7' : '#fda4af'} fontSize="10" fontFamily="monospace">
                  {solved ? 'ONLINE' : 'ERR!'}
                </text>
              </g>
            )}

            {world.slug === 'forest' && (
              <g>
                {/* Pixel Pine Trees */}
                {[70, 128, 344, 396].map((tx) => (
                  <g key={tx}>
                    <rect x={tx - 4} y="74" width="8" height="18" fill="#78350f" />
                    <polygon points={`${tx},28 ${tx - 22},74 ${tx + 22},74`} fill={solved ? '#15803d' : '#3f3f46'} />
                    <polygon points={`${tx},16 ${tx - 16},52 ${tx + 16},52`} fill={solved ? '#22c55e' : '#52525b'} />
                  </g>
                ))}
                {/* Treasure Chest */}
                <rect x="200" y="56" width="60" height="36" rx="4" fill="#92400e" stroke="#fbbf24" strokeWidth="2.5" />
                <rect x="200" y={solved ? '42' : '54'} width="60" height="12" rx="3" fill="#b45309" stroke="#fbbf24" strokeWidth="2" />
                {solved && (
                  <>
                    <circle cx="222" cy="56" r="5" fill="#fde047" />
                    <circle cx="234" cy="54" r="5" fill="#facc15" />
                    <circle cx="244" cy="57" r="4" fill="#fef08a" />
                  </>
                )}
                <rect x="225" y="68" width="10" height="10" rx="2" fill={solved ? '#34d399' : '#f43f5e'} />
              </g>
            )}

            {world.slug === 'mines' && (
              <g>
                {/* Mine Archway & Track */}
                <path d="M160 92 L160 32 L300 32 L300 92" fill="none" stroke="#92400e" strokeWidth="8" />
                <rect x="168" y="38" width="124" height="54" fill="#0f172a" />
                {/* Mine Cart */}
                <g transform={solved ? 'translate(32, 0)' : 'translate(0, 0)'}>
                  <polygon points="196,62 248,62 242,84 202,84" fill="#475569" stroke="#f59e0b" strokeWidth="2" />
                  <circle cx="208" cy="88" r="5" fill="#94a3b8" />
                  <circle cx="236" cy="88" r="5" fill="#94a3b8" />
                  <polygon points="204,62 216,50 230,54 240,62" fill={solved ? '#fbbf24' : '#64748b'} />
                </g>
                {/* Glowing crystal */}
                <polygon points="82,92 92,62 104,92" fill={solved ? '#fbbf24' : '#ef4444'} opacity="0.85" />
                <polygon points="366,92 378,58 390,92" fill={solved ? '#38bdf8' : '#ef4444'} opacity="0.85" />
              </g>
            )}

            {world.slug === 'castle' && (
              <g>
                {/* Castle Battlements */}
                <rect x="130" y="24" width="200" height="68" fill="#334155" stroke="#64748b" strokeWidth="2" />
                {[130, 165, 200, 235, 270, 305].map((bx) => (
                  <rect key={bx} x={bx} y="14" width="22" height="12" fill="#475569" />
                ))}
                {/* Portcullis Gate */}
                <rect x="195" y="42" width="70" height="50" rx="6" fill="#0f172a" stroke={solved ? '#818cf8' : '#f43f5e'} strokeWidth="2.5" />
                {!solved ? (
                  <>
                    <line x1="212" y1="42" x2="212" y2="92" stroke="#94a3b8" strokeWidth="3" />
                    <line x1="230" y1="42" x2="230" y2="92" stroke="#94a3b8" strokeWidth="3" />
                    <line x1="248" y1="42" x2="248" y2="92" stroke="#94a3b8" strokeWidth="3" />
                  </>
                ) : (
                  <text x="230" y="72" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontFamily="monospace">
                    OPEN
                  </text>
                )}
              </g>
            )}

            {world.slug === 'lab' && (
              <g>
                {/* Power Generator Coils */}
                <rect x="148" y="34" width="164" height="58" rx="6" fill="#1e293b" stroke={solved ? '#38bdf8' : '#ef4444'} strokeWidth="2.5" />
                {[172, 206, 240, 274].map((cx, i) => (
                  <rect
                    key={cx}
                    x={cx}
                    y="46"
                    width="18"
                    height="34"
                    rx="3"
                    fill={solved ? '#38bdf8' : i === 0 ? '#ef4444' : '#334155'}
                  />
                ))}
                <circle cx="96" cy="60" r="18" fill="none" stroke={solved ? '#38bdf8' : '#64748b'} strokeWidth="3" strokeDasharray="6 4" />
                <circle cx="364" cy="60" r="18" fill="none" stroke={solved ? '#38bdf8' : '#64748b'} strokeWidth="3" strokeDasharray="6 4" />
              </g>
            )}

            {world.slug === 'volcano' && (
              <g>
                {/* Volcano & Reactor */}
                <polygon points="80,92 150,24 210,92" fill="#451a03" />
                <polygon points="250,92 310,28 380,92" fill="#451a03" />
                {/* Central Reactor Vessel */}
                <rect x="195" y="28" width="70" height="64" rx="8" fill="#1e293b" stroke={solved ? '#38bdf8' : '#fb7185'} strokeWidth="3" />
                <rect x="210" y="42" width="40" height="36" rx="4" fill={solved ? '#0ea5e9' : '#e11d48'} />
                <text x="230" y="64" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="monospace">
                  {solved ? 'COOL' : 'HOT!'}
                </text>
              </g>
            )}

            {world.slug === 'town' && (
              <g>
                {/* Merchant Shop Stall */}
                <rect x="145" y="42" width="170" height="50" fill="#334155" stroke="#fbbf24" strokeWidth="2" />
                <polygon points="135,42 155,22 305,22 325,42" fill={solved ? '#d97706' : '#7f1d1d'} />
                <rect x="170" y="54" width="120" height="24" rx="3" fill="#0f172a" stroke={solved ? '#fde047' : '#ef4444'} strokeWidth="1.5" />
                <text x="230" y="70" textAnchor="middle" fill={solved ? '#fde047' : '#fca5a5'} fontSize="11" fontFamily="monospace">
                  {solved ? 'GBP -> EUR OK' : 'TILL ERROR'}
                </text>
              </g>
            )}

            {world.slug === 'boss' && (
              <g>
                {/* Central Computer & The Bug */}
                <rect x="64" y="26" width="60" height="66" rx="4" fill="#1e293b" stroke="#c084fc" strokeWidth="2" />
                <rect x="336" y="26" width="60" height="66" rx="4" fill="#1e293b" stroke="#c084fc" strokeWidth="2" />
                {/* The Bug Sprite */}
                {bossHp > 0 ? (
                  <g>
                    <rect x="194" y="24" width="72" height="52" rx="10" fill="#3b0764" stroke="#f43f5e" strokeWidth="3" />
                    <rect x="210" y="40" width="12" height="10" fill="#fb7185" />
                    <rect x="238" y="40" width="12" height="10" fill="#fb7185" />
                    <path d="M212 62 L220 56 L228 62 L236 56 L248 62" stroke="#f43f5e" strokeWidth="2.5" fill="none" />
                    <line x1="194" y1="44" x2="174" y2="36" stroke="#f43f5e" strokeWidth="3" />
                    <line x1="266" y1="44" x2="286" y2="36" stroke="#f43f5e" strokeWidth="3" />
                    <line x1="194" y1="62" x2="174" y2="70" stroke="#f43f5e" strokeWidth="3" />
                    <line x1="266" y1="62" x2="286" y2="70" stroke="#f43f5e" strokeWidth="3" />
                  </g>
                ) : (
                  <g>
                    <circle cx="230" cy="50" r="28" fill="#10b981" opacity="0.25" />
                    <text x="230" y="54" textAnchor="middle" fill="#6ee7b7" fontSize="13" fontWeight="bold" fontFamily="monospace">
                      RESTORED!
                    </text>
                  </g>
                )}
              </g>
            )}
          </svg>
        </div>
      )}
    </div>
  );
};
