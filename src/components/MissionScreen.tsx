import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Info,
  StepForward,
  Gamepad2,
  Code2,
} from 'lucide-react';
import { MissionDefinition, WorldDefinition } from '../types/game';
import { runPython, TerminalLine } from '../engine/pythonRunner';
import { CodeEditor } from './CodeEditor';
import { ByteCompanion, ByteMood } from './ByteCompanion';
import { VisualLearningTool } from './VisualLearningTool';
import { MissionScene } from './MissionScene';
import { BytePixelSprite, CodeFragmentSprite } from './PixelSprites';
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
  const [selectedOrderIdx, setSelectedOrderIdx] = useState<number | null>(null);
  const [predictedOutput, setPredictedOutput] = useState('');
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [followUpId, setFollowUpId] = useState<string>('');
  const [customInputs, setCustomInputs] = useState<string[]>(mission.sampleInputs ?? []);

  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { kind: 'system', text: 'Ready. Click "Run Code" to test or "Check Solution" to verify.' },
  ]);
  const [errorLine, setErrorLine] = useState<number | undefined>(undefined);
  const [activeLine, setActiveLine] = useState<number | undefined>(undefined);
  const [robotPos, setRobotPos] = useState<number>(
    alreadyCompleted && mission.robotTargetSpaces ? mission.robotTargetSpaces : 0
  );
  const [isAnimatingRun, setIsAnimatingRun] = useState(false);
  const [isSteppingPaused, setIsSteppingPaused] = useState(false);
  const [stepCursor, setStepCursor] = useState(0);
  const [activeStepLabel, setActiveStepLabel] = useState<string | undefined>(undefined);

  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [byteMood, setByteMood] = useState<ByteMood>(alreadyCompleted ? 'celebrating' : 'idle');
  const [byteMessage, setByteMessage] = useState(mission.byteIntro);
  const [solvedNow, setSolvedNow] = useState(alreadyCompleted);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Responsive mobile view switcher: GAME VIEW vs CODE VIEW
  const [mobileView, setMobileView] = useState<'game' | 'code'>('game');

  const animTimerRef = useRef<number | null>(null);
  const pausedRef = useRef(false);

  const clearAnimTimer = () => {
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAnimTimer();
  }, []);

  // Reset local state whenever mission ID changes
  useEffect(() => {
    clearAnimTimer();
    setCode(savedCode ?? mission.starterCode ?? '');
    setOrderedIds(mission.orderBlocks ? mission.orderBlocks.map((b) => b.id) : []);
    setSelectedOrderIdx(null);
    setPredictedOutput('');
    setSelectedOptionId('');
    setFollowUpId('');
    setCustomInputs(mission.sampleInputs ?? []);
    setTerminalLines([
      { kind: 'system', text: 'Simulated Python Terminal ready. Test your code anytime!' },
    ]);
    setErrorLine(undefined);
    setActiveLine(undefined);
    setRobotPos(alreadyCompleted && mission.robotTargetSpaces ? mission.robotTargetSpaces : 0);
    setIsAnimatingRun(false);
    setIsSteppingPaused(false);
    setStepCursor(0);
    setActiveStepLabel(undefined);
    setHintsRevealed(0);
    setByteMood(alreadyCompleted ? 'celebrating' : 'idle');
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

  // Build ordered executable line numbers for line-by-line highlighting & robot stepping
  const getExecutableSteps = (sourceCode: string, totalRobotMoves: number) => {
    const rawLines = sourceCode.replace(/\r\n/g, '\n').split('\n');
    const moveLineNums: number[] = [];
    const allNonEmptyLineNums: number[] = [];
    rawLines.forEach((ln, idx) => {
      const trimmed = ln.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      allNonEmptyLineNums.push(idx + 1);
      if (trimmed.includes('move_right') || trimmed.includes('move_forward')) {
        moveLineNums.push(idx + 1);
      }
    });

    if (mission.kind === 'robot-code' && totalRobotMoves > 0) {
      const steps: Array<{ line: number; pos: number; label: string }> = [];
      for (let i = 1; i <= totalRobotMoves; i++) {
        const ln = moveLineNums[(i - 1) % Math.max(1, moveLineNums.length)] ?? allNonEmptyLineNums[0] ?? 1;
        steps.push({
          line: ln,
          pos: i,
          label: `Executing Line ${ln} → Step ${i} of ${totalRobotMoves}`,
        });
      }
      return steps;
    }

    return allNonEmptyLineNums.map((ln, i) => ({
      line: ln,
      pos: 0,
      label: `Running Line ${ln} (${i + 1}/${allNonEmptyLineNums.length})`,
    }));
  };

  const handleRunCode = () => {
    clearAnimTimer();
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

    if (!result.ok && result.error) {
      setActiveLine(result.error.line);
      setIsAnimatingRun(false);
      setByteMood('alert');
      setByteMessage(result.error.friendlyHint);
      return;
    }

    // Animate line-by-line execution so student sees CODE -> ACTION -> RESULT
    const steps = getExecutableSteps(runnable, result.robotMoves);
    if (steps.length > 0) {
      setIsAnimatingRun(true);
      setIsSteppingPaused(false);
      pausedRef.current = false;
      setRobotPos(0);
      setStepCursor(0);

      let idx = 0;
      const runNext = () => {
        if (pausedRef.current) {
          animTimerRef.current = window.setTimeout(runNext, 180);
          return;
        }
        if (idx >= steps.length) {
          setIsAnimatingRun(false);
          setActiveLine(undefined);
          setActiveStepLabel(
            mission.kind === 'robot-code'
              ? `Finished! BYTE reached Tile ${result.robotMoves}`
              : undefined
          );
          setByteMood('happy');
          setByteMessage(
            'Your code ran without errors! Check the visual result and terminal output, then click "Check Solution".'
          );
          return;
        }
        const st = steps[idx];
        setActiveLine(st.line);
        setActiveStepLabel(st.label);
        setStepCursor(idx + 1);
        if (mission.kind === 'robot-code') {
          sound.robotStep();
          setRobotPos(st.pos);
        }
        idx += 1;
        animTimerRef.current = window.setTimeout(runNext, mission.kind === 'robot-code' ? 420 : 220);
      };
      runNext();
    } else {
      setByteMood('idle');
      setByteMessage('Your code ran without errors! Check the terminal output, then click "Check Solution".');
    }
  };

  // Single-instruction STEP execution (Section 8 & 13)
  const handleStepOnce = () => {
    clearAnimTimer();
    setIsAnimatingRun(false);
    const runnable =
      mission.kind === 'code-order'
        ? orderedIds.map((id) => orderBlockMap[id]).join('\n')
        : code;
    const result = runPython(runnable, { inputs: customInputs, maxIterations: 40 });
    if (!result.ok && result.error) {
      sound.error();
      setErrorLine(result.error.line);
      setActiveLine(result.error.line);
      setTerminalLines(result.terminalLines);
      setByteMood('alert');
      setByteMessage(result.error.friendlyHint);
      return;
    }

    const steps = getExecutableSteps(runnable, result.robotMoves);
    if (steps.length === 0) return;

    const nextIdx = stepCursor >= steps.length ? 0 : stepCursor;
    const st = steps[nextIdx];
    sound.robotStep();
    setActiveLine(st.line);
    setActiveStepLabel(st.label);
    setStepCursor(nextIdx + 1);
    if (mission.kind === 'robot-code') {
      setRobotPos(st.pos);
    }
    setTerminalLines(
      result.terminalLines.length > 0
        ? result.terminalLines.slice(0, Math.max(1, nextIdx + 1))
        : [{ kind: 'system', text: st.label }]
    );
    setByteMood('thinking');
    setByteMessage(`Stepped Line ${st.line}! Click "Step" again to run the next instruction.`);
  };

  const handleTogglePause = () => {
    const next = !isSteppingPaused;
    setIsSteppingPaused(next);
    pausedRef.current = next;
  };

  const handleCheckSolution = () => {
    clearAnimTimer();
    setIsAnimatingRun(false);
    setActiveLine(undefined);

    const res = mission.validate({
      code,
      orderedIds,
      predictedOutput,
      selectedOptionId,
      followUpId,
    });

    if (
      mission.kind === 'code-edit' ||
      mission.kind === 'robot-code' ||
      mission.kind === 'code-order'
    ) {
      const runnable =
        mission.kind === 'code-order'
          ? orderedIds.map((id) => orderBlockMap[id]).join('\n')
          : code;
      const runRes = runPython(runnable, {
        inputs: mission.sampleInputs ?? customInputs,
        maxIterations: 40,
      });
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
      } else if (world.slug === 'castle') {
        sound.doorOpen();
      } else {
        sound.success();
      }
      setSolvedNow(true);
      setByteMood('celebrating');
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
    clearAnimTimer();
    sound.click();
    setCode(mission.starterCode ?? '');
    setOrderedIds(mission.orderBlocks ? mission.orderBlocks.map((b) => b.id) : []);
    setSelectedOrderIdx(null);
    setPredictedOutput('');
    setSelectedOptionId('');
    setFollowUpId('');
    setErrorLine(undefined);
    setActiveLine(undefined);
    setRobotPos(0);
    setStepCursor(0);
    setIsAnimatingRun(false);
    setActiveStepLabel(undefined);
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
    setSelectedOrderIdx(null);
  };

  const handleDropBlock = (dropIndex: number) => {
    if (dragIdx === null || dragIdx === dropIndex) return;
    sound.click();
    const copy = [...orderedIds];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(dropIndex, 0, moved);
    setOrderedIds(copy);
    setDragIdx(null);
    setSelectedOrderIdx(null);
  };

  // Click Block -> Click Destination accessibility support
  const handleClickOrderBlock = (idx: number) => {
    sound.click();
    if (selectedOrderIdx === null) {
      setSelectedOrderIdx(idx);
    } else if (selectedOrderIdx === idx) {
      setSelectedOrderIdx(null);
    } else {
      const copy = [...orderedIds];
      const [moved] = copy.splice(selectedOrderIdx, 1);
      copy.splice(idx, 0, moved);
      setOrderedIds(copy);
      setSelectedOrderIdx(null);
    }
  };

  return (
    <div className="mission-layout">
      {/* Top Mission Header */}
      <div className="mission-top-bar">
        <button type="button" className="btn-ghost" onClick={onBackToMap}>
          <ArrowLeft size={16} /> City Map
        </button>

        <div className="mission-crumb">
          <span
            className="world-chip"
            style={{ borderColor: world.accentColor, color: world.accentColor }}
          >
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

      {/* Responsive GAME VIEW / CODE VIEW Switcher (shown on smaller screens) */}
      <div className="mobile-view-switcher" role="tablist" aria-label="Switch between game and code view">
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'game'}
          className={`mvs-btn ${mobileView === 'game' ? 'active' : ''}`}
          onClick={() => {
            sound.click();
            setMobileView('game');
          }}
        >
          <Gamepad2 size={15} /> GAME VIEW
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'code'}
          className={`mvs-btn ${mobileView === 'code' ? 'active' : ''}`}
          onClick={() => {
            sound.click();
            setMobileView('code');
          }}
        >
          <Code2 size={15} /> CODE VIEW
        </button>
      </div>

      {/* Main 2-column Responsive Workspace */}
      <div className={`mission-grid mobile-show-${mobileView}`}>
        {/* LEFT COLUMN: Game Scene, Brief, Interactive Visual Simulation, BYTE */}
        <div className="mission-left-col">
          <MissionScene
            world={world}
            mission={mission}
            solved={solvedNow}
            robotPosition={robotPos}
            isRunning={isAnimatingRun}
            activeStepLabel={activeStepLabel}
            onRobotRun={mission.kind === 'robot-code' ? handleRunCode : undefined}
            onRobotStep={mission.kind === 'robot-code' ? handleStepOnce : undefined}
            onRobotPause={mission.kind === 'robot-code' ? handleTogglePause : undefined}
            onRobotReset={mission.kind === 'robot-code' ? handleReset : undefined}
            isSteppingPaused={isSteppingPaused}
          />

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
              <strong>Your Mission:</strong>
              <p className="task-text">{mission.task}</p>
            </div>

            {mission.robotNote && (
              <div className="info-callout">
                <Info size={15} />
                <span>{mission.robotNote}</span>
              </div>
            )}
          </div>

          {mission.visualTool && <VisualLearningTool config={mission.visualTool} />}

          <ByteCompanion
            mood={byteMood}
            message={byteMessage}
            hints={mission.hints}
            hintsRevealed={hintsRevealed}
            onRequestHint={handleRequestHint}
            workedSolution={mission.workedSolution}
          />
        </div>

        {/* RIGHT COLUMN: Futuristic Programming Terminal, Controls, Output & Victory */}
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
                activeLine={activeLine}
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
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleStepOnce}
                  title="Execute one line at a time and highlight the active instruction"
                >
                  <StepForward size={15} /> Step
                </button>
                <button type="button" className="btn-primary" onClick={handleCheckSolution}>
                  <CheckCircle2 size={16} /> Check Solution
                </button>
                <button type="button" className="btn-ghost" onClick={handleReset}>
                  <RotateCcw size={15} /> Reset
                </button>
              </div>
            </div>
          )}

          {/* ENGINE 2: CODE BLOCK ORDERING (Drag-and-drop + Click-to-Swap + Up/Down buttons) */}
          {mission.kind === 'code-order' && mission.orderBlocks && (
            <div className="workspace-panel">
              <div className="panel-heading">
                <span>
                  Arrange Python Lines (Drag, Click-to-Move, or use Up / Down buttons)
                </span>
              </div>
              {selectedOrderIdx !== null && (
                <div className="click-swap-hint">
                  Selected Line {selectedOrderIdx + 1} — now click another line slot to move it there!
                </div>
              )}
              <div className="order-blocks-list" role="list">
                {orderedIds.map((id, idx) => (
                  <div
                    key={id}
                    role="listitem"
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropBlock(idx)}
                    onClick={() => handleClickOrderBlock(idx)}
                    className={`order-block-item ${dragIdx === idx ? 'is-dragging' : ''} ${
                      selectedOrderIdx === idx ? 'is-click-selected' : ''
                    }`}
                  >
                    <span className="order-line-num">{idx + 1}</span>
                    <code className="order-code">{orderBlockMap[id]}</code>
                    <div className="order-btn-group" onClick={(e) => e.stopPropagation()}>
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
                <span>Inspect the Data Containers &amp; Select the Correct Match</span>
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
                <Terminal size={14} /> Simulated Python 3 Terminal
              </div>
              <span className="terminal-tag">Safe Controlled Simulation (No eval)</span>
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

          {/* TEACHER WORKED SOLUTION PREVIEW */}
          {teacherShowSolution && (
            <div className="teacher-solution-box">
              <div className="teacher-sol-head">Teacher Demo — Worked Solution</div>
              <pre>{mission.workedSolution}</pre>
            </div>
          )}

          {/* IMMERSIVE MISSION COMPLETE & CODE FRAGMENT REWARD CARD (Section 14) */}
          {solvedNow && (
            <div className="victory-card">
              <div className="victory-header">
                <div className="victory-sprites">
                  <BytePixelSprite state="celebrating" size={50} />
                  <CodeFragmentSprite size={38} color={world.accentColor} collected />
                </div>
                <div>
                  <div className="victory-kicker">
                    MISSION COMPLETE • XP +{mission.xpReward} • CODE FRAGMENT RECOVERED
                  </div>
                  <h3>{mission.sceneAfterLabel}</h3>
                  <p className="fragment-reward">Recovered: {mission.fragmentName}</p>
                </div>
              </div>

              <div className="why-works-box">
                <strong>Why this works:</strong> {mission.whyItWorks}
              </div>

              {mission.orderInWorld === 5 && (
                <div className="world-reward-banner">
                  <Sparkles size={16} />
                  <span>
                    Sector {world.id} Powered Online! Relic unlocked:{' '}
                    <strong>{world.rewardName}</strong>
                  </span>
                </div>
              )}

              <div className="victory-actions">
                <button type="button" className="btn-ghost btn-sm" onClick={onOpenJournal}>
                  <BookOpen size={15} /> Read Code Journal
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
                    Return to City Map <ArrowRight size={16} />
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
