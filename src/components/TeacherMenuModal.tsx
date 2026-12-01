import React, { useMemo, useState } from 'react';
import {
  GraduationCap,
  Unlock,
  Eye,
  RotateCcw,
  X,
  Play,
  Info,
  Search,
} from 'lucide-react';
import { WORLDS } from '../data/worlds';
import { ALL_MISSIONS } from '../data/missions';

interface TeacherMenuModalProps {
  open: boolean;
  onClose: () => void;
  unlockAll: boolean;
  onToggleUnlockAll: () => void;
  demoBanner: boolean;
  onToggleDemoBanner: () => void;
  onJumpToMission: (missionId: number) => void;
  onResetProgress: () => void;
}

export const TeacherMenuModal: React.FC<TeacherMenuModalProps> = ({
  open,
  onClose,
  unlockAll,
  onToggleUnlockAll,
  demoBanner,
  onToggleDemoBanner,
  onJumpToMission,
  onResetProgress,
}) => {
  const [worldFilter, setWorldFilter] = useState<number>(0);
  const [query, setQuery] = useState('');
  const [expandedSolutionId, setExpandedSolutionId] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const filteredMissions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_MISSIONS.filter((m) => {
      if (worldFilter > 0 && m.worldId !== worldFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.topicTag.toLowerCase().includes(q) ||
        m.learningObjective.toLowerCase().includes(q)
      );
    });
  }, [worldFilter, query]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Teacher Classroom Menu">
      <div className="modal-card modal-wide">
        <div className="modal-header">
          <div className="modal-title-group">
            <GraduationCap size={22} />
            <div>
              <h2>Teacher & Classroom Menu</h2>
              <p>Local Classroom Demonstration Tool (Browser-Only — no server or student login)</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close Teacher Menu">
            <X size={18} />
          </button>
        </div>

        <div className="teacher-notice">
          <Info size={16} />
          <span>
            <strong>Local Demo Mode:</strong> Changes here only affect this browser tab/device. Use
            these controls to demonstrate any world, topic, or worked solution on a classroom screen.
          </span>
        </div>

        <div className="teacher-toggles">
          <label className="toggle-card">
            <div>
              <strong>
                <Unlock size={15} /> Unlock All 8 Worlds & 40 Missions
              </strong>
              <p>Jump straight to any world, mission, or Code Journal note during a lesson.</p>
            </div>
            <input type="checkbox" checked={unlockAll} onChange={onToggleUnlockAll} />
          </label>

          <label className="toggle-card">
            <div>
              <strong>
                <Eye size={15} /> Classroom Demo Mode (Show Worked Solutions)
              </strong>
              <p>Displays a "Classroom Demo" banner and worked solution panel inside missions.</p>
            </div>
            <input type="checkbox" checked={demoBanner} onChange={onToggleDemoBanner} />
          </label>
        </div>

        <div className="teacher-browser-controls">
          <select
            aria-label="Filter by world"
            value={worldFilter}
            onChange={(e) => setWorldFilter(Number(e.target.value))}
          >
            <option value={0}>All 8 Worlds (40 Missions)</option>
            {WORLDS.map((w) => (
              <option key={w.id} value={w.id}>
                World {w.id}: {w.name} — {w.subtitle}
              </option>
            ))}
          </select>

          <div className="teacher-search">
            <Search size={15} />
            <input
              type="text"
              placeholder="Filter by topic (e.g. while, float, elif, range)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="teacher-mission-list">
          {filteredMissions.map((m) => {
            const world = WORLDS.find((w) => w.id === m.worldId)!;
            const showSol = expandedSolutionId === m.id;
            return (
              <div key={m.id} className="teacher-mission-row">
                <div className="tmr-main">
                  <div>
                    <span className="tmr-world">
                      W{m.worldId} · M{m.id}
                    </span>{' '}
                    <strong>{m.title}</strong>{' '}
                    <span className="tmr-topic">({m.topicTag})</span>
                    <div className="tmr-obj">
                      {world.name}: {m.learningObjective}
                    </div>
                  </div>
                  <div className="tmr-actions">
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => setExpandedSolutionId(showSol ? null : m.id)}
                    >
                      <Eye size={14} /> {showSol ? 'Hide Solution' : 'Worked Solution'}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => {
                        if (!unlockAll) onToggleUnlockAll();
                        onJumpToMission(m.id);
                        onClose();
                      }}
                    >
                      <Play size={14} /> Open Mission
                    </button>
                  </div>
                </div>
                {showSol && (
                  <pre className="tmr-solution">{m.workedSolution}</pre>
                )}
              </div>
            );
          })}
        </div>

        <div className="teacher-footer">
          {!confirmReset ? (
            <button
              type="button"
              className="btn-danger-ghost"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={15} /> Reset Local Adventure Progress
            </button>
          ) : (
            <div className="confirm-inline">
              <span>Reset all saved missions, XP, and achievements on this browser?</span>
              <button
                type="button"
                className="btn-danger btn-sm"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Yes, Reset Everything
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
