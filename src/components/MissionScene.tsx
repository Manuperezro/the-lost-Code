import React from 'react';
import { MissionDefinition, WorldDefinition } from '../types/game';
import {
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Zap,
} from 'lucide-react';
import {
  BytePixelSprite,
  ByteSpriteState,
  ChargingStationSprite,
  CodeFragmentSprite,
  EnergyCrystalSprite,
  SecurityDoorSprite,
  TerminalSprite,
} from './PixelSprites';

interface MissionSceneProps {
  world: WorldDefinition;
  mission: MissionDefinition;
  solved: boolean;
  robotPosition?: number;
  isRunning?: boolean;
  activeStepLabel?: string;
  onRobotRun?: () => void;
  onRobotStep?: () => void;
  onRobotPause?: () => void;
  onRobotReset?: () => void;
  isSteppingPaused?: boolean;
}

export const MissionScene: React.FC<MissionSceneProps> = ({
  world,
  mission,
  solved,
  robotPosition = 0,
  isRunning = false,
  activeStepLabel,
  onRobotRun,
  onRobotStep,
  onRobotPause,
  onRobotReset,
  isSteppingPaused = false,
}) => {
  const isBoss = world.slug === 'boss';
  const bossHpBefore = Math.max(20, 100 - (mission.orderInWorld - 1) * 20);
  const bossHp = solved ? Math.max(0, bossHpBefore - 20) : bossHpBefore;
  const targetSpaces = mission.robotTargetSpaces ?? 3;

  const byteSceneState: ByteSpriteState = solved
    ? 'celebrating'
    : isRunning
    ? 'walking'
    : world.slug === 'volcano'
    ? 'damaged'
    : world.slug === 'forest'
    ? 'charging'
    : 'idle';

  // Top-down pixel-art 4x3 Robot Factory puzzle grid for robot-code missions
  if (mission.kind === 'robot-code') {
    const clampedPos = Math.min(Math.max(robotPosition, 0), targetSpaces);
    const cols = Math.max(4, targetSpaces + 1);
    const rows = 3;
    const robotRow = 1; // Middle clear conveyor corridor

    return (
      <div
        className={`mission-scene has-world-art theme-${world.slug} ${
          solved ? 'is-restored' : 'is-corrupted'
        }`}
      >
        <div
          className="scene-art-backdrop"
          style={{ backgroundImage: `url('./assets/backgrounds/world-${world.id}.jpg')` }}
          aria-hidden="true"
        />
        <div className="scene-art-scrim" aria-hidden="true" />

        <div className="scene-inner">
          <div className="scene-status-bar">
            <span className={`scene-pill ${solved ? 'pill-ok' : 'pill-warn'}`}>
              {solved ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
              {solved ? mission.sceneAfterLabel : mission.sceneBeforeLabel}
            </span>
            <span className="scene-step-chip">
              <Zap size={13} />
              {activeStepLabel || `BYTE Position: Tile ${clampedPos} / ${targetSpaces}`}
            </span>
          </div>

          {/* Top-Down Pixel Art Puzzle Grid */}
          <div
            className="pixel-puzzle-grid"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            aria-label={`Robot puzzle grid: BYTE at tile ${clampedPos} of ${targetSpaces}`}
          >
            {Array.from({ length: rows }).map((_, r) =>
              Array.from({ length: cols }).map((__, c) => {
                const isCorridor = r === robotRow;
                const isWall = !isCorridor && (c === 1 || c === cols - 2);
                const isCharger = r === 0 && c === 0;
                const isCrystal = isCorridor && c > 0 && c < targetSpaces;
                const crystalCollected = isCrystal && clampedPos >= c;
                const isGoal = isCorridor && c === targetSpaces;
                const hasRobot = isCorridor && clampedPos === c;

                return (
                  <div
                    key={`${r}-${c}`}
                    className={`puzzle-tile ${
                      isWall
                        ? 'tile-wall'
                        : isCorridor
                        ? 'tile-corridor'
                        : 'tile-floor'
                    } ${isGoal ? 'tile-goal' : ''} ${hasRobot ? 'tile-has-robot' : ''}`}
                  >
                    {isCorridor && <span className="tile-coord">{c}</span>}
                    {isWall && <span className="tile-hazard">WALL</span>}
                    {isCharger && (
                      <div className="tile-prop" title="Charging Station">
                        <ChargingStationSprite active size={30} />
                      </div>
                    )}
                    {isCrystal && !crystalCollected && !hasRobot && (
                      <div className="tile-prop tile-crystal-float" title="Energy Crystal">
                        <EnergyCrystalSprite size={24} color="#38bdf8" />
                      </div>
                    )}
                    {isGoal && !hasRobot && (
                      <div className="tile-goal-portal">
                        <CodeFragmentSprite size={24} color="#34d399" collected />
                        <span>EXIT</span>
                      </div>
                    )}
                    {hasRobot && (
                      <div className={`tile-robot-actor ${solved ? 'is-cheering' : ''}`}>
                        <BytePixelSprite
                          state={solved ? 'celebrating' : isRunning ? 'walking' : 'idle'}
                          size={44}
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Interactive RUN / PAUSE / STEP / RESET Controls for Robot Puzzle */}
          {(onRobotRun || onRobotStep) && (
            <div className="robot-sim-controls">
              {onRobotRun && (
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={onRobotRun}
                >
                  <Play size={14} /> Run Animation
                </button>
              )}
              {onRobotPause && isRunning && (
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={onRobotPause}
                >
                  <Pause size={14} /> {isSteppingPaused ? 'Resume' : 'Pause'}
                </button>
              )}
              {onRobotStep && (
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={onRobotStep}
                  title="Execute one robot instruction at a time"
                >
                  <StepForward size={14} /> Step (1 Line)
                </button>
              )}
              {onRobotReset && (
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={onRobotReset}
                >
                  <RotateCcw size={13} /> Reset BYTE
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Rich Pixel-Art World Environment Scene for Worlds 1–8
  return (
    <div
      className={`mission-scene has-world-art theme-${world.slug} ${
        solved ? 'is-restored' : 'is-corrupted'
      }`}
    >
      {/* Unique 16-bit Pixel Art World Background */}
      <div
        className="scene-art-backdrop"
        style={{ backgroundImage: `url('./assets/backgrounds/world-${world.id}.jpg')` }}
        aria-hidden="true"
      />
      <div className="scene-art-scrim" aria-hidden="true" />

      {/* Animated Energy Particles when Restored */}
      {solved && (
        <div className="scene-energy-particles" aria-hidden="true">
          {[15, 35, 55, 75, 88].map((pct, i) => (
            <span
              key={pct}
              className="scene-spark"
              style={{
                left: `${pct}%`,
                backgroundColor: world.accentColor,
                animationDelay: `${i * 0.35}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="scene-inner">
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

        {/* Interactive Foreground Pixel-Art Stage (BYTE + World Props + Code Fragment) */}
        <div className="scene-foreground-stage">
          <div className="scene-actor-left">
            <BytePixelSprite state={byteSceneState} size={68} />
            <span className="actor-tag">BYTE</span>
          </div>

          <div className="scene-centrepiece">
            {world.slug === 'castle' ? (
              <SecurityDoorSprite isOpen={solved} size={118} />
            ) : world.slug === 'forest' ? (
              <div className="scene-prop-pair">
                <ChargingStationSprite active={solved} size={56} />
                <EnergyCrystalSprite size={34} color={solved ? '#34d399' : '#64748b'} />
              </div>
            ) : world.slug === 'boss' ? (
              bossHp > 0 ? (
                <div className="boss-bug-stage">
                  <svg viewBox="0 0 64 48" width="96" height="72" shapeRendering="crispEdges" aria-hidden="true">
                    <rect x="16" y="8" width="32" height="28" fill="#3b0764" />
                    <rect x="14" y="12" width="36" height="20" fill="#581c87" />
                    <rect x="16" y="10" width="32" height="2" fill="#f43f5e" />
                    <rect x="21" y="16" width="6" height="6" fill="#fb7185" />
                    <rect x="37" y="16" width="6" height="6" fill="#fb7185" />
                    <rect x="23" y="18" width="2" height="2" fill="#ffffff" />
                    <rect x="39" y="18" width="2" height="2" fill="#ffffff" />
                    <rect x="22" y="27" width="20" height="3" fill="#f43f5e" />
                    {/* Legs */}
                    <rect x="6" y="14" width="8" height="3" fill="#f43f5e" />
                    <rect x="50" y="14" width="8" height="3" fill="#f43f5e" />
                    <rect x="6" y="25" width="8" height="3" fill="#f43f5e" />
                    <rect x="50" y="25" width="8" height="3" fill="#f43f5e" />
                  </svg>
                  <span className="boss-status-label">VIRUS CORE ACTIVE</span>
                </div>
              ) : (
                <div className="boss-restored-badge">
                  <CodeFragmentSprite size={46} color="#34d399" collected />
                  <span>SYSTEM RESTORED • THE LOST CODE RECOVERED</span>
                </div>
              )
            ) : (
              <TerminalSprite online={solved} size={96} />
            )}
          </div>

          <div className="scene-actor-right">
            <CodeFragmentSprite
              size={44}
              color={world.accentColor}
              collected={solved}
            />
            <span className="actor-tag">
              {solved ? 'FRAGMENT OK' : 'CORRUPTED'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
