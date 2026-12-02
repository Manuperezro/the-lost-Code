import React, { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Play,
  Sparkles,
  Trophy,
  Award,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { getMissionsForWorld } from '../data/missions';
import { ACHIEVEMENTS } from '../data/progression';
import { BytePixelSprite, CodeFragmentSprite } from './PixelSprites';
import { sound } from '../engine/sound';

interface WorldMapProps {
  completedSet: Set<number>;
  completedWorlds: number[];
  unlockedAchievements: string[];
  isWorldUnlocked: (worldId: number) => boolean;
  isMissionUnlocked: (missionId: number) => boolean;
  lastPlayedWorldId: number;
  onSelectMission: (missionId: number) => void;
  onOpenResults: () => void;
}

const SECTOR_CODENAMES: Record<number, string> = {
  1: 'Sector 01 • The Broken Terminal',
  2: 'Sector 02 • The Memory Factory',
  3: 'Sector 03 • Data Type & Operator Lab',
  4: 'Sector 04 • The Security Gates',
  5: 'Sector 05 • The Robot Factory',
  6: 'Sector 06 • Geothermal Loop Core',
  7: 'Sector 07 • Comms & Currency Station',
  8: 'Sector 08 • Central Supercomputer Core',
};

export const WorldMap: React.FC<WorldMapProps> = ({
  completedSet,
  completedWorlds,
  unlockedAchievements,
  isWorldUnlocked,
  isMissionUnlocked,
  lastPlayedWorldId,
  onSelectMission,
  onOpenResults,
}) => {
  const [selectedWorldId, setSelectedWorldId] = useState<number>(lastPlayedWorldId || 1);

  const selectedWorld = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];
  const worldMissions = getMissionsForWorld(selectedWorld.id);
  const selectedUnlocked = isWorldUnlocked(selectedWorld.id);
  const selectedRestored = completedWorlds.includes(selectedWorld.id);

  const totalCompleted = completedSet.size;
  const overallPercent = Math.round((totalCompleted / 40) * 100);

  return (
    <div className="map-page">
      {/* Futuristic City Restoration Header */}
      <section className="kingdom-banner">
        <div>
          <span className="banner-kicker">
            <Zap size={13} /> NEO-PYTHON METROPOLIS • INTERACTIVE ADVENTURE MAP
          </span>
          <h1>Restore the Digital City</h1>
          <p className="banner-tagline">
            Travel across 8 connected city sectors, repair broken Python code, and recover all Code Fragments.
          </p>
        </div>

        <div className="kingdom-stats">
          <div className="stat-tile">
            <span className="stat-val">{totalCompleted}/40</span>
            <span className="stat-lbl">Code Fragments</span>
          </div>
          <div className="stat-tile">
            <span className="stat-val">{completedWorlds.length}/8</span>
            <span className="stat-lbl">Sectors Powered</span>
          </div>
          <div className="stat-tile">
            <span className="stat-val">{overallPercent}%</span>
            <span className="stat-lbl">City Power</span>
          </div>
          {(completedWorlds.includes(8) || totalCompleted >= 3) && (
            <button type="button" className="btn-secondary btn-sm" onClick={onOpenResults}>
              <Trophy size={15} /> Final Report
            </button>
          )}
        </div>
      </section>

      {/* Interactive Pixel-Art City Map + Selected Sector Mission Panel */}
      <div className="map-workspace">
        <div className="map-canvas-card" aria-label="Digital City Adventure Map">
          <div
            className="map-svg-wrapper has-pixel-map"
            style={{
              backgroundImage: "url('./assets/backgrounds/city-world-map.jpg')",
            }}
          >
            <div className="map-vignette" aria-hidden="true" />
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="map-paths-svg"
              aria-hidden="true"
            >
              <defs>
                <filter id="neon-path-glow">
                  <feGaussianBlur stdDeviation="0.9" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {/* Dormant dashed circuit path connecting all 8 worlds */}
              <polyline
                points={WORLDS.map((w) => `${w.mapPosition.x},${w.mapPosition.y}`).join(' ')}
                fill="none"
                stroke="#475569"
                strokeWidth="1.2"
                strokeDasharray="2 1.6"
                opacity="0.7"
              />
              {/* Animated energised conduits between completed/unlocked sectors */}
              {WORLDS.slice(0, -1).map((w, idx) => {
                const next = WORLDS[idx + 1];
                const restored = completedWorlds.includes(w.id);
                if (!restored) return null;
                return (
                  <g key={w.id}>
                    <line
                      x1={w.mapPosition.x}
                      y1={w.mapPosition.y}
                      x2={next.mapPosition.x}
                      y2={next.mapPosition.y}
                      stroke={w.accentColor}
                      strokeWidth="1.8"
                      filter="url(#neon-path-glow)"
                    />
                    <line
                      x1={w.mapPosition.x}
                      y1={w.mapPosition.y}
                      x2={next.mapPosition.x}
                      y2={next.mapPosition.y}
                      stroke="#ffffff"
                      strokeWidth="0.9"
                      strokeDasharray="2 3"
                      className="map-energy-flow"
                    />
                  </g>
                );
              })}
            </svg>

            {WORLDS.map((w) => {
              const unlocked = isWorldUnlocked(w.id);
              const restored = completedWorlds.includes(w.id);
              const wMissions = getMissionsForWorld(w.id);
              const doneCount = wMissions.filter((m) => completedSet.has(m.id)).length;
              const isSelected = selectedWorldId === w.id;
              const isCurrentLoc = lastPlayedWorldId === w.id;

              return (
                <button
                  key={w.id}
                  type="button"
                  className={`map-node ${unlocked ? 'is-unlocked' : 'is-locked'} ${
                    restored ? 'is-restored' : ''
                  } ${isSelected ? 'is-selected' : ''}`}
                  style={{
                    left: `${w.mapPosition.x}%`,
                    top: `${w.mapPosition.y}%`,
                    '--node-accent': w.accentColor,
                  } as React.CSSProperties}
                  onClick={() => {
                    sound.click();
                    setSelectedWorldId(w.id);
                  }}
                >
                  {isCurrentLoc && (
                    <span className="player-pin player-byte-pin" title="Current Location">
                      <BytePixelSprite state={restored ? 'celebrating' : 'idle'} size={24} />
                      <span>BYTE</span>
                    </span>
                  )}
                  <span className="node-circle">
                    {restored ? (
                      <CheckCircle2 size={18} />
                    ) : unlocked ? (
                      <span>{w.id}</span>
                    ) : (
                      <Lock size={15} />
                    )}
                  </span>
                  <span className="node-label">{w.name}</span>
                  <span className="node-progress">
                    {restored ? 'POWER ON' : unlocked ? `${doneCount}/5` : 'LOCKED'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile/compact accessible world switcher pills */}
          <div className="world-quick-strip" aria-label="Quick sector list">
            {WORLDS.map((w) => {
              const unlocked = isWorldUnlocked(w.id);
              const restored = completedWorlds.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  className={`world-strip-pill ${selectedWorldId === w.id ? 'active' : ''} ${
                    restored ? 'done' : ''
                  }`}
                  onClick={() => {
                    sound.click();
                    setSelectedWorldId(w.id);
                  }}
                >
                  {!unlocked && <Lock size={11} />}
                  {restored && <CheckCircle2 size={11} />}
                  W{w.id}: {w.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected World Mission Drawer with Pixel-Art World Preview Thumbnail */}
        <aside className="world-detail-card">
          <div
            className={`world-preview-banner ${selectedRestored ? 'is-powered' : 'is-offline'}`}
            style={{
              backgroundImage: `url('./assets/backgrounds/world-${selectedWorld.id}.jpg')`,
            }}
          >
            <div className="world-preview-overlay">
              <span
                className="world-sector-tag"
                style={{ borderColor: selectedWorld.accentColor, color: selectedWorld.accentColor }}
              >
                {SECTOR_CODENAMES[selectedWorld.id] ?? `WORLD ${selectedWorld.id}`}
              </span>
              <span className={`sector-power-badge ${selectedRestored ? 'on' : selectedUnlocked ? 'partial' : 'off'}`}>
                {selectedRestored ? 'ONLINE' : selectedUnlocked ? 'REPAIR IN PROGRESS' : 'LOCKED'}
              </span>
            </div>
          </div>

          <div className="world-detail-head" style={{ borderLeftColor: selectedWorld.accentColor }}>
            <h2>{selectedWorld.name}</h2>
            <p className="world-subtitle">{selectedWorld.subtitle}</p>
          </div>

          <p className="world-story">{selectedWorld.story}</p>
          <p className="world-obj">
            <strong>Mission Goal:</strong> {selectedWorld.learningObjective}
          </p>

          <div className="world-reward-pill">
            <CodeFragmentSprite
              size={24}
              color={selectedWorld.accentColor}
              collected={selectedRestored}
            />
            <span>
              Code Fragment &amp; Relic: <strong>{selectedWorld.rewardName}</strong>
              {selectedRestored ? ' (Recovered!)' : ''}
            </span>
          </div>

          {!selectedUnlocked && (
            <div className="world-locked-note">
              <Lock size={15} /> Restore all 5 terminals in World {selectedWorld.id - 1} to power up{' '}
              {selectedWorld.name} (or use the Teacher Menu for classroom demos).
            </div>
          )}

          <div className="mission-list">
            {worldMissions.map((m) => {
              const done = completedSet.has(m.id);
              const unlocked = isMissionUnlocked(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  className={`mission-list-item ${done ? 'is-done' : ''} ${
                    unlocked ? 'is-open' : 'is-locked'
                  }`}
                  onClick={() => {
                    sound.click();
                    onSelectMission(m.id);
                  }}
                >
                  <div className="mli-left">
                    <span className="mli-badge">
                      {done ? (
                        <CheckCircle2 size={16} />
                      ) : unlocked ? (
                        <Play size={14} />
                      ) : (
                        <Lock size={14} />
                      )}
                    </span>
                    <div>
                      <div className="mli-title">
                        M{m.id}: {m.title}
                      </div>
                      <div className="mli-meta">{m.topicTag}</div>
                    </div>
                  </div>
                  <ChevronRight size={16} className="mli-arrow" />
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Collected Code Fragments & Achievements Vault */}
      <section className="trophy-shelf" id="achievements-section">
        <div className="shelf-block">
          <h3>
            <Sparkles size={17} /> Recovered Code Fragments &amp; Relics ({completedWorlds.length}/8)
          </h3>
          <div className="relics-row">
            {WORLDS.map((w) => {
              const owned = completedWorlds.includes(w.id);
              return (
                <div key={w.id} className={`relic-chip ${owned ? 'is-owned' : 'is-missing'}`}>
                  <CodeFragmentSprite size={26} color={w.accentColor} collected={owned} />
                  <div>
                    <strong>{w.rewardName}</strong>
                    <small>{owned ? `World ${w.id} Online` : `Restore World ${w.id}`}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="shelf-block">
          <h3>
            <Award size={17} /> Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
          </h3>
          <div className="achievements-grid">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = unlockedAchievements.includes(ach.id);
              return (
                <div key={ach.id} className={`ach-card ${unlocked ? 'is-unlocked' : 'is-locked'}`}>
                  <div className="ach-title">
                    {unlocked ? <CheckCircle2 size={14} /> : <Lock size={14} />}
                    <span>{ach.title}</span>
                  </div>
                  <p>{ach.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
