import React, { useState } from 'react';
import {
  Play,
  RotateCcw,
  Map,
  Award,
  Volume2,
  VolumeX,
  Sparkles,
  User,
  Terminal,
  ShieldAlert,
} from 'lucide-react';
import { BytePixelSprite, CodeFragmentSprite } from './PixelSprites';
import { sound } from '../engine/sound';

interface MainMenuProps {
  playerNickname: string;
  onChangeNickname: (name: string) => void;
  hasSavedProgress: boolean;
  completedCount: number;
  completedWorldsCount: number;
  totalXp: number;
  muted: boolean;
  onToggleMute: () => void;
  onStartNewOrFirst: () => void;
  onContinueAdventure: () => void;
  onOpenWorldMap: () => void;
  onOpenAchievements: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  playerNickname,
  onChangeNickname,
  hasSavedProgress,
  completedCount,
  completedWorldsCount,
  totalXp,
  muted,
  onToggleMute,
  onStartNewOrFirst,
  onContinueAdventure,
  onOpenWorldMap,
  onOpenAchievements,
}) => {
  const [editingName, setEditingName] = useState(false);

  return (
    <div className="cinematic-menu" role="region" aria-label="Python Adventure Main Menu">
      {/* Pixel-art Cyberpunk Night City Backdrop */}
      <div
        className="menu-city-backdrop"
        style={{ backgroundImage: "url('./assets/backgrounds/main-menu-city.jpg')" }}
        aria-hidden="true"
      />

      {/* Animated Atmospheric Layers: Drifting Clouds, Neon Flicker, Digital Particles, Scanlines */}
      <div className="menu-clouds-layer" aria-hidden="true" />
      <div className="menu-neon-pulse-layer" aria-hidden="true" />
      <div className="menu-particles-layer" aria-hidden="true">
        {[12, 24, 38, 52, 66, 78, 88].map((leftPct, idx) => (
          <span
            key={leftPct}
            className="digital-particle"
            style={{
              left: `${leftPct}%`,
              animationDelay: `${idx * 0.9}s`,
              animationDuration: `${5 + (idx % 3) * 2}s`,
            }}
          />
        ))}
      </div>
      <div className="menu-scanlines" aria-hidden="true" />

      {/* Main Overlay Content */}
      <div className="menu-content">
        <div className="menu-status-ribbon">
          <span className="menu-alert-pill">
            <ShieldAlert size={14} /> CITY POWER: {Math.max(8, Math.round((completedCount / 40) * 100))}% • VIRUS DETECTED
          </span>
          <button
            type="button"
            className="menu-sound-pill"
            onClick={() => {
              onToggleMute();
            }}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            <span>{muted ? 'SOUND OFF (CLASSROOM SAFE)' : 'SOUND ON'}</span>
          </button>
        </div>

        <div className="menu-hero-grid">
          <div className="menu-title-col">
            <div className="menu-kicker">
              <Terminal size={14} /> GATEWAY LEVEL 2 PYTHON RPG ADVENTURE
            </div>

            <h1 className="menu-title-glitch" data-text="PYTHON ADVENTURE">
              PYTHON ADVENTURE
              <span className="menu-title-sub">THE LOST CODE</span>
            </h1>

            <p className="menu-tagline">
              &ldquo;The city has lost its code. Only you can restore it.&rdquo;
            </p>

            {/* Player Nickname Tag (Privacy-first: no email or real name) */}
            <div className="menu-nickname-bar">
              <User size={15} className="nick-icon" />
              <span className="nick-label">CODER HANDLE:</span>
              {editingName ? (
                <input
                  type="text"
                  maxLength={18}
                  value={playerNickname}
                  autoFocus
                  onChange={(e) => onChangeNickname(e.target.value)}
                  onBlur={() => setEditingName(false)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setEditingName(false);
                  }}
                  className="nick-input"
                  aria-label="Enter your coder nickname"
                />
              ) : (
                <button
                  type="button"
                  className="nick-display-btn"
                  onClick={() => {
                    sound.click();
                    setEditingName(true);
                  }}
                  title="Click to change your coder nickname"
                >
                  <strong>{playerNickname}</strong>
                  <small>(Edit)</small>
                </button>
              )}
            </div>

            {/* Primary Game Menu Buttons */}
            <div className="menu-actions-grid">
              {hasSavedProgress ? (
                <>
                  <button
                    type="button"
                    className="menu-btn menu-btn-primary"
                    onClick={() => {
                      sound.machineActivate();
                      onContinueAdventure();
                    }}
                  >
                    <Play size={18} />
                    <span>CONTINUE ADVENTURE</span>
                    <small>{completedCount}/40 Missions Restored</small>
                  </button>

                  <button
                    type="button"
                    className="menu-btn menu-btn-secondary"
                    onClick={() => {
                      sound.click();
                      onStartNewOrFirst();
                    }}
                  >
                    <RotateCcw size={17} />
                    <span>START ADVENTURE</span>
                    <small>Jump to Mission 1</small>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="menu-btn menu-btn-primary menu-btn-wide"
                  onClick={() => {
                    sound.machineActivate();
                    onStartNewOrFirst();
                  }}
                >
                  <Play size={19} />
                  <span>START ADVENTURE</span>
                  <small>Begin restoring the digital city</small>
                </button>
              )}

              <button
                type="button"
                className="menu-btn menu-btn-outline"
                onClick={() => {
                  sound.click();
                  onOpenWorldMap();
                }}
              >
                <Map size={17} />
                <span>WORLD MAP</span>
                <small>8 Connected City Sectors</small>
              </button>

              <button
                type="button"
                className="menu-btn menu-btn-outline"
                onClick={() => {
                  sound.click();
                  onOpenAchievements();
                }}
              >
                <Award size={17} />
                <span>ACHIEVEMENTS</span>
                <small>Relics, XP &amp; Badges</small>
              </button>
            </div>
          </div>

          {/* Right Side: Live Animated BYTE Companion & Save Status Hologram */}
          <div className="menu-byte-stage">
            <div className="menu-holo-card">
              <div className="menu-holo-head">
                <span className="holo-dot" /> COMPANION UNIT: BYTE-01
              </div>

              <div className="menu-byte-showcase">
                <BytePixelSprite state={hasSavedProgress ? 'happy' : 'idle'} size={108} />
                <div className="menu-fragment-float">
                  <CodeFragmentSprite size={34} color="#38bdf8" collected />
                </div>
              </div>

              <p className="menu-byte-quote">
                {hasSavedProgress
                  ? `"Welcome back, ${playerNickname}! We have restored ${completedWorldsCount} of 8 city sectors so far. Ready for the next terminal?"`
                  : `"Greetings, ${playerNickname}! The Bug scrambled our city's Python code. Repair the terminals with me to recover the Lost Code!"`}
              </p>

              <div className="menu-mini-stats">
                <div>
                  <span>XP</span>
                  <strong>
                    <Sparkles size={13} /> {totalXp}
                  </strong>
                </div>
                <div>
                  <span>FRAGMENTS</span>
                  <strong>{completedCount}/40</strong>
                </div>
                <div>
                  <span>SECTORS</span>
                  <strong>{completedWorldsCount}/8</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
