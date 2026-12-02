import React, { useMemo, useRef, useState } from 'react';
import { Lock, IndentIncrease, IndentDecrease } from 'lucide-react';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  starterCode: string;
  lockedLines?: number[];
  errorLine?: number;
  activeLine?: number;
  operatorHelpers?: string[];
  disabled?: boolean;
}

const KEYWORDS = new Set([
  'if',
  'elif',
  'else',
  'for',
  'in',
  'while',
  'and',
  'or',
  'not',
  'break',
  'continue',
  'pass',
  'True',
  'False',
  'None',
]);

const BUILTINS = new Set(['print', 'input', 'int', 'float', 'str', 'range', 'len', 'round', 'move_right']);

function highlightPythonLine(line: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;

  // Render leading spaces as visible subtle indentation dots
  let leadingSpaces = 0;
  while (leadingSpaces < line.length && line[leadingSpaces] === ' ') {
    leadingSpaces++;
  }
  if (leadingSpaces > 0) {
    nodes.push(
      <span key="indent" className="py-indent-dots" aria-hidden="true">
        {'·'.repeat(leadingSpaces)}
      </span>
    );
    i = leadingSpaces;
  }

  while (i < line.length) {
    const ch = line[i];

    // Comment
    if (ch === '#') {
      nodes.push(
        <span key={`c-${i}`} className="py-comment">
          {line.slice(i)}
        </span>
      );
      break;
    }

    // String literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      nodes.push(
        <span key={`s-${i}`} className="py-string">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Placeholder blank ___
    if (ch === '_' && line[i + 1] === '_') {
      let j = i;
      while (j < line.length && line[j] === '_') j++;
      nodes.push(
        <span key={`p-${i}`} className="py-blank">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Number
    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      nodes.push(
        <span key={`n-${i}`} className="py-number">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // Identifier / keyword / builtin
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (KEYWORDS.has(word)) {
        nodes.push(
          <span key={`k-${i}`} className="py-keyword">
            {word}
          </span>
        );
      } else if (BUILTINS.has(word)) {
        nodes.push(
          <span key={`b-${i}`} className="py-builtin">
            {word}
          </span>
        );
      } else {
        nodes.push(
          <span key={`id-${i}`} className="py-ident">
            {word}
          </span>
        );
      }
      i = j;
      continue;
    }

    // Operators / punctuation
    if ('+-*/=<>!:()[]{},'.includes(ch)) {
      nodes.push(
        <span key={`op-${i}`} className="py-op">
          {ch}
        </span>
      );
      i++;
      continue;
    }

    nodes.push(<React.Fragment key={`t-${i}`}>{ch}</React.Fragment>);
    i++;
  }

  return nodes.length > 0 ? nodes : [<React.Fragment key="empty">{'\u200B'}</React.Fragment>];
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  starterCode,
  lockedLines = [],
  errorLine,
  activeLine,
  operatorHelpers,
  disabled = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const [lockNotice, setLockNotice] = useState<string | null>(null);

  const lockedSet = useMemo(() => new Set(lockedLines), [lockedLines]);
  const starterLines = useMemo(() => starterCode.replace(/\r\n/g, '\n').split('\n'), [starterCode]);
  const lines = useMemo(() => value.replace(/\r\n/g, '\n').split('\n'), [value]);

  const handleScroll = () => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const applyGuardedChange = (nextValue: string) => {
    if (lockedLines.length === 0) {
      onChange(nextValue);
      return;
    }

    const nextLines = nextValue.replace(/\r\n/g, '\n').split('\n');
    // Verify locked lines remain unchanged in their line slots
    for (const lockedNo of lockedLines) {
      const idx = lockedNo - 1;
      const expected = starterLines[idx];
      if (expected !== undefined && nextLines[idx] !== expected) {
        setLockNotice(`Line ${lockedNo} is locked because it already works — edit the unlocked lines instead.`);
        window.setTimeout(() => setLockNotice(null), 2600);
        return;
      }
    }
    setLockNotice(null);
    onChange(nextValue);
  };

  const adjustCurrentLineIndent = (delta: 4 | -4) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const before = value.slice(0, start);
    const lineIdx = before.split('\n').length - 1;
    const lineNo = lineIdx + 1;

    if (lockedSet.has(lineNo)) {
      setLockNotice(`Line ${lineNo} is locked — select an unlocked line to change indentation.`);
      window.setTimeout(() => setLockNotice(null), 2600);
      return;
    }

    const currentLines = value.split('\n');
    const target = currentLines[lineIdx] ?? '';
    let updated = target;
    let cursorShift = 0;

    if (delta > 0) {
      updated = '    ' + target;
      cursorShift = 4;
    } else {
      const match = target.match(/^ {1,4}/);
      if (match) {
        updated = target.slice(match[0].length);
        cursorShift = -match[0].length;
      }
    }

    currentLines[lineIdx] = updated;
    const nextVal = currentLines.join('\n');
    onChange(nextVal);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        const nextPos = Math.max(0, start + cursorShift);
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextPos, nextPos);
      }
    });
  };

  const insertHelperToken = (token: string) => {
    const el = textareaRef.current;
    // If there is a ___ placeholder, replace the first one directly for smooth UX
    const blankMatch = value.match(/_{2,}/);
    if (blankMatch && blankMatch.index !== undefined) {
      const next =
        value.slice(0, blankMatch.index) +
        token +
        value.slice(blankMatch.index + blankMatch[0].length);
      applyGuardedChange(next);
      el?.focus();
      return;
    }
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next = value.slice(0, start) + token + value.slice(end);
    applyGuardedChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      adjustCurrentLineIndent(e.shiftKey ? -4 : 4);
    }
  };

  return (
    <div className="code-editor-shell">
      <div className="code-editor-toolbar">
        <div className="code-editor-tabs">
          <span className="file-dot" />
          <span className="file-name">mission.py</span>
          {lockedLines.length > 0 && (
            <span className="lock-pill" title="Lines with a padlock are already correct and protected">
              <Lock size={12} /> {lockedLines.length} locked {lockedLines.length === 1 ? 'line' : 'lines'}
            </span>
          )}
        </div>

        <div className="code-editor-tools">
          <button
            type="button"
            className="mini-tool-btn"
            onClick={() => adjustCurrentLineIndent(-4)}
            disabled={disabled}
            title="Remove 4 spaces of indentation (Shift+Tab)"
          >
            <IndentDecrease size={14} /> Unindent
          </button>
          <button
            type="button"
            className="mini-tool-btn"
            onClick={() => adjustCurrentLineIndent(4)}
            disabled={disabled}
            title="Add 4 spaces of indentation (Tab)"
          >
            <IndentIncrease size={14} /> Indent (+4)
          </button>
        </div>
      </div>

      {operatorHelpers && operatorHelpers.length > 0 && (
        <div className="operator-helper-bar">
          <span className="operator-helper-label">Quick Insert:</span>
          {operatorHelpers.map((op) => (
            <button
              key={op}
              type="button"
              className="operator-chip"
              onClick={() => insertHelperToken(op)}
              disabled={disabled}
            >
              {op}
            </button>
          ))}
        </div>
      )}

      <div className="code-editor-body">
        <div className="code-gutter" aria-hidden="true">
          {lines.map((_, idx) => {
            const lineNo = idx + 1;
            const isLocked = lockedSet.has(lineNo);
            const isError = errorLine === lineNo;
            const isActive = activeLine === lineNo;
            return (
              <div
                key={lineNo}
                className={`gutter-line ${isLocked ? 'is-locked' : ''} ${isError ? 'is-error' : ''} ${
                  isActive ? 'is-executing' : ''
                }`}
              >
                <span className="gutter-num">{lineNo}</span>
                {isLocked && <Lock size={11} className="gutter-lock" />}
              </div>
            );
          })}
        </div>

        <div className="code-surface">
          <div className="code-highlight-layer" ref={highlightRef} aria-hidden="true">
            {lines.map((line, idx) => {
              const lineNo = idx + 1;
              const isLocked = lockedSet.has(lineNo);
              const isError = errorLine === lineNo;
              const isActive = activeLine === lineNo;
              return (
                <div
                  key={lineNo}
                  className={`code-line ${isLocked ? 'is-locked' : ''} ${isError ? 'is-error' : ''} ${
                    isActive ? 'is-executing' : ''
                  }`}
                >
                  {highlightPythonLine(line)}
                </div>
              );
            })}
          </div>

          <textarea
            ref={textareaRef}
            className="code-textarea"
            value={value}
            onChange={(e) => applyGuardedChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            disabled={disabled}
            aria-label="Python code editor"
            rows={Math.max(lines.length + 1, 5)}
          />
        </div>
      </div>

      {lockNotice && (
        <div className="code-lock-notice" role="status">
          <Lock size={13} /> {lockNotice}
        </div>
      )}
    </div>
  );
};
