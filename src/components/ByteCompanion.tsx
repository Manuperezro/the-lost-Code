import React from 'react';
import { Lightbulb, Sparkles } from 'lucide-react';

export type ByteMood = 'idle' | 'happy' | 'alert' | 'hint';

interface ByteCompanionProps {
  mood: ByteMood;
  message: string;
  hints: [string, string, string];
  hintsRevealed: number;
  onRequestHint: () => void;
}

const HINT_LABELS = ['Hint 1: Small Clue', 'Hint 2: Python Rule', 'Hint 3: Similar Example'];

export const ByteCompanion: React.FC<ByteCompanionProps> = ({
  mood,
  message,
  hints,
  hintsRevealed,
  onRequestHint,
}) => {
  const eyeColor =
    mood === 'happy'
      ? '#34d399'
      : mood === 'alert'
      ? '#fbbf24'
      : mood === 'hint'
      ? '#38bdf8'
      : '#67e8f9';

  return (
    <aside className={`byte-card mood-${mood}`} aria-label="BYTE Robot Companion">
      <div className="byte-top">
        <div className="byte-avatar" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="56" height="56">
            {/* Antenna */}
            <rect x="30" y="5" width="4" height="9" fill="#94a3b8" />
            <circle cx="32" cy="5" r="4" fill={eyeColor} />
            {/* Head frame */}
            <rect x="12" y="14" width="40" height="32" rx="6" fill="#1e293b" stroke={eyeColor} strokeWidth="2.5" />
            {/* Screen visor */}
            <rect x="17" y="20" width="30" height="18" rx="3" fill="#0f172a" />
            {/* Eyes */}
            {mood === 'happy' ? (
              <>
                <path d="M22 29 Q25 24 28 29" stroke={eyeColor} strokeWidth="3" fill="none" strokeLinecap="round" />
                <path d="M36 29 Q39 24 42 29" stroke={eyeColor} strokeWidth="3" fill="none" strokeLinecap="round" />
              </>
            ) : mood === 'alert' ? (
              <>
                <rect x="22" y="25" width="6" height="6" rx="1" fill={eyeColor} />
                <rect x="36" y="25" width="6" height="6" rx="1" fill={eyeColor} />
              </>
            ) : (
              <>
                <circle cx="25" cy="28" r="3.5" fill={eyeColor} />
                <circle cx="39" cy="28" r="3.5" fill={eyeColor} />
              </>
            )}
            {/* Mouth */}
            {mood === 'happy' ? (
              <path d="M26 34 Q32 38 38 34" stroke={eyeColor} strokeWidth="2" fill="none" strokeLinecap="round" />
            ) : (
              <rect x="27" y="34" width="10" height="2" rx="1" fill={eyeColor} opacity="0.8" />
            )}
            {/* Ears */}
            <rect x="7" y="24" width="5" height="12" rx="2" fill="#475569" />
            <rect x="52" y="24" width="5" height="12" rx="2" fill="#475569" />
            {/* Torso */}
            <rect x="20" y="48" width="24" height="11" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
            <rect x="28" y="51" width="8" height="4" rx="1" fill={eyeColor} />
          </svg>
        </div>

        <div className="byte-speech">
          <div className="byte-name-row">
            <span className="byte-name">BYTE</span>
            <span className="byte-role">Coding Companion</span>
          </div>
          <p className="byte-message">{message}</p>
        </div>
      </div>

      <div className="byte-hints-section">
        <div className="byte-hints-header">
          <button
            type="button"
            className="btn-hint"
            onClick={onRequestHint}
            disabled={hintsRevealed >= 3}
          >
            <Lightbulb size={15} />
            {hintsRevealed === 0
              ? 'Ask BYTE for Hint 1'
              : hintsRevealed < 3
              ? `Show Hint ${hintsRevealed + 1} of 3`
              : 'All 3 Hints Shown'}
          </button>
          <span className="hint-bonus-note">
            {hintsRevealed === 0 ? (
              <>
                <Sparkles size={13} /> No-hint bonus active (+25 XP)
              </>
            ) : (
              'Unlimited retries — take your time!'
            )}
          </span>
        </div>

        {hintsRevealed > 0 && (
          <div className="hints-list">
            {hints.slice(0, hintsRevealed).map((hintText, idx) => (
              <div key={idx} className="hint-item">
                <span className="hint-tag">{HINT_LABELS[idx]}</span>
                <pre className="hint-body">{hintText}</pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
};
