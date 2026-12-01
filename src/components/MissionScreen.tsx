import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  BookOpen,
  Trophy,
  Info,
} from 'lucide-react';
import { MissionDefinition, WorldDefinition } from '../types/game';
import { runPython, TerminalLine } from '../engine/pythonRunner';
import { CodeEditor } from './CodeEditor';
import { ByteCompanion, ByteMood } from './ByteCompanion';
import { VisualLearningTool } from './VisualLearningTool';
import { MissionScene } from './MissionScene';
import { sound } from '../engine/sound';

interface MissionScreenProps {
  world: WorldDefinition;
  mission: MissionDefinition;
  alreadyCompleted: boolean;
  savedCode?: string;
  onBackToMap: () => void;
  onAttempt: (missionId: number, savedCode?: string) => void;
  onHintUsed: (missionId: number, hintLevel: number) => void;
  onDraftChange: (missionId: number, code: string) => void;
  onMissionComplete: (missionId: number, hintsUsed: number, savedCode?: string) => void;
  onNextMission: () => void;
  hasNextMission: boolean;
  isFinalMission: boolean;
  onOpenResults: () => void;
  onOpenJournal: () => void;
  teacherShowSolution?: boolean;
}

export const MissionScreen: React.FC<MissionScreenProps> = ({
  world,
  mission,
  alreadyCompleted,
  savedCode,
  onBackToMap,
  onAttempt,
  onHintUsed,
  onDraftChange,
  onMissionComplete,
  onNextMission,
  hasNextMission,
  isFinalMission,
  onOpenResults,
  onOpenJournal,
  teacherShowSolution = false,
}) => {
  const [code, setCode] = useState<string>(savedCode ?? mission.starterCode ?? '');
  const [orderedIds, setOrderedIds] = useState<string[]>(
    mission.orderBlocks ? mission.orderBlocks.map((b) => b.id) : []
  );
  const [predictedOutput, setPredictedOutput] = useState('');
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [followUpId, setFollowUpId] = useState<string>('');
  const [customInputs, setCustomInputs] = useState<string[]>(mission.sampleInputs ?? []);

  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { kind: 'system', text: 'Ready. Click "Run Code" to test or "Check Solution" to verify.' },
  ]);
  const [errorLine, setErrorLine] = useState<number | undefined>(undefined);
  const [robotPos, setRobotPos] = useState<number>(alreadyCompleted && mission.robotTargetSpaces ? mission.robotTargetSpaces : 0);

  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [byteMood, setByteMood] = useState<ByteMood>(alreadyCompleted ? 'happy' : 'idle');
  const [byteMessage, setByteMessage] = useState(mission.byteIntro);
  const [solvedNow, setSolvedNow] = useState(alreadyCompleted);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Reset local state whenever mission ID changes
  useEffect(() => {
    setCode(savedCode ?? mission.starterCode ?? '');
    setOrderedIds(mission.orderBlocks ? mission.orderBlocks.map((b) => b.id) : []);
    setPredictedOutput('');
    setSelectedOptionId('');
    setFollowUpId('');
    setCustomInputs(mission.sampleInputs ?? []);
    setTerminalLines([
      { kind: 'system', text: 'Simulated Python Terminal ready. Test your code anytime!' },
    ]);
    setErrorLine(undefined);
    setRobotPos(alreadyCompleted && mission.robotTargetSpaces ? mission.robotTargetSpaces : 0);
    setHintsRevealed(0);
    setByteMood(alreadyCompleted ? 'happy' : 'idle');
    setByteMessage(mission.byteIntro);
    setSolvedNow(alreadyCompleted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id]);

  const orderBlockMap = useMemo(() => {
    const map: Record<string, string> = {};
    mission.orderBlocks?.forEach((b) => {
      map[b.id] = b.code;
    });
    return map;
  }, [mission.orderBlocks]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    setErrorLine(undefined);
    onDraftChange(mission.id, next);
  };

  const handleRunCode = () => {
    sound.run();
    const runnable =
      mission.kind === 'code-order'
        ? orderedIds.map((id) => orderBlockMap[id]).join('\n')
        : code;

    const result = runPython(runnable, { inputs: customInputs, maxIterations: 40 });
    setTerminalLines(
      result.terminalLines.length > 0
        ? result.terminalLines
        : [{ kind: 'system', text: '(Program finished with no printed output)' }]
    );
    setErrorLine(result.error?.line);
    if (mission.kind === 'robot-code') {
      setRobotPos(result.robotMoves);
    }

    if (!result.ok && result.error) {
      setByteMood('alert');
      setByteMessage(result.error.friendlyHint);
    } else {
      setByteMood('idle');
      setByteMessage('Your code ran without errors! Check the terminal output, then click "Check Solution".');
    }
  };

  const handleCheckSolution = () => {
    const res = mission.validate({
      code,
      orderedIds,
      predictedOutput,
      selectedOptionId,
      followUpId,
    });

    if (mission.kind === 'code-edit' || mission.kind === 'robot-code' || mission.kind === 'code-order') {
      const runnable =
        mission.kind === 'code-order'
          ? orderedIds.map((id) => orderBlockMap[id]).join('\n')
          : code;
      const runRes = runPython(runnable, { inputs: mission.sampleInputs ?? customInputs, maxIterations: 40 });
      setTerminalLines(
        runRes.terminalLines.length > 0
          ? runRes.terminalLines
          : [{ kind: 'system', text: '(No printed output)' }]
      );
      if (mission.kind === 'robot-code') {
        setRobotPos(runRes.robotMoves);
      }
    } else if (res.terminalOutput && res.terminalOutput.length > 0) {
      setTerminalLines(res.terminalOutput.map((line) => ({ kind: 'output', text: line })));
    }

    setErrorLine(res.errorLine);

    if (res.passed) {
      if (mission.orderInWorld === 5) {
        sound.worldComplete();
      } else {
        sound.success();
      }
      setSolvedNow(true);
      setByteMood('happy');
      setByteMessage(res.feedback);
      onMissionComplete(mission.id, hintsRevealed, code);
    } else {
      sound.error();
      setByteMood('alert');
      setByteMessage(res.feedback);
      onAttempt(mission.id, code);
    }
  };

  const handleReset = () => {
    sound.click();
    setCode(mission.starterCode ?? '');
    setOrderedIds(mission.orderBlocks ? mission.orderBlocks.map((b) => b.id) : []);
    setPredictedOutput('');
    setSelectedOptionId('');
    setFollowUpId('');
    setErrorLine(undefined);
    setRobotPos(0);
    setByteMood('idle');
    setByteMessage(mission.byteIntro);
    setTerminalLines([{ kind: 'system', text: 'Code reset to starting state.' }]);
  };

  const handleRequestHint = () => {
    if (hintsRevealed >= 3) return;
    sound.hint();
    const nextLevel = hintsRevealed + 1;
    setHintsRevealed(nextLevel);
    setByteMood('hint');
    setByteMessage(`Here is Hint ${nextLevel}! Read it carefully and try adjusting your solution.`);
    onHintUsed(mission.id, nextLevel);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= orderedIds.length) return;
    sound.click();
    const copy = [...orderedIds];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setOrderedIds(copy);
  };

  const handleDropBlock = (dropIndex: number) => {
    if (dragIdx === null || dragIdx === dropIndex) return;
    sound.click();
    const copy = [...orderedIds];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(dropIndex, 0, moved);
    setOrderedIds(copy);
    setDragIdx(null);
  };

  return (
    <div className="mission-layout">
      {/* Top Mission Header */}
      <div className="mission-top-bar">
        <button type="button" className="btn-ghost" onClick={onBackToMap}>
          <ArrowLeft size={16} /> World Map
        </button>

        <div className="mission-crumb">
          <span className="world-chip" style={{ borderColor: world.accentColor, color: world.accentColor }}>
            World {world.id}: {world.name}
          </span>
          <span className="mission-num-chip">
            Mission {mission.id} of 40 ({mission.orderInWorld}/5)
          </span>
          <span className="topic-chip">{mission.topicTag}</span>
        </div>

        <div className="mission-xp-pill">
          <Sparkles size={14} /> +{mission.xpReward} XP
        </div>
      </div>

      {/* Main 2-column Responsive Workspace */}
      <div className="mission-grid">
        {/* LEFT COLUMN: Story, Scene, Visual Tool, BYTE */}
        <div className="mission-left-col">
          <div className="mission-brief-card">
            <h2 className="mission-title">
              {mission.title}
              {solvedNow && (
                <span className="solved-badge">
                  <CheckCircle2 size={15} /> Restored
                </span>
              )}
            </h2>
            <p className="mission-story">{mission.story}</p>

            <div className="objective-box">
              <strong>Learning Objective:</strong> {mission.learningObjective}
            </div>

            <div className="task-box">
              <strong>Your Task:</strong>
              <p className="task-text">{mission.task}</p>
            </div>

            {mission.robotNote && (
              <div className="info-callout">
                <Info size={15} />
                <span>{mission.robotNote}</span>
              </div>
            )}
          </div>

          <MissionScene
            world={world}
            mission={mission}
            solved={solvedNow}
            robotPosition={robotPos}
          />

          {mission.visualTool && <VisualLearningTool config={mission.visualTool} />}

          <ByteCompanion
            mood={byteMood}
            message={byteMessage}
            hints={mission.hints}
            hintsRevealed={hintsRevealed}
            onRequestHint={handleRequestHint}
          />
        </div>

        {/* RIGHT COLUMN: Interactive Coding Engine, Terminal, Victory Card */}
        <div className="mission-right-col">
          {/* ENGINE 1 & 5: GUIDED CODE EDITOR / ROBOT CODE */}
          {(mission.kind === 'code-edit' || mission.kind === 'robot-code') && (
            <div className="workspace-panel">
              <CodeEditor
                value={code}
                onChange={handleCodeChange}
                starterCode={mission.starterCode ?? ''}
                lockedLines={mission.lockedLines}
                errorLine={errorLine}
                operatorHelpers={mission.operatorHelpers}
              />

              {mission.sampleInputs && mission.sampleInputs.length > 0 && (
                <div className="test-inputs-bar">
                  <span className="test-inputs-title">Simulated User Inputs (for Run Code):</span>
                  <div className="test-inputs-fields">
                    {customInputs.map((val, idx) => (
                      <label key={idx} className="test-input-field">
                        <span>{mission.inputLabels?.[idx] ?? `Input ${idx + 1}`}</span>
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => {
                            const next = [...customInputs];
                            next[idx] = e.target.value;
                            setCustomInputs(next);
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {mission.followUp && (
                <div className="followup-card">
                  <h4>{mission.followUp.prompt}</h4>
                  <div className="followup-options">
                    {mission.followUp.options.map((opt) => (
                      <label
                        key={opt.id}
                        className={`followup-option ${followUpId === opt.id ? 'is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={`followup-${mission.id}`}
                          value={opt.id}
                          checked={followUpId === opt.id}
                          onChange={() => {
                            sound.click();
                            setFollowUpId(opt.id);
                          }}
                        />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="action-row">
                <button type="button" className="btn-secondary" onClick={handleRunCode}>
                  <Play size={16} /> Run Code
                </button>
                <button type="button" className="btn-primary" onClick={handleCheckSolution}>
                  <CheckCircle2 size={16} /> Check Solution
                </button>
                <button type="button" className="btn-ghost" onClick={handleReset}>
                  <RotateCcw size={15} /> Reset Code
                </button>
              </div>
            </div>
          )}

          {/* ENGINE 2: CODE BLOCK ORDERING (Drag-and-drop + Accessible Up/Down buttons) */}
          {mission.kind === 'code-order' && mission.orderBlocks && (
            <div className="workspace-panel">
              <div className="panel-heading">
                <span>Arrange Python Lines (Drag or use Up / Down buttons)</span>
              </div>
              <div className="order-blocks-list" role="list">
                {orderedIds.map((id, idx) => (
                  <div
                    key={id}
                    role="listitem"
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropBlock(idx)}
                    className={`order-block-item ${dragIdx === idx ? 'is-dragging' : ''}`}
                  >
                    <span className="order-line-num">{idx + 1}</span>
                    <code className="order-code">{orderBlockMap[id]}</code>
                    <div className="order-btn-group">
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move line ${idx + 1} up`}
                        disabled={idx === 0}
                        onClick={() => moveBlock(idx, -1)}
                      >
                        <ArrowUp size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Move line ${idx + 1} down`}
                        disabled={idx === orderedIds.length - 1}
                        onClick={() => moveBlock(idx, 1)}
                      >
                        <ArrowDown size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="action-row">
                <button type="button" className="btn-secondary" onClick={handleRunCode}>
                  <Play size={16} /> Run Code
                </button>
                <button type="button" className="btn-primary" onClick={handleCheckSolution}>
                  <CheckCircle2 size={16} /> Check Order
                </button>
                <button type="button" className="btn-ghost" onClick={handleReset}>
                  <RotateCcw size={15} /> Reset
                </button>
              </div>
            </div>
          )}

          {/* ENGINE 3: PREDICT OUTPUT */}
          {mission.kind === 'predict-output' && mission.predictCode && (
            <div className="workspace-panel">
              <div className="panel-heading">
                <span>Read This Python Program</span>
              </div>
              <pre className="readonly-code-box">
                {mission.predictCode.split('\n').map((line, i) => (
                  <div key={i} className="readonly-code-line">
                    <span className="ro-num">{i + 1}</span>
                    <span>{line}</span>
                  </div>
                ))}
              </pre>
              <label className="predict-input-wrap">
                <span>Type the exact terminal output (one output per line):</span>
                <textarea
                  className="predict-textarea"
                  rows={5}
                  value={predictedOutput}
                  onChange={(e) => setPredictedOutput(e.target.value)}
                  placeholder={mission.predictPlaceholder}
                />
              </label>
              <div className="action-row">
                <button type="button" className="btn-primary" onClick={handleCheckSolution}>
                  <CheckCircle2 size={16} /> Check Prediction
                </button>
                <button type="button" className="btn-ghost" onClick={handleReset}>
                  <RotateCcw size={15} /> Clear
                </button>
              </div>
            </div>
          )}

          {/* ENGINE 4: IDENTIFY DATA TYPE / VALUE */}
          {mission.kind === 'identify-value' && mission.identifyOptions && (
            <div className="workspace-panel">
              <div className="panel-heading">
                <span>Inspect the Potion Code Labels</span>
              </div>
              <div className="identify-grid">
                {mission.identifyOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`identify-card ${selectedOptionId === opt.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      sound.click();
                      setSelectedOptionId(opt.id);
                    }}
                  >
                    <span className="identify-title">{opt.label}</span>
                    <code className="identify-code">{opt.code}</code>
                  </button>
                ))}
              </div>
              <div className="action-row">
                <button type="button" className="btn-primary" onClick={handleCheckSolution}>
                  <CheckCircle2 size={16} /> Check Selection
                </button>
                <button type="button" className="btn-ghost" onClick={handleReset}>
                  <RotateCcw size={15} /> Reset
                </button>
              </div>
            </div>
          )}

          {/* SIMULATED TERMINAL */}
          <div className="terminal-card" aria-live="polite">
            <div className="terminal-header">
              <div className="terminal-title">
                <Terminal size={14} /> Simulated Python Terminal
              </div>
              <span className="terminal-tag">Level 2 Safe Sandbox</span>
            </div>
            <div className="terminal-body">
              {terminalLines.map((line, i) => (
                <div key={i} className={`term-line term-${line.kind}`}>
                  {line.kind === 'output' && <span className="term-prompt">&gt;&gt;&gt;</span>}
                  <span>{line.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* TEACHER WORKED SOLUTION PREVIEW (ONLY WHEN TEACHER DEMO MODE ENABLED) */}
          {teacherShowSolution && (
            <div className="teacher-solution-box">
              <div className="teacher-sol-head">Teacher Demo — Worked Solution</div>
              <pre>{mission.workedSolution}</pre>
            </div>
          )}

          {/* POST-COMPLETION REWARD & EXPLANATION CARD */}
          {solvedNow && (
            <div className="victory-card">
              <div className="victory-header">
                <Trophy size={20} className="victory-icon" />
                <div>
                  <h3>Mission Restored!</h3>
                  <p className="fragment-reward">Collected: {mission.fragmentName}</p>
                </div>
              </div>

              <div className="why-works-box">
                <strong>Why this works:</strong> {mission.whyItWorks}
              </div>

              {mission.orderInWorld === 5 && (
                <div className="world-reward-banner">
                  <Sparkles size={16} />
                  <span>
                    World {world.id} Complete! Reward unlocked: <strong>{world.rewardName}</strong>
                  </span>
                </div>
              )}

              <div className="victory-actions">
                <button type="button" className="btn-ghost btn-sm" onClick={onOpenJournal}>
                  <BookOpen size={15} /> Read Unlocked Note
                </button>

                {isFinalMission ? (
                  <button type="button" className="btn-primary" onClick={onOpenResults}>
                    View Final Victory Summary <ArrowRight size={16} />
                  </button>
                ) : hasNextMission ? (
                  <button type="button" className="btn-primary" onClick={onNextMission}>
                    Next Mission <ArrowRight size={16} />
                  </button>
                ) : (
                  <button type="button" className="btn-primary" onClick={onBackToMap}>
                    Return to World Map <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
