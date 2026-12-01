import React, { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  Play,
  Sparkles,
  Trophy,
  Award,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { getMissionsForWorld } from '../data/missions';
import { ACHIEVEMENTS } from '../data/progression';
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

  const totalCompleted = completedSet.size;
  const overallPercent = Math.round((totalCompleted / 40) * 100);

  return (
    <div className="map-page">
      {/* Hero Banner */}
      <section className="kingdom-banner">
        <div>
          <span className="banner-kicker">INTERACTIVE KINGDOM MAP</span>
          <h1>Python Adventure: The Lost Code</h1>
          <p className="banner-tagline">
            Repair the Code. Restore the World. Become a Python Hero.
          </p>
        </div>

        <div className="kingdom-stats">
          <div className="stat-tile">
            <span className="stat-val">{totalCompleted}/40</span>
            <span className="stat-lbl">Fragments</span>
          </div>
          <div className="stat-tile">
            <span className="stat-val">{completedWorlds.length}/8</span>
            <span className="stat-lbl">Worlds Restored</span>
          </div>
          <div className="stat-tile">
            <span className="stat-val">{overallPercent}%</span>
            <span className="stat-lbl">Kingdom Fixed</span>
          </div>
          {(completedWorlds.includes(8) || totalCompleted >= 5) && (
            <button type="button" className="btn-secondary btn-sm" onClick={onOpenResults}>
              <Trophy size={15} /> Progress Report
            </button>
          )}
        </div>
      </section>

      {/* Interactive Kingdom Map + World Detail Panel */}
      <div className="map-workspace">
        <div className="map-canvas-card" aria-label="Digital Kingdom Map">
          <div className="map-svg-wrapper">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="map-paths-svg" aria-hidden="true">
              {/* Terrain backdrop blobs */}
              <ellipse cx="18" cy="60" rx="18" ry="26" fill="#064e3b" opacity="0.28" />
              <ellipse cx="48" cy="52" rx="22" ry="32" fill="#312e81" opacity="0.28" />
              <ellipse cx="78" cy="48" rx="18" ry="34" fill="#7f1d1d" opacity="0.22" />
              {/* Glowing path connecting all 8 worlds */}
              <polyline
                points={WORLDS.map((w) => `${w.mapPosition.x},${w.mapPosition.y}`).join(' ')}
                fill="none"
                stroke="#334155"
                strokeWidth="1.2"
                strokeDasharray="2 1.5"
              />
              {WORLDS.slice(0, -1).map((w, idx) => {
                const next = WORLDS[idx + 1];
                const restored = completedWorlds.includes(w.id);
                if (!restored) return null;
                return (
                  <line
                    key={w.id}
                    x1={w.mapPosition.x}
                    y1={w.mapPosition.y}
                    x2={next.mapPosition.x}
                    y2={next.mapPosition.y}
                    stroke={w.accentColor}
                    strokeWidth="1.3"
                  />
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
                    <span className="player-pin" title="Current Location">
                      <MapPin size={13} /> You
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
                  <span className="node-progress">{doneCount}/5</span>
                </button>
              );
            })}
          </div>

          {/* Mobile/compact accessible world switcher pills */}
          <div className="world-quick-strip" aria-label="Quick world list">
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

        {/* Selected World Mission Drawer */}
        <aside className="world-detail-card">
          <div className="world-detail-head" style={{ borderLeftColor: selectedWorld.accentColor }}>
            <span className="world-num-tag">WORLD {selectedWorld.id}</span>
            <h2>{selectedWorld.name}</h2>
            <p className="world-subtitle">{selectedWorld.subtitle}</p>
          </div>

          <p className="world-story">{selectedWorld.story}</p>
          <p className="world-obj">
            <strong>Goal:</strong> {selectedWorld.learningObjective}
          </p>

          <div className="world-reward-pill">
            <Sparkles size={15} />
            <span>
              World Reward: <strong>{selectedWorld.rewardName}</strong>
              {completedWorlds.includes(selectedWorld.id) ? ' (Collected!)' : ''}
            </span>
          </div>

          {!selectedUnlocked && (
            <div className="world-locked-note">
              <Lock size={15} /> Complete all 5 missions in World {selectedWorld.id - 1} to unlock{' '}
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
                      {done ? <CheckCircle2 size={16} /> : unlocked ? <Play size={14} /> : <Lock size={14} />}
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

      {/* Rewards & Achievements Shelf */}
      <section className="trophy-shelf">
        <div className="shelf-block">
          <h3>
            <Sparkles size={17} /> Collected World Relics ({completedWorlds.length}/8)
          </h3>
          <div className="relics-row">
            {WORLDS.map((w) => {
              const owned = completedWorlds.includes(w.id);
              return (
                <div key={w.id} className={`relic-chip ${owned ? 'is-owned' : 'is-missing'}`}>
                  <span className="relic-dot" style={{ background: owned ? w.accentColor : '#475569' }} />
                  <div>
                    <strong>{w.rewardName}</strong>
                    <small>{owned ? `World ${w.id} Restored` : `Restore World ${w.id}`}</small>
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
