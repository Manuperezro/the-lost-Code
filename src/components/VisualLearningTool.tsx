import React, { useEffect, useMemo, useState } from 'react';
import { VisualToolConfig } from '../types/game';
import {
  ArrowRight,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Zap,
  BatteryCharging,
  Power,
  Gauge,
  Heart,
} from 'lucide-react';
import {
  BytePixelSprite,
  ByteSpriteState,
  ChargingStationSprite,
  EnergyCrystalSprite,
  SecurityDoorSprite,
} from './PixelSprites';
import { sound } from '../engine/sound';

interface VisualLearningToolProps {
  config: VisualToolConfig;
}

interface DataSortCard {
  id: string;
  display: string;
  expected: 'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN';
  wrongHint: string;
}

const DATA_SORT_CARDS: DataSortCard[] = [
  {
    id: 'c1',
    display: '"Robot"',
    expected: 'STRING',
    wrongHint: 'Look at the quotation marks around "Robot". Python treats anything in quotes as a String!',
  },
  {
    id: 'c2',
    display: '42',
    expected: 'INTEGER',
    wrongHint: '42 is a whole number with no quotes and no decimal point — that makes it an Integer.',
  },
  {
    id: 'c3',
    display: '"42"',
    expected: 'STRING',
    wrongHint: 'Look at the quotation marks! "42" is inside quotes, so Python treats it as text (String), not an Integer.',
  },
  {
    id: 'c4',
    display: '3.5',
    expected: 'FLOAT',
    wrongHint: '3.5 has a decimal point and no quotes, so it belongs in the Float machine.',
  },
  {
    id: 'c5',
    display: 'True',
    expected: 'BOOLEAN',
    wrongHint: 'True (capital T, no quotes) is a Boolean decision value.',
  },
  {
    id: 'c6',
    display: '"True"',
    expected: 'STRING',
    wrongHint: 'Watch out for the quotation mark trap! "True" has quotes around it, so it is a String, not a Boolean.',
  },
  {
    id: 'c7',
    display: '19.99',
    expected: 'FLOAT',
    wrongHint: '19.99 is a decimal number without quotation marks — feed it into the Float machine.',
  },
  {
    id: 'c8',
    display: 'False',
    expected: 'BOOLEAN',
    wrongHint: 'False (capital F, no quotes) is a Boolean value.',
  },
];

const MACHINES: Array<{
  id: 'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN';
  title: string;
  subtitle: string;
  color: string;
}> = [
  { id: 'STRING', title: 'STRING MACHINE', subtitle: 'Text in quotes ("...")', color: '#34d399' },
  { id: 'INTEGER', title: 'INTEGER MACHINE', subtitle: 'Whole numbers (42, 0)', color: '#38bdf8' },
  { id: 'FLOAT', title: 'FLOAT MACHINE', subtitle: 'Decimals (2.5, 19.99)', color: '#fbbf24' },
  { id: 'BOOLEAN', title: 'BOOLEAN MACHINE', subtitle: 'True or False', color: '#c084fc' },
];

