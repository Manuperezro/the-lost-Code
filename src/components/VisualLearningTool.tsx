import React, { useMemo, useState } from 'react';
import { VisualToolConfig } from '../types/game';
import { ArrowRight, Play, RotateCcw, Box, CheckCircle2, XCircle } from 'lucide-react';

interface VisualLearningToolProps {
  config: VisualToolConfig;
}

export const VisualLearningTool: React.FC<VisualLearningToolProps> = ({ config }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [condSampleIdx, setCondSampleIdx] = useState(0);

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

  return (
    <section className="visual-tool-card" aria-label={config.title}>
      <div className="visual-tool-header">
        <span className="visual-tool-badge">Visual Explorer</span>
        <h4>{config.title}</h4>
      </div>
      {config.caption && <p className="visual-tool-caption">{config.caption}</p>}

      {config.kind === 'variables' && config.variables && (
        <div className="var-box-grid">
          {config.variables.map((v) => (
            <div key={v.name} className="var-memory-box">
              <div className="var-box-label">
                <Box size={14} /> {v.name}
              </div>
              <div className="var-box-value">{v.value}</div>
              <div className="var-box-type">{v.typeLabel}</div>
            </div>
          ))}
        </div>
      )}

      {config.kind === 'data-types' && (
        <div className="datatype-grid">
          <div className="datatype-pill dt-str">
            <span className="dt-name">str (String)</span>
            <code>"Hello"</code>
            <small>Text in quotes</small>
          </div>
          <div className="datatype-pill dt-int">
            <span className="dt-name">int (Integer)</span>
            <code>42</code>
            <small>Whole number</small>
          </div>
          <div className="datatype-pill dt-float">
            <span className="dt-name">float (Float)</span>
            <code>3.75</code>
            <small>Decimal number</small>
          </div>
          <div className="datatype-pill dt-bool">
            <span className="dt-name">bool (Boolean)</span>
            <code>True / False</code>
            <small>Decision value</small>
          </div>
        </div>
      )}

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

      {config.kind === 'conditional' && config.conditional && (
        <div className="cond-diagram">
          {config.conditional.sampleValues && (
            <div className="cond-toggle-row">
              <span>Test a value:</span>
              {config.conditional.sampleValues.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  className={`cond-sample-btn ${condSampleIdx === idx ? 'active' : ''}`}
                  onClick={() => setCondSampleIdx(idx)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
          {(() => {
            const sample = config.conditional.sampleValues?.[condSampleIdx];
            const isTrue = sample ? sample.isTrue : true;
            return (
              <div className="cond-flow">
                <div className="cond-diamond">
                  <span>Condition:</span>
                  <code>{config.conditional.condition}</code>
                </div>
                <div className="cond-branches">
                  <div className={`cond-branch ${isTrue ? 'branch-active-true' : 'branch-dim'}`}>
                    <div className="branch-head">
                      <CheckCircle2 size={15} /> True Path
                    </div>
                    <code>{config.conditional.trueBranch}</code>
                  </div>
                  <div className={`cond-branch ${!isTrue ? 'branch-active-false' : 'branch-dim'}`}>
                    <div className="branch-head">
                      <XCircle size={15} /> False Path
                    </div>
                    <code>{config.conditional.falseBranch}</code>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {(config.kind === 'for-loop' || config.kind === 'range-stepper') && config.range && (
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
              <strong>Finished</strong>
            </div>
          </div>

          <div className="stepper-status">
            {stepIndex === 0 && 'Click "Next Step" to watch the loop run one pass at a time.'}
            {stepIndex > 0 && stepIndex <= rangeValues.length && (
              <>
                Iteration {stepIndex}: <code>i = {rangeValues[stepIndex - 1]}</code>
              </>
            )}
            {stepIndex > rangeValues.length && (
              <>
                Finished! Next value would reach or pass stop ({config.range.stop}), so the loop ends.
              </>
            )}
          </div>

          <div className="stepper-controls">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => setStepIndex((s) => Math.min(s + 1, rangeValues.length + 1))}
              disabled={stepIndex > rangeValues.length}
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
              onClick={() =>
                setStepIndex((s) => Math.min(s + 1, config.whileDemo!.steps.length))
              }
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
