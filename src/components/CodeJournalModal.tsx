import React, { useMemo, useState } from 'react';
import { BookOpen, Lock, X, AlertCircle, Lightbulb } from 'lucide-react';
import { JOURNAL_ENTRIES } from '../data/journal';
import { JournalTopicId } from '../types/game';

interface CodeJournalModalProps {
  open: boolean;
  onClose: () => void;
  unlockedIds: Set<JournalTopicId>;
}

export const CodeJournalModal: React.FC<CodeJournalModalProps> = ({
  open,
  onClose,
  unlockedIds,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    JOURNAL_ENTRIES.forEach((e) => set.add(e.category));
    return Array.from(set);
  }, []);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return JOURNAL_ENTRIES;
    return JOURNAL_ENTRIES.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Code Journal">
      <div className="modal-card modal-wide">
        <div className="modal-header">
          <div className="modal-title-group">
            <BookOpen size={20} />
            <div>
              <h2>Code Journal — Python Revision Notes</h2>
              <p>
                Unlocked {unlockedIds.size} of {JOURNAL_ENTRIES.length} topics (complete missions to unlock more!)
              </p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close Code Journal">
            <X size={18} />
          </button>
        </div>

        <div className="journal-filters">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="journal-grid">
          {filtered.map((entry) => {
            const isUnlocked = unlockedIds.has(entry.id);
            return (
              <article
                key={entry.id}
                className={`journal-entry ${isUnlocked ? 'is-unlocked' : 'is-locked'}`}
              >
                <div className="je-head">
                  <span className="je-cat">{entry.category}</span>
                  <h3>{entry.title}</h3>
                </div>

                {isUnlocked ? (
                  <>
                    <p className="je-def">{entry.definition}</p>
                    <pre className="je-code">{entry.example}</pre>
                    <div className="je-mistake">
                      <AlertCircle size={14} />
                      <span>
                        <strong>Common mistake:</strong> {entry.commonMistake}
                      </span>
                    </div>
                    <div className="je-tip">
                      <Lightbulb size={14} />
                      <span>
                        <strong>Tip:</strong> {entry.tip}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="je-locked-msg">
                    <Lock size={16} />
                    <span>Complete related missions in the adventure to unlock this revision note.</span>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