export const VisualLearningTool: React.FC<VisualLearningToolProps> = ({ config }) => {
  const [stepIndex, setStepIndex] = useState(0);

  // Section 7: Live Robot Variable Controller state
  const [robotName, setRobotName] = useState<'Byte' | 'Pixel' | 'Bolt'>('Byte');
  const [robotHealth, setRobotHealth] = useState<number>(100);
  const [robotBattery, setRobotBattery] = useState<number>(75);
  const [robotSpeed, setRobotSpeed] = useState<number>(2.5);
  const [robotActive, setRobotActive] = useState<boolean>(true);
  const [appliedVars, setAppliedVars] = useState({
    robotName: 'Byte',
    robotHealth: 100,
    robotBattery: 75,
    robotSpeed: 2.5,
    robotActive: true,
  });
  const [varPulse, setVarPulse] = useState(false);

  // Section 10: Robot Energy Challenge (battery = battery - 10)
  const [energyStep, setEnergyStep] = useState<number>(0);
  const [energyPrediction, setEnergyPrediction] = useState<string>('');
  const [energyFeedback, setEnergyFeedback] = useState<string | null>(null);

  // Section 12: Data Type Sorting Factory state (Drag-and-drop + Click-to-select)
  const [sortedCards, setSortedCards] = useState<Record<string, 'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN'>>({});
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [machineFeedback, setMachineFeedback] = useState<{
    ok: boolean;
    text: string;
    machineId?: string;
  } | null>(null);

  // Section 11: Interactive Security Gate state
  const [gateBattery, setGateBattery] = useState<number>(80);
  const [gateRan, setGateRan] = useState<boolean>(true);

  // Section 9: Side-by-Side Loop Comparison state
  const [loopRangeCount, setLoopRangeCount] = useState<2 | 4 | 6>(4);
  const [loopRaceStep, setLoopRaceStep] = useState<number>(0);
  const [loopRacing, setLoopRacing] = useState<boolean>(false);

  useEffect(() => {
    if (!loopRacing) return;
    if (loopRaceStep >= loopRangeCount) {
      setLoopRacing(false);
      return;
    }
    const timer = window.setTimeout(() => {
      sound.robotStep();
      setLoopRaceStep((s) => s + 1);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [loopRacing, loopRaceStep, loopRangeCount]);

  const rangeValues = useMemo(() => {
    if (!config.range) return [];
    const { start, stop, step } = config.range;
    const arr: number[] = [];
    if (step > 0) {
      for (let v = start; v < stop && arr.length < 20; v += step) arr.push(v);
    } else if (step < 0) {
      for (let v = start; v > stop && arr.length < 20; v += step) arr.push(v);
    }
    return arr;
  }, [config.range]);

  if (config.kind === 'none') return null;

  const handleRunRobotVars = () => {
    sound.machineActivate();
    setAppliedVars({
      robotName,
      robotHealth,
      robotBattery,
      robotSpeed,
      robotActive,
    });
    setVarPulse(true);
    window.setTimeout(() => setVarPulse(false), 600);
  };

  const handlePlaceDataCard = (
    cardId: string,
    machineId: 'STRING' | 'INTEGER' | 'FLOAT' | 'BOOLEAN'
  ) => {
    const card = DATA_SORT_CARDS.find((c) => c.id === cardId);
    if (!card) return;
    if (card.expected === machineId) {
      sound.energyCollect();
      setSortedCards((prev) => ({ ...prev, [card.id]: machineId }));
      setSelectedCardId(null);
      setMachineFeedback({
        ok: true,
        machineId,
        text: `Accepted! ${card.display} powered up the ${machineId} machine!`,
      });
    } else {
      sound.error();
      setMachineFeedback({
        ok: false,
        machineId,
        text: `Rejected by ${machineId} machine! BYTE says: "${card.wrongHint}"`,
      });
    }
  };

  const appliedByteState: ByteSpriteState = !appliedVars.robotActive
    ? 'powered_off'
    : appliedVars.robotHealth <= 40
    ? 'damaged'
    : appliedVars.robotBattery === 100
    ? 'charging'
    : appliedVars.robotSpeed >= 4.0
    ? 'walking'
    : 'happy';

  const currentEnergyBattery = Math.max(0, 100 - energyStep * 10);

  return (
    <section className="visual-tool-card" aria-label={config.title}>
      <div className="visual-tool-header">
        <span className="visual-tool-badge">
          <Zap size={12} /> Interactive Game Simulation
        </span>
        <h4>{config.title}</h4>
      </div>
      {config.caption && <p className="visual-tool-caption">{config.caption}</p>}

      {/* SECTION 7 & 10: VARIABLES THAT CONTROL REAL OBJECTS + ROBOT ENERGY CHALLENGE */}
      {config.kind === 'variables' && (
        <div className="var-sim-stack">
          <div className="robot-var-lab">
            {/* Live Visual Robot Display */}
            <div className={`robot-live-monitor ${varPulse ? 'is-pulsing' : ''} ${!appliedVars.robotActive ? 'is-powered-off' : ''}`}>
              <div className="robot-monitor-top">
                <span className="robot-name-plate">{appliedVars.robotName}</span>
                <span className={`robot-power-chip ${appliedVars.robotActive ? 'on' : 'off'}`}>
                  <Power size={12} /> {appliedVars.robotActive ? 'ONLINE' : 'POWERED OFF'}
                </span>
              </div>

              <div className="robot-stage-center">
                <div
                  className="robot-mover-track"
                  style={{
                    animationDuration: appliedVars.robotActive
                      ? `${Math.max(0.6, 3.6 / appliedVars.robotSpeed)}s`
                      : '0s',
                  }}
                >
                  <BytePixelSprite state={appliedByteState} size={72} />
                </div>
                {appliedVars.robotBattery === 100 && appliedVars.robotActive && (
                  <ChargingStationSprite active size={40} />
                )}
              </div>

              <div className="robot-meters">
                <div className="meter-row">
                  <span><Heart size={12} /> Health</span>
                  <div className="meter-bar">
                    <div
                      className={`meter-fill ${appliedVars.robotHealth <= 40 ? 'fill-danger' : 'fill-health'}`}
                      style={{ width: `${appliedVars.robotHealth}%` }}
                    />
                  </div>
                  <strong>{appliedVars.robotHealth}</strong>
                </div>
                <div className="meter-row">
                  <span><BatteryCharging size={12} /> Battery</span>
                  <div className="meter-bar">
                    <div
                      className="meter-fill fill-battery"
                      style={{ width: `${appliedVars.robotBattery}%` }}
                    />
                  </div>
                  <strong>{appliedVars.robotBattery}%</strong>
                </div>
                <div className="meter-row">
                  <span><Gauge size={12} /> Speed</span>
                  <strong className="speed-readout">{appliedVars.robotSpeed.toFixed(1)}x</strong>
                </div>
              </div>
            </div>

            {/* Synchronised Interactive Python Code Controls */}
            <div className="robot-var-code-panel">
              <div className="code-sync-label">PYTHON CODE → VARIABLE → RESULT</div>
              <div className="sync-code-line">
                <code>robot_name =</code>
                <div className="var-chip-group">
                  {(['Byte', 'Pixel', 'Bolt'] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`var-opt-btn ${robotName === n ? 'active' : ''}`}
                      onClick={() => setRobotName(n)}
                    >
                      &quot;{n}&quot;
                    </button>
                  ))}
                </div>
              </div>
              <div className="sync-code-line">
                <code>health =</code>
                <div className="var-chip-group">
                  {[100, 60, 30].map((h) => (
                    <button
                      key={h}
                      type="button"
                      className={`var-opt-btn ${robotHealth === h ? 'active' : ''}`}
                      onClick={() => setRobotHealth(h)}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sync-code-line">
                <code>battery =</code>
                <div className="var-chip-group">
                  {[20, 75, 100].map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={`var-opt-btn ${robotBattery === b ? 'active' : ''}`}
                      onClick={() => setRobotBattery(b)}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sync-code-line">
                <code>speed =</code>
                <div className="var-chip-group">
                  {[1.0, 2.5, 4.0].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`var-opt-btn ${robotSpeed === s ? 'active' : ''}`}
                      onClick={() => setRobotSpeed(s)}
                    >
                      {s.toFixed(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sync-code-line">
                <code>is_active =</code>
                <div className="var-chip-group">
                  {[true, false].map((a) => (
                    <button
                      key={String(a)}
                      type="button"
                      className={`var-opt-btn ${robotActive === a ? 'active' : ''}`}
                      onClick={() => setRobotActive(a)}
                    >
                      {a ? 'True' : 'False'}
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" className="btn-primary btn-sm" onClick={handleRunRobotVars}>
                <Play size={14} /> RUN &amp; Update Robot
              </button>
            </div>
          </div>

          {/* Section 10: Robot Energy Challenge (battery = battery - 10) */}
          <div className="energy-mini-challenge">
            <div className="energy-head">
              <strong>
                <BatteryCharging size={15} /> Mini-Simulation: Robot Energy Drain
              </strong>
              <code>battery = battery - 10</code>
            </div>
            <p className="energy-desc">
              BYTE starts with <code>battery = 100</code>. Each move subtracts <code>10</code> energy.
              Predict the remaining battery after 3 moves, then step BYTE!
            </p>
            <div className="energy-history-row">
              {[100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0].slice(0, Math.max(4, energyStep + 1)).map((val, idx) => (
                <span
                  key={val}
                  className={`energy-step-pill ${idx <= energyStep ? 'is-reached' : ''} ${
                    idx === energyStep ? 'is-now' : ''
                  }`}
                >
                  {val}
                </span>
              ))}
            </div>
            <div className="energy-controls-row">
              <input
                type="text"
                value={energyPrediction}
                onChange={(e) => setEnergyPrediction(e.target.value)}
                placeholder="Predict battery after 3 moves..."
                className="energy-predict-input"
                aria-label="Predict remaining battery after 3 moves"
              />
              <button
                type="button"
                className="btn-secondary btn-sm"
                disabled={currentEnergyBattery <= 0}
                onClick={() => {
                  sound.robotStep();
                  const nextStep = Math.min(10, energyStep + 1);
                  setEnergyStep(nextStep);
                  const nextBat = Math.max(0, 100 - nextStep * 10);
                  if (nextBat === 0) {
                    setEnergyFeedback('Battery reached 0! BYTE stopped moving. Click Reset to recharge.');
                  } else if (nextStep === 3 && energyPrediction.trim() === '70') {
                    sound.success();
                    setEnergyFeedback('Spot on! 100 → 90 → 80 → 70 after 3 moves!');
                  } else if (nextStep === 3 && energyPrediction.trim()) {
                    setEnergyFeedback(`After 3 moves, battery is 70 (100 - 30 = 70).`);
                  }
                }}
              >
                <Play size={13} /> Move (-10)
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => {
                  sound.click();
                  setEnergyStep(0);
                  setEnergyFeedback(null);
                }}
              >
                <RotateCcw size={13} /> Recharge (100)
              </button>
            </div>
            {energyFeedback && <div className="energy-feedback-note">{energyFeedback}</div>}
          </div>
        </div>
      )}

      {/* SECTION 12: ANIMATED 4-MACHINE DATA TYPE SORTING FACTORY */}
      {config.kind === 'data-types' && (
        <div className="datatype-factory">
          <div className="factory-instructions">
            Drag a data card into a machine — OR <strong>click a card, then click a machine</strong>!
            ({Object.keys(sortedCards).length}/{DATA_SORT_CARDS.length} sorted)
          </div>

          <div className="factory-cards-tray" role="list" aria-label="Unsorted data cards">
            {DATA_SORT_CARDS.filter((c) => !sortedCards[c.id]).map((card) => (
              <button
                key={card.id}
                type="button"
                draggable
                onDragStart={() => setDragCardId(card.id)}
                onClick={() => {
                  sound.click();
                  setSelectedCardId((prev) => (prev === card.id ? null : card.id));
                }}
                className={`data-sort-card ${selectedCardId === card.id ? 'is-selected' : ''}`}
              >
                <code>{card.display}</code>
              </button>
            ))}
            {Object.keys(sortedCards).length === DATA_SORT_CARDS.length && (
              <div className="factory-complete-banner">
                <CheckCircle2 size={16} /> All data cards sorted! Every factory machine is running cleanly!
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    setSortedCards({});
                    setMachineFeedback(null);
                  }}
                >
                  <RotateCcw size={13} /> Sort Again
                </button>
              </div>
            )}
          </div>

          <div className="factory-machines-grid">
            {MACHINES.map((m) => {
              const itemsInMachine = DATA_SORT_CARDS.filter((c) => sortedCards[c.id] === m.id);
              const isJustRejected =
                machineFeedback && !machineFeedback.ok && machineFeedback.machineId === m.id;
              const isActive = itemsInMachine.length > 0;

              return (
                <button
                  key={m.id}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragCardId) {
                      handlePlaceDataCard(dragCardId, m.id);
                      setDragCardId(null);
                    }
                  }}
                  onClick={() => {
                    if (selectedCardId) {
                      handlePlaceDataCard(selectedCardId, m.id);
                    }
                  }}
                  className={`dt-machine-box ${isActive ? 'is-active' : ''} ${
                    isJustRejected ? 'is-rejected' : ''
                  } ${selectedCardId ? 'is-awaiting-drop' : ''}`}
                  style={{ '--machine-color': m.color } as React.CSSProperties}
                >
                  <div className="dt-machine-head">
                    <span className="dt-led" />
                    <strong>{m.title}</strong>
                  </div>
                  <small>{m.subtitle}</small>
                  <div className="dt-machine-slots">
                    {itemsInMachine.length > 0 ? (
                      itemsInMachine.map((it) => (
                        <span key={it.id} className="dt-accepted-chip">
                          {it.display}
                        </span>
                      ))
                    ) : (
                      <span className="dt-empty-slot">Drop / Click Here</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {machineFeedback && (
            <div className={`factory-feedback ${machineFeedback.ok ? 'is-ok' : 'is-err'}`}>
              <BytePixelSprite state={machineFeedback.ok ? 'happy' : 'confused'} size={36} />
              <span>{machineFeedback.text}</span>
            </div>
          )}
        </div>
      )}

      {/* IPO PIPELINE */}
      {config.kind === 'ipo' && config.ipo && (
        <div className="ipo-pipeline">
          <div className="ipo-stage ipo-in">
            <span className="ipo-tag">1. INPUT</span>
            <p>{config.ipo.input}</p>
          </div>
          <ArrowRight size={18} className="ipo-arrow" />
          <div className="ipo-stage ipo-proc">
            <span className="ipo-tag">2. PROCESS</span>
            <p>{config.ipo.process}</p>
          </div>
          <ArrowRight size={18} className="ipo-arrow" />
          <div className="ipo-stage ipo-out">
            <span className="ipo-tag">3. OUTPUT</span>
            <p>{config.ipo.output}</p>
          </div>
        </div>
      )}

      {/* SECTION 11: INTERACTIVE VISUAL SECURITY GATE */}
      {config.kind === 'conditional' && config.conditional && (
        <div className="cond-gate-sim">
          <div className="cond-gate-top">
            <div className="cond-gate-visual">
              <SecurityDoorSprite isOpen={gateRan && gateBattery >= 50} size={120} />
              <div className={`gate-status-label ${gateBattery >= 50 ? 'is-open' : 'is-closed'}`}>
                {gateBattery >= 50 ? 'ACCESS GRANTED — GATE OPEN' : 'ACCESS DENIED — GATE LOCKED'}
              </div>
            </div>

            <div className="cond-gate-code">
              <div className="cond-toggle-row">
                <span>Test battery level:</span>
                {[80, 50, 20].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`cond-sample-btn ${gateBattery === val ? 'active' : ''}`}
                    onClick={() => {
                      setGateBattery(val);
                      setGateRan(true);
                      if (val >= 50) sound.doorOpen();
                      else sound.error();
                    }}
                  >
                    battery = {val}
                  </button>
                ))}
              </div>

              <div className="cond-eval-banner">
                <code>
                  {gateBattery} &gt;= 50
                </code>
                <ArrowRight size={14} />
                <strong className={gateBattery >= 50 ? 'txt-true' : 'txt-false'}>
                  {gateBattery >= 50 ? 'True' : 'False'}
                </strong>
              </div>

              <div className="cond-branches">
                <div className={`cond-branch ${gateBattery >= 50 ? 'branch-active-true' : 'branch-dim'}`}>
                  <div className="branch-head">
                    <CheckCircle2 size={14} /> if battery &gt;= 50: (True)
                  </div>
                  <code>print(&quot;Access granted&quot;)</code>
                </div>
                <div className={`cond-branch ${gateBattery < 50 ? 'branch-active-false' : 'branch-dim'}`}>
                  <div className="branch-head">
                    <XCircle size={14} /> else: (False)
                  </div>
                  <code>print(&quot;Access denied&quot;)</code>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 9: SIDE-BY-SIDE VISUAL LOOP COMPARISON + RANGE STEPPER */}
      {(config.kind === 'for-loop' || config.kind === 'range-stepper') && config.range && (
        <div className="loop-visual-bundle">
          {/* Animated Side-by-Side Loop Comparison */}
          <div className="loop-compare-box">
            <div className="loop-compare-head">
              <strong>Side-by-Side Loop Comparison — SAME RESULT, LESS REPETITIVE CODE</strong>
              <div className="loop-range-pills">
                <span>Try range:</span>
                {([2, 4, 6] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`cond-sample-btn ${loopRangeCount === n ? 'active' : ''}`}
                    onClick={() => {
                      setLoopRangeCount(n);
                      setLoopRaceStep(0);
                      setLoopRacing(false);
                    }}
                  >
                    range({n})
                  </button>
                ))}
              </div>
            </div>

            <div className="loop-compare-grid">
              <div className="loop-prog-card">
                <span className="prog-tag">PROGRAM A (Repetitive)</span>
                <pre className="prog-mini-code">
                  {Array.from({ length: loopRangeCount })
                    .map(() => 'move_forward()')
                    .join('\n')}
                </pre>
                <div className="mini-robot-lane">
                  {Array.from({ length: loopRangeCount + 1 }).map((_, idx) => (
                    <div key={idx} className={`mini-lane-tile ${loopRaceStep === idx ? 'has-bot' : ''}`}>
                      {loopRaceStep === idx ? (
                        <BytePixelSprite state={loopRacing ? 'walking' : 'idle'} size={28} />
                      ) : idx === loopRangeCount ? (
                        <EnergyCrystalSprite size={18} color="#34d399" />
                      ) : (
                        <span>{idx}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="loop-prog-card prog-b">
                <span className="prog-tag prog-tag-b">PROGRAM B (Clean for Loop)</span>
                <pre className="prog-mini-code">
                  {`for i in range(${loopRangeCount}):\n    move_forward()`}
                </pre>
                <div className="mini-robot-lane">
                  {Array.from({ length: loopRangeCount + 1 }).map((_, idx) => (
                    <div key={idx} className={`mini-lane-tile ${loopRaceStep === idx ? 'has-bot' : ''}`}>
                      {loopRaceStep === idx ? (
                        <BytePixelSprite state={loopRacing ? 'walking' : 'happy'} size={28} />
                      ) : idx === loopRangeCount ? (
                        <EnergyCrystalSprite size={18} color="#38bdf8" />
                      ) : (
                        <span>{idx}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="loop-compare-footer">
              <span className="live-iter-counter">
                {loopRaceStep === 0
                  ? 'Press "Race Robots" to run both programs side by side!'
                  : `Iteration ${loopRaceStep} of ${loopRangeCount} — Both robots moved ${loopRaceStep} ${
                      loopRaceStep === 1 ? 'space' : 'spaces'
                    }!`}
              </span>
              <div className="stepper-controls">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => {
                    setLoopRaceStep(0);
                    setLoopRacing(true);
                  }}
                >
                  <Play size={13} /> Race Robots
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    setLoopRacing(false);
                    setLoopRaceStep(0);
                  }}
                >
                  <RotateCcw size={13} /> Reset
                </button>
              </div>
            </div>
          </div>

          {/* Range Start/Stop/Step Visual Stepper */}
          <div className="loop-stepper">
            {config.kind === 'range-stepper' && (
              <div className="range-parts">
                <div className="range-part">
                  <small>start</small>
                  <strong>{config.range.start}</strong>
                </div>
                <div className="range-part">
                  <small>stop (exclusive)</small>
                  <strong>{config.range.stop}</strong>
                </div>
                <div className="range-part">
                  <small>step</small>
                  <strong>+{config.range.step}</strong>
                </div>
              </div>
            )}

            <div className="stepper-track">
              {rangeValues.map((val, idx) => {
                const reached = idx < stepIndex;
                const isCurrent = idx === stepIndex - 1;
                return (
                  <div
                    key={val}
                    className={`stepper-node ${reached ? 'is-reached' : ''} ${isCurrent ? 'is-current' : ''}`}
                  >
                    <span className="node-iter">Pass {idx + 1}</span>
                    <strong>i = {val}</strong>
                  </div>
                );
              })}
              <div className={`stepper-node node-done ${stepIndex > rangeValues.length ? 'is-current' : ''}`}>
                <span className="node-iter">End</span>
                <strong>Stop ({config.range.stop})</strong>
              </div>
            </div>

            <div className="stepper-controls">
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => {
                  sound.click();
                  setStepIndex((s) => Math.min(s + 1, rangeValues.length + 1));
                }}
                disabled={stepIndex > rangeValues.length}
              >
                <Play size={14} /> Step range()
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => setStepIndex(0)}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WHILE LOOP VISUAL STEPPER */}
      {config.kind === 'while-loop' && config.whileDemo && (
        <div className="loop-stepper">
          <div className="while-meta">
            <span>
              Start: <code>{config.whileDemo.initVar} = {config.whileDemo.initVal}</code>
            </span>
            <span>
              Check: <code>while {config.whileDemo.conditionLabel}:</code>
            </span>
            <span>
              Update: <code>{config.whileDemo.stepLabel}</code>
            </span>
          </div>

          <div className="while-steps-list">
            {config.whileDemo.steps.map((st, idx) => {
              const visible = idx < stepIndex;
              const current = idx === stepIndex - 1;
              return (
                <div
                  key={st.iteration}
                  className={`while-step-row ${visible ? 'is-visible' : 'is-future'} ${current ? 'is-current' : ''}`}
                >
                  <span className="ws-badge">Check {st.iteration}</span>
                  <span>
                    {config.whileDemo!.initVar} is <strong>{st.value}</strong> →{' '}
                    <code>{config.whileDemo!.conditionLabel}</code> is{' '}
                    <strong className={st.conditionResult ? 'txt-true' : 'txt-false'}>
                      {st.conditionResult ? 'True' : 'False (STOP!)'}
                    </strong>
                  </span>
                  {st.conditionResult && st.output !== undefined && (
                    <span className="ws-action">
                      prints <code>{st.output}</code>, then becomes <strong>{st.nextValue}</strong>
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="stepper-controls">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => {
                sound.click();
                setStepIndex((s) => Math.min(s + 1, config.whileDemo!.steps.length));
              }}
              disabled={stepIndex >= config.whileDemo.steps.length}
            >
              <Play size={14} /> Next Step
            </button>
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => setStepIndex(0)}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
