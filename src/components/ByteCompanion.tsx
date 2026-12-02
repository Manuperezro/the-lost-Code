import React, { useState } from 'react';
import { Lightbulb, Sparkles, Eye, EyeOff } from 'lucide-react';
import { BytePixelSprite, ByteSpriteState } from './PixelSprites';
import { sound } from '../engine/sound';

export type ByteMood = 'idle' | 'happy' | 'alert' | 'hint' | 'thinking' | 'celebrating';

interface ByteCompanionProps {
  mood: ByteMood;
  message: string;
  hints: [string, string, string];
  hintsRevealed: number;
  onRequestHint: () => void;
  workedSolution?: string;
}

const HINT_LABELS = [
  'Hint 1: Concept Clue',
  'Hint 2: Spot the Problem',
  'Hint 3: Partial Worked Example',
];

function mapMoodToSpriteState(mood: ByteMood): ByteSpriteState {
  switch (mood) {
    case 'happy':
      return 'happy';
    case 'celebrating':
      return 'celebrating';
    case 'alert':
      return 'confused';
    case 'hint':
    case 'thinking':
      return 'thinking';
    default:
      return 'idle';
  }
}

export const ByteCompanion: React.FC<ByteCompanionProps> = ({
  mood,
  message,
  hints,
  hintsRevealed,
  onRequestHint,
  workedSolution,
}) => {
  const [revealFullSolution, setRevealFullSolution] = useState(false);

  return (
    <aside className={`byte-card mood-${mood}`} aria-label="BYTE Robot Companion">
      <div className="byte-top">
        <div className="byte-avatar" aria-hidden="true">
          <BytePixelSprite state={mapMoodToSpriteState(mood)} size={62} />
        </div>

        <div className="byte-speech">
          <div className="byte-name-row">
            <span className="byte-name">BYTE-01</span>
            <span className="byte-role">Robot Companion</span>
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

        {/* Only reveal complete solution if the student explicitly requests it after seeing all 3 hints */}
        {hintsRevealed >= 3 && workedSolution && (
          <div className="explicit-solution-wrap">
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => {
                sound.click();
                setRevealFullSolution((prev) => !prev);
              }}
            >
              {revealFullSolution ? <EyeOff size={14} /> : <Eye size={14} />}
              {revealFullSolution
                ? 'Hide Complete Solution'
                : 'Still stuck? Request Complete Solution'}
            </button>
            {revealFullSolution && (
              <div className="explicit-solution-box">
                <span className="hint-tag">Requested Solution (Study it, then type it yourself!)</span>
                <pre className="hint-body">{workedSolution}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
