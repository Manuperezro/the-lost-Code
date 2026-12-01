export type PyValue =
  | { kind: 'int'; value: number }
  | { kind: 'float'; value: number }
  | { kind: 'str'; value: string }
  | { kind: 'bool'; value: boolean }
  | { kind: 'none'; value: null };

export interface TerminalLine {
  kind: 'output' | 'input' | 'error' | 'system' | 'robot';
  text: string;
}

export interface PyError {
  line?: number;
  type: string;
  message: string;
  friendlyHint: string;
  tag:
    | 'missing-quote'
    | 'missing-bracket'
    | 'missing-colon'
    | 'indentation'
    | 'assign-in-condition'
    | 'placeholder'
    | 'type-error'
    | 'name-error'
    | 'value-error'
    | 'infinite-loop'
    | 'syntax';
}

export interface RunPythonResult {
  ok: boolean;
  output: string[];
  terminalLines: TerminalLine[];
  variables: Record<string, PyValue>;
  robotMoves: number;
  inputsUsed: number;
  loopIterations: number;
  error?: PyError;
}

interface Token {
  type:
    | 'NUMBER'
    | 'STRING'
    | 'IDENT'
    | 'OP'
    | 'LPAREN'
    | 'RPAREN'
    | 'COMMA'
    | 'EOF';
  value: string;
  isFloat?: boolean;
}

interface SourceLine {
  lineNo: number;
  indent: number;
  raw: string;
  text: string;
}

class ExecutionError extends Error {
  pyError: PyError;
  constructor(pyError: PyError) {
    super(pyError.message);
    this.pyError = pyError;
  }
}

class BreakSignal {}
class ContinueSignal {}

export function formatPyValue(val: PyValue): string {
  if (val.kind === 'str') return val.value;
  if (val.kind === 'bool') return val.value ? 'True' : 'False';
  if (val.kind === 'none') return 'None';
  if (val.kind === 'float') {
    if (Number.isInteger(val.value)) return val.value.toFixed(1);
    // Avoid floating point noise like 12.000000000000002
    return String(Number(val.value.toFixed(10)));
  }
  return String(val.value);
}

function isTruthy(val: PyValue): boolean {
  if (val.kind === 'bool') return val.value;
  if (val.kind === 'int' || val.kind === 'float') return val.value !== 0;
  if (val.kind === 'str') return val.value.length > 0;
  return false;
}

function stripInlineComment(rawLine: string): string {
  let inQuote: '"' | "'" | null = null;
  for (let i = 0; i < rawLine.length; i++) {
    const ch = rawLine[i];
    if (inQuote) {
      if (ch === '\\' && i + 1 < rawLine.length) {
        i++;
        continue;
      }
      if (ch === inQuote) {
        inQuote = null;
      }
    } else {
      if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === '#') {
        return rawLine.slice(0, i);
      }
    }
  }
  return rawLine;
}

function checkQuotesAndBrackets(text: string, lineNo: number): void {
  let inQuote: '"' | "'" | null = null;
  let parenDepth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuote) {
      if (ch === '\\' && i + 1 < text.length) {
        i++;
        continue;
      }
      if (ch === inQuote) {
        inQuote = null;
      }
    } else {
      if (ch === '"' || ch === "'") {
        inQuote = ch;
      } else if (ch === '(') {
        parenDepth++;
      } else if (ch === ')') {
        parenDepth--;
        if (parenDepth < 0) {
          throw new ExecutionError({
            line: lineNo,
            type: 'SyntaxError',
            message: `Line ${lineNo}: unmatched closing bracket ')'`,
            friendlyHint: `Check the brackets on line ${lineNo}. There is an extra ')' without a matching '('.`,
            tag: 'missing-bracket',
          });
        }
      }
    }
  }

  if (inQuote) {
    throw new ExecutionError({
      line: lineNo,
      type: 'SyntaxError',
      message: `Line ${lineNo}: unterminated string literal`,
      friendlyHint: `Check your quotation marks on line ${lineNo}. Every string must start and end with matching ${inQuote} marks.`,
      tag: 'missing-quote',
    });
  }

  if (parenDepth > 0) {
    throw new ExecutionError({
      line: lineNo,
      type: 'SyntaxError',
      message: `Line ${lineNo}: '(' was never closed`,
      friendlyHint: `Check your brackets on line ${lineNo}. You opened a '(' that needs a closing ')'.`,
      tag: 'missing-bracket',
    });
  }
}

function containsUnquotedPlaceholder(text: string): boolean {
  let inQuote: '"' | "'" | null = null;
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuote) {
      if (ch === '\\' && i + 1 < text.length) {
        i++;
        continue;
      }
      if (ch === inQuote) inQuote = null;
    } else {
      if (ch === '"' || ch === "'") inQuote = ch;
      else out += ch;
    }
  }
  return /_{2,}/.test(out);
}

function hasSingleEqualsInCondition(cond: string): boolean {
  let inQuote: '"' | "'" | null = null;
  for (let i = 0; i < cond.length; i++) {
    const ch = cond[i];
    if (inQuote) {
      if (ch === '\\' && i + 1 < cond.length) {
        i++;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      continue;
    }
    if (ch === '=') {
      const prev = i > 0 ? cond[i - 1] : '';
      const next = i + 1 < cond.length ? cond[i + 1] : '';
      if (prev !== '=' && prev !== '!' && prev !== '<' && prev !== '>' && next !== '=') {
        return true;
      }
    }
  }
  return false;
}

function tokenizeExpression(expr: string, lineNo: number): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = expr.length;

  while (i < len) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }

    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let str = '';
      let closed = false;
      while (i < len) {
        if (expr[i] === '\\' && i + 1 < len) {
          const next = expr[i + 1];
          if (next === 'n') str += '\n';
          else if (next === 't') str += '\t';
          else str += next;
          i += 2;
          continue;
        }
        if (expr[i] === quote) {
          closed = true;
          i++;
          break;
        }
        str += expr[i];
        i++;
      }
      if (!closed) {
        throw new ExecutionError({
          line: lineNo,
          type: 'SyntaxError',
          message: `Line ${lineNo}: unterminated string literal`,
          friendlyHint: `Check your quotation marks on line ${lineNo}. Make sure the text ends with a matching ${quote}.`,
          tag: 'missing-quote',
        });
      }
      tokens.push({ type: 'STRING', value: str });
      continue;
    }

    if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < len && /[0-9]/.test(expr[i + 1]))) {
      let numStr = '';
      let hasDot = false;
      while (i < len && (/[0-9]/.test(expr[i]) || (expr[i] === '.' && !hasDot))) {
        if (expr[i] === '.') hasDot = true;
        numStr += expr[i];
        i++;
      }
      tokens.push({ type: 'NUMBER', value: numStr, isFloat: hasDot });
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let ident = '';
      while (i < len && /[A-Za-z0-9_]/.test(expr[i])) {
        ident += expr[i];
        i++;
      }
      if (ident === 'and' || ident === 'or' || ident === 'not') {
        tokens.push({ type: 'OP', value: ident });
      } else {
        tokens.push({ type: 'IDENT', value: ident });
      }
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',' });
      i++;
      continue;
    }

    const two = expr.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '//', '**'].includes(two)) {
      tokens.push({ type: 'OP', value: two });
      i += 2;
      continue;
    }

    if (['+', '-', '*', '/', '%', '<', '>'].includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }

    if (ch === '=') {
      throw new ExecutionError({
        line: lineNo,
        type: 'SyntaxError',
        message: `Line ${lineNo}: invalid '=' in expression`,
        friendlyHint: `Did you mean to use == (two equals signs) to compare values on line ${lineNo}?`,
        tag: 'assign-in-condition',
      });
    }

    throw new ExecutionError({
      line: lineNo,
      type: 'SyntaxError',
      message: `Line ${lineNo}: unexpected character '${ch}'`,
      friendlyHint: `Python could not understand '${ch}' on line ${lineNo}. Check your spelling and symbols.`,
      tag: 'syntax',
    });
  }

  tokens.push({ type: 'EOF', value: '' });
  return tokens;
}

interface RuntimeContext {
  vars: Record<string, PyValue>;
  output: string[];
  terminalLines: TerminalLine[];
  inputs: string[];
  inputIndex: number;
  robotMoves: number;
  loopIterations: number;
  maxIterations: number;
}

class ExprEvaluator {
  private tokens: Token[];
  private pos = 0;
  private ctx: RuntimeContext;
  private lineNo: number;

  constructor(expr: string, ctx: RuntimeContext, lineNo: number) {
    this.tokens = tokenizeExpression(expr, lineNo);
    this.ctx = ctx;
    this.lineNo = lineNo;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    return this.tokens[this.pos++];
  }

  evaluate(): PyValue {
    const val = this.parseOr();
    if (this.peek().type !== 'EOF') {
      throw new ExecutionError({
        line: this.lineNo,
        type: 'SyntaxError',
        message: `Line ${this.lineNo}: unexpected token '${this.peek().value}'`,
        friendlyHint: `Check line ${this.lineNo} for missing operators, commas, or brackets near '${this.peek().value}'.`,
        tag: 'syntax',
      });
    }
    return val;
  }

  private parseOr(): PyValue {
    let left = this.parseAnd();
    while (this.peek().type === 'OP' && this.peek().value === 'or') {
      this.consume();
      const right = this.parseAnd();
      left = { kind: 'bool', value: isTruthy(left) || isTruthy(right) };
    }
    return left;
  }

  private parseAnd(): PyValue {
    let left = this.parseNot();
    while (this.peek().type === 'OP' && this.peek().value === 'and') {
      this.consume();
      const right = this.parseNot();
      left = { kind: 'bool', value: isTruthy(left) && isTruthy(right) };
    }
    return left;
  }

  private parseNot(): PyValue {
    if (this.peek().type === 'OP' && this.peek().value === 'not') {
      this.consume();
      const val = this.parseNot();
      return { kind: 'bool', value: !isTruthy(val) };
    }
    return this.parseComparison();
  }

  private parseComparison(): PyValue {
    let left = this.parseAddSub();
    const cmpOps = ['==', '!=', '<', '<=', '>', '>='];
    if (this.peek().type === 'OP' && cmpOps.includes(this.peek().value)) {
      let result = true;
      while (this.peek().type === 'OP' && cmpOps.includes(this.peek().value)) {
        const op = this.consume().value;
        const right = this.parseAddSub();
        if (!this.compareValues(left, right, op)) {
          result = false;
        }
        left = right;
      }
      return { kind: 'bool', value: result };
    }
    return left;
  }

  private compareValues(a: PyValue, b: PyValue, op: string): boolean {
    const aIsNum = a.kind === 'int' || a.kind === 'float' || a.kind === 'bool';
    const bIsNum = b.kind === 'int' || b.kind === 'float' || b.kind === 'bool';

    if (op === '==' || op === '!=') {
      let eq = false;
      if (a.kind === 'str' && b.kind === 'str') {
        eq = a.value === b.value;
      } else if (aIsNum && bIsNum) {
        eq = Number(a.value) === Number(b.value);
      } else if (a.kind === 'none' && b.kind === 'none') {
        eq = true;
      }
      return op === '==' ? eq : !eq;
    }

    if (aIsNum && bIsNum) {
      const av = Number(a.value);
      const bv = Number(b.value);
      if (op === '<') return av < bv;
      if (op === '<=') return av <= bv;
      if (op === '>') return av > bv;
      if (op === '>=') return av >= bv;
    }

    if (a.kind === 'str' && b.kind === 'str') {
      if (op === '<') return a.value < b.value;
      if (op === '<=') return a.value <= b.value;
      if (op === '>') return a.value > b.value;
      if (op === '>=') return a.value >= b.value;
    }

    throw new ExecutionError({
      line: this.lineNo,
      type: 'TypeError',
      message: `Line ${this.lineNo}: '${op}' not supported between '${a.kind}' and '${b.kind}'`,
      friendlyHint: `You are trying to compare text (${a.kind === 'str' ? 'str' : b.kind}) with a number on line ${this.lineNo}. Convert input to int() or float() first.`,
      tag: 'type-error',
    });
  }

  private parseAddSub(): PyValue {
    let left = this.parseMulDiv();
    while (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      if (op === '+') {
        if (left.kind === 'str' && right.kind === 'str') {
          left = { kind: 'str', value: left.value + right.value };
        } else if ((left.kind === 'int' || left.kind === 'float') && (right.kind === 'int' || right.kind === 'float')) {
          const isFloat = left.kind === 'float' || right.kind === 'float';
          left = { kind: isFloat ? 'float' : 'int', value: left.value + right.value };
        } else {
          throw new ExecutionError({
            line: this.lineNo,
            type: 'TypeError',
            message: `Line ${this.lineNo}: can only concatenate str (not "${right.kind}") to str`,
            friendlyHint: `You cannot add text (string) and a number together on line ${this.lineNo}. Make sure numbers are not inside quotes, or convert text with int() / float().`,
            tag: 'type-error',
          });
        }
      } else {
        if ((left.kind === 'int' || left.kind === 'float') && (right.kind === 'int' || right.kind === 'float')) {
          const isFloat = left.kind === 'float' || right.kind === 'float';
          left = { kind: isFloat ? 'float' : 'int', value: left.value - right.value };
        } else {
          throw new ExecutionError({
            line: this.lineNo,
            type: 'TypeError',
            message: `Line ${this.lineNo}: unsupported operand type(s) for -: '${left.kind}' and '${right.kind}'`,
            friendlyHint: `Subtraction only works on numbers. Check that your values on line ${this.lineNo} are integers or floats, not strings.`,
            tag: 'type-error',
          });
        }
      }
    }
    return left;
  }

  private parseMulDiv(): PyValue {
    let left = this.parseUnary();
    while (
      this.peek().type === 'OP' &&
      ['*', '/', '//', '%'].includes(this.peek().value)
    ) {
      const op = this.consume().value;
      const right = this.parseUnary();

      if (op === '*' && ((left.kind === 'str' && right.kind === 'int') || (left.kind === 'int' && right.kind === 'str'))) {
        const strVal = left.kind === 'str' ? left.value : (right as { kind: 'str'; value: string }).value;
        const count = left.kind === 'int' ? left.value : (right as { kind: 'int'; value: number }).value;
        left = { kind: 'str', value: strVal.repeat(Math.max(0, Math.min(count, 200))) };
        continue;
      }

      if ((left.kind === 'int' || left.kind === 'float') && (right.kind === 'int' || right.kind === 'float')) {
        if ((op === '/' || op === '//' || op === '%') && right.value === 0) {
          throw new ExecutionError({
            line: this.lineNo,
            type: 'ZeroDivisionError',
            message: `Line ${this.lineNo}: division by zero`,
            friendlyHint: `You cannot divide by zero on line ${this.lineNo}.`,
            tag: 'value-error',
          });
        }
        const isFloat = left.kind === 'float' || right.kind === 'float';
        if (op === '*') {
          left = { kind: isFloat ? 'float' : 'int', value: left.value * right.value };
        } else if (op === '/') {
          left = { kind: 'float', value: left.value / right.value };
        } else if (op === '//') {
          left = { kind: isFloat ? 'float' : 'int', value: Math.floor(left.value / right.value) };
        } else if (op === '%') {
          left = { kind: isFloat ? 'float' : 'int', value: left.value % right.value };
        }
      } else {
        throw new ExecutionError({
          line: this.lineNo,
          type: 'TypeError',
          message: `Line ${this.lineNo}: unsupported operand type(s) for ${op}: '${left.kind}' and '${right.kind}'`,
          friendlyHint: `You can only use '${op}' with numbers on line ${this.lineNo}. Check if a variable is still text (a string) and needs int() or float().`,
          tag: 'type-error',
        });
      }
    }
    return left;
  }

  private parseUnary(): PyValue {
    if (this.peek().type === 'OP' && (this.peek().value === '-' || this.peek().value === '+')) {
      const op = this.consume().value;
      const val = this.parseUnary();
      if (val.kind === 'int' || val.kind === 'float') {
        return { kind: val.kind, value: op === '-' ? -val.value : val.value };
      }
      throw new ExecutionError({
        line: this.lineNo,
        type: 'TypeError',
        message: `Line ${this.lineNo}: bad operand type for unary ${op}: '${val.kind}'`,
        friendlyHint: `You can only put '${op}' before a number on line ${this.lineNo}.`,
        tag: 'type-error',
      });
    }
    return this.parsePower();
  }

  private parsePower(): PyValue {
    const base = this.parsePrimary();
    if (this.peek().type === 'OP' && this.peek().value === '**') {
      this.consume();
      const exp = this.parseUnary();
      if ((base.kind === 'int' || base.kind === 'float') && (exp.kind === 'int' || exp.kind === 'float')) {
        const isFloat = base.kind === 'float' || exp.kind === 'float' || exp.value < 0;
        return { kind: isFloat ? 'float' : 'int', value: Math.pow(base.value, exp.value) };
      }
      throw new ExecutionError({
        line: this.lineNo,
        type: 'TypeError',
        message: `Line ${this.lineNo}: unsupported operand type(s) for **`,
        friendlyHint: `Use numbers with ** on line ${this.lineNo}.`,
        tag: 'type-error',
      });
    }
    return base;
  }

  private parsePrimary(): PyValue {
    const tok = this.peek();

    if (tok.type === 'NUMBER') {
      this.consume();
      return tok.isFloat
        ? { kind: 'float', value: parseFloat(tok.value) }
        : { kind: 'int', value: parseInt(tok.value, 10) };
    }

    if (tok.type === 'STRING') {
      this.consume();
      return { kind: 'str', value: tok.value };
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const val = this.parseOr();
      if (this.peek().type !== 'RPAREN') {
        throw new ExecutionError({
          line: this.lineNo,
          type: 'SyntaxError',
          message: `Line ${this.lineNo}: expected ')'`,
          friendlyHint: `Missing closing bracket ')' on line ${this.lineNo}.`,
          tag: 'missing-bracket',
        });
      }
      this.consume();
      return val;
    }

    if (tok.type === 'IDENT') {
      this.consume();
      if (tok.value === 'True') return { kind: 'bool', value: true };
      if (tok.value === 'False') return { kind: 'bool', value: false };
      if (tok.value === 'None') return { kind: 'none', value: null };

      if (this.peek().type === 'LPAREN') {
        this.consume();
        const args: PyValue[] = [];
        if (this.peek().type !== 'RPAREN') {
          args.push(this.parseOr());
          while (this.peek().type === 'COMMA') {
            this.consume();
            if (this.peek().type === 'RPAREN') break;
            args.push(this.parseOr());
          }
        }
        if (this.peek().type !== 'RPAREN') {
          throw new ExecutionError({
            line: this.lineNo,
            type: 'SyntaxError',
            message: `Line ${this.lineNo}: missing ')' after function call '${tok.value}'`,
            friendlyHint: `Check the brackets on line ${this.lineNo} — '${tok.value}(' needs a closing ')'.`,
            tag: 'missing-bracket',
          });
        }
        this.consume();
        return this.callBuiltin(tok.value, args);
      }

      if (tok.value in this.ctx.vars) {
        return this.ctx.vars[tok.value];
      }

      throw new ExecutionError({
        line: this.lineNo,
        type: 'NameError',
        message: `Line ${this.lineNo}: name '${tok.value}' is not defined`,
        friendlyHint: `Python does not recognise '${tok.value}' on line ${this.lineNo}. Check your spelling, or make sure you created the variable before using it (and put quotes around text!).`,
        tag: 'name-error',
      });
    }

    throw new ExecutionError({
      line: this.lineNo,
      type: 'SyntaxError',
      message: `Line ${this.lineNo}: unexpected syntax`,
      friendlyHint: `Check line ${this.lineNo} — something looks incomplete or out of place.`,
      tag: 'syntax',
    });
  }

  private callBuiltin(name: string, args: PyValue[]): PyValue {
    if (name === 'print') {
      const text = args.map(formatPyValue).join(' ');
      this.ctx.output.push(text);
      this.ctx.terminalLines.push({ kind: 'output', text });
      return { kind: 'none', value: null };
    }

    if (name === 'input') {
      const prompt = args.length > 0 ? formatPyValue(args[0]) : '';
      const provided =
        this.ctx.inputIndex < this.ctx.inputs.length
          ? this.ctx.inputs[this.ctx.inputIndex]
          : '';
      this.ctx.inputIndex++;
      this.ctx.terminalLines.push({
        kind: 'input',
        text: `${prompt}${provided}`,
      });
      return { kind: 'str', value: provided };
    }

    if (name === 'int') {
      if (args.length !== 1) {
        throw new ExecutionError({
          line: this.lineNo,
          type: 'TypeError',
          message: `Line ${this.lineNo}: int() takes 1 argument`,
          friendlyHint: `Put one value inside int(...), such as int(input("Age: ")).`,
          tag: 'type-error',
        });
      }
      const arg = args[0];
      if (arg.kind === 'int') return arg;
      if (arg.kind === 'float') return { kind: 'int', value: Math.trunc(arg.value) };
      if (arg.kind === 'bool') return { kind: 'int', value: arg.value ? 1 : 0 };
      if (arg.kind === 'str') {
        const trimmed = arg.value.trim();
        if (/^-?\d+$/.test(trimmed)) {
          return { kind: 'int', value: parseInt(trimmed, 10) };
        }
        throw new ExecutionError({
          line: this.lineNo,
          type: 'ValueError',
          message: `Line ${this.lineNo}: invalid literal for int(): '${arg.value}'`,
          friendlyHint: `int() can only convert whole numbers (like "15"). For decimal numbers like "3.5", use float() instead.`,
          tag: 'value-error',
        });
      }
      throw new ExecutionError({
        line: this.lineNo,
        type: 'TypeError',
        message: `Line ${this.lineNo}: cannot convert '${arg.kind}' to int`,
        friendlyHint: `Make sure you pass a string or number to int().`,
        tag: 'type-error',
      });
    }

    if (name === 'float') {
      if (args.length !== 1) {
        throw new ExecutionError({
          line: this.lineNo,
          type: 'TypeError',
          message: `Line ${this.lineNo}: float() takes 1 argument`,
          friendlyHint: `Put one value inside float(...), such as float(input("Price: ")).`,
          tag: 'type-error',
        });
      }
      const arg = args[0];
      if (arg.kind === 'float') return arg;
      if (arg.kind === 'int') return { kind: 'float', value: arg.value };
      if (arg.kind === 'str') {
        const trimmed = arg.value.trim();
        if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
          return { kind: 'float', value: parseFloat(trimmed) };
        }
        throw new ExecutionError({
          line: this.lineNo,
          type: 'ValueError',
          message: `Line ${this.lineNo}: could not convert string to float: '${arg.value}'`,
          friendlyHint: `float() expects a valid number such as "4.5" or "10".`,
          tag: 'value-error',
        });
      }
      throw new ExecutionError({
        line: this.lineNo,
        type: 'TypeError',
        message: `Line ${this.lineNo}: cannot convert '${arg.kind}' to float`,
        friendlyHint: `Make sure you pass a string or number to float().`,
        tag: 'type-error',
      });
    }

    if (name === 'str') {
      if (args.length === 0) return { kind: 'str', value: '' };
      return { kind: 'str', value: formatPyValue(args[0]) };
    }

    if (name === 'len') {
      if (args.length === 1 && args[0].kind === 'str') {
        return { kind: 'int', value: args[0].value.length };
      }
      throw new ExecutionError({
        line: this.lineNo,
        type: 'TypeError',
        message: `Line ${this.lineNo}: len() expects a string`,
        friendlyHint: `Use len() on text inside quotes or a string variable.`,
        tag: 'type-error',
      });
    }

    if (name === 'abs') {
      if (args.length === 1 && (args[0].kind === 'int' || args[0].kind === 'float')) {
        return { kind: args[0].kind, value: Math.abs(args[0].value) };
      }
    }

    if (name === 'round') {
      if (args.length >= 1 && (args[0].kind === 'int' || args[0].kind === 'float')) {
        const digits = args.length >= 2 && args[1].kind === 'int' ? args[1].value : 0;
        const factor = Math.pow(10, digits);
        const rounded = Math.round(args[0].value * factor) / factor;
        return { kind: digits === 0 ? 'int' : 'float', value: rounded };
      }
    }

    if (name === 'move_right') {
      this.ctx.robotMoves++;
      this.ctx.terminalLines.push({
        kind: 'robot',
        text: `[ROBOT] Moved right 1 space (position: ${this.ctx.robotMoves})`,
      });
      return { kind: 'none', value: null };
    }

    throw new ExecutionError({
      line: this.lineNo,
      type: 'NameError',
      message: `Line ${this.lineNo}: name '${name}' is not defined`,
      friendlyHint: `Python does not have a command called '${name}()' on line ${this.lineNo}. Check your spelling (Python is case-sensitive, e.g. print not Print).`,
      tag: 'name-error',
    });
  }
}

function preprocessLines(code: string): SourceLine[] {
  const rawLines = code.replace(/\r\n/g, '\n').split('\n');
  const lines: SourceLine[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const lineNo = i + 1;
    // Convert tabs to 4 spaces for consistent Level 2 indentation
    const expanded = rawLines[i].replace(/\t/g, '    ');
    const withoutComment = stripInlineComment(expanded);
    const trimmedRight = withoutComment.replace(/\s+$/, '');
    if (trimmedRight.trim() === '') continue;

    const indent = trimmedRight.length - trimmedRight.trimStart().length;
    const text = trimmedRight.trim();

    if (containsUnquotedPlaceholder(text)) {
      throw new ExecutionError({
        line: lineNo,
        type: 'SyntaxError',
        message: `Line ${lineNo}: incomplete placeholder blank found`,
        friendlyHint: `Line ${lineNo} still contains a blank placeholder (____). Replace the underscores with Python code.`,
        tag: 'placeholder',
      });
    }

    // Check Python 2 style print "Welcome"
    if (/^print\s+(?!\()/.test(text)) {
      throw new ExecutionError({
        line: lineNo,
        type: 'SyntaxError',
        message: `Line ${lineNo}: Missing parentheses in call to 'print'`,
        friendlyHint: `In Python 3, print() needs round brackets around what you want to display, like print("Welcome").`,
        tag: 'missing-bracket',
      });
    }

    checkQuotesAndBrackets(text, lineNo);

    lines.push({ lineNo, indent, raw: expanded, text });
  }

  return lines;
}

function findAssignmentIndex(text: string): { idx: number; op: string } | null {
  let inQuote: '"' | "'" | null = null;
  let depth = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuote) {
      if (ch === '\\' && i + 1 < text.length) {
        i++;
        continue;
      }
      if (ch === inQuote) inQuote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
      continue;
    }
    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      depth--;
      continue;
    }
    if (depth > 0) continue;

    const two = text.slice(i, i + 2);
    if (['+=', '-=', '*=', '/='].includes(two)) {
      return { idx: i, op: two };
    }
    if (ch === '=') {
      const prev = i > 0 ? text[i - 1] : '';
      const next = i + 1 < text.length ? text[i + 1] : '';
      if (prev !== '=' && prev !== '!' && prev !== '<' && prev !== '>' && next !== '=') {
        return { idx: i, op: '=' };
      }
    }
  }
  return null;
}

function collectBlock(
  lines: SourceLine[],
  startIndex: number,
  parentIndent: number,
  headerLineNo: number,
  headerKeyword: string
): { block: SourceLine[]; nextIndex: number } {
  if (startIndex >= lines.length) {
    throw new ExecutionError({
      line: headerLineNo,
      type: 'IndentationError',
      message: `Line ${headerLineNo}: expected an indented block after '${headerKeyword}'`,
      friendlyHint: `Add at least one indented line underneath your '${headerKeyword}' statement on line ${headerLineNo}.`,
      tag: 'indentation',
    });
  }

  const first = lines[startIndex];
  if (first.indent <= parentIndent) {
    throw new ExecutionError({
      line: first.lineNo,
      type: 'IndentationError',
      message: `Line ${first.lineNo}: expected an indented block after '${headerKeyword}' on line ${headerLineNo}`,
      friendlyHint: `Python uses indentation to know which code belongs inside '${headerKeyword}'. Indent line ${first.lineNo} with 4 spaces.`,
      tag: 'indentation',
    });
  }

  const blockIndent = first.indent;
  const block: SourceLine[] = [];
  let idx = startIndex;

  while (idx < lines.length && lines[idx].indent >= blockIndent) {
    block.push(lines[idx]);
    idx++;
  }

  if (idx < lines.length && lines[idx].indent > parentIndent && lines[idx].indent < blockIndent) {
    throw new ExecutionError({
      line: lines[idx].lineNo,
      type: 'IndentationError',
      message: `Line ${lines[idx].lineNo}: unindent does not match any outer indentation level`,
      friendlyHint: `Check the spaces at the start of line ${lines[idx].lineNo}. Indentation must line up cleanly.`,
      tag: 'indentation',
    });
  }

  return { block, nextIndex: idx };
}

function parseRangeCall(iterExpr: string, ctx: RuntimeContext, lineNo: number): number[] {
  const match = iterExpr.match(/^range\s*\((.*)\)$/);
  if (!match) {
    // Check common typo like missing range name
    throw new ExecutionError({
      line: lineNo,
      type: 'SyntaxError',
      message: `Line ${lineNo}: expected range(...) in for loop`,
      friendlyHint: `In a for loop, use range(...) after 'in', for example: for i in range(5):`,
      tag: 'syntax',
    });
  }

  const inner = match[1].trim();
  if (!inner) {
    throw new ExecutionError({
      line: lineNo,
      type: 'TypeError',
      message: `Line ${lineNo}: range expected at least 1 argument, got 0`,
      friendlyHint: `Put a number inside range(), such as range(5).`,
      tag: 'type-error',
    });
  }

  // Split top-level comma arguments
  const argStrings: string[] = [];
  let current = '';
  let depth = 0;
  let inQuote: '"' | "'" | null = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (inQuote) {
      if (ch === inQuote) inQuote = null;
      current += ch;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
      current += ch;
    } else if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      argStrings.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) argStrings.push(current.trim());

  const nums: number[] = argStrings.map((argStr) => {
    const val = new ExprEvaluator(argStr, ctx, lineNo).evaluate();
    if (val.kind !== 'int') {
      throw new ExecutionError({
        line: lineNo,
        type: 'TypeError',
        message: `Line ${lineNo}: '${val.kind}' cannot be used in range()`,
        friendlyHint: `range() only accepts whole numbers (integers) on line ${lineNo}.`,
        tag: 'type-error',
      });
    }
    return val.value;
  });

  let start = 0;
  let stop = 0;
  let step = 1;
  if (nums.length === 1) {
    stop = nums[0];
  } else if (nums.length === 2) {
    start = nums[0];
    stop = nums[1];
  } else if (nums.length === 3) {
    start = nums[0];
    stop = nums[1];
    step = nums[2];
  } else {
    throw new ExecutionError({
      line: lineNo,
      type: 'TypeError',
      message: `Line ${lineNo}: range expected at most 3 arguments`,
      friendlyHint: `range() takes 1, 2, or 3 whole numbers: range(stop) or range(start, stop, step).`,
      tag: 'type-error',
    });
  }

  if (step === 0) {
    throw new ExecutionError({
      line: lineNo,
      type: 'ValueError',
      message: `Line ${lineNo}: range() arg 3 must not be zero`,
      friendlyHint: `The step value in range() cannot be 0.`,
      tag: 'value-error',
    });
  }

  const seq: number[] = [];
  if (step > 0) {
    for (let n = start; n < stop && seq.length <= ctx.maxIterations + 5; n += step) {
      seq.push(n);
    }
  } else {
    for (let n = start; n > stop && seq.length <= ctx.maxIterations + 5; n += step) {
      seq.push(n);
    }
  }
  return seq;
}

function executeBlock(lines: SourceLine[], expectedIndent: number, ctx: RuntimeContext, inLoop: boolean): void {
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.indent !== expectedIndent) {
      throw new ExecutionError({
        line: line.lineNo,
        type: 'IndentationError',
        message: `Line ${line.lineNo}: unexpected indent`,
        friendlyHint: `Check the spacing at the start of line ${line.lineNo}. It does not line up with the lines around it.`,
        tag: 'indentation',
      });
    }

    const text = line.text;

    if (text === 'pass') {
      i++;
      continue;
    }

    if (text === 'break') {
      if (!inLoop) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: 'break' outside loop`,
          friendlyHint: `'break' can only be used inside a for loop or while loop.`,
          tag: 'syntax',
        });
      }
      throw new BreakSignal();
    }

    if (text === 'continue') {
      if (!inLoop) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: 'continue' not properly in loop`,
          friendlyHint: `'continue' can only be used inside a loop.`,
          tag: 'syntax',
        });
      }
      throw new ContinueSignal();
    }

    // Check stray elif / else
    if (/^(elif\b|else\b)/.test(text)) {
      throw new ExecutionError({
        line: line.lineNo,
        type: 'SyntaxError',
        message: `Line ${line.lineNo}: '${text.split(/\s|:/)[0]}' without matching 'if'`,
        friendlyHint: `Make sure '${text.split(/\s|:/)[0]}' is aligned directly underneath an 'if' statement.`,
        tag: 'syntax',
      });
    }

    // IF / ELIF / ELSE
    if (/^if\b/.test(text)) {
      if (!text.endsWith(':')) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: expected ':' at end of if statement`,
          friendlyHint: `Missing colon ':' at the end of line ${line.lineNo}. Every if statement must end with a colon.`,
          tag: 'missing-colon',
        });
      }
      const branches: { kind: 'if' | 'elif' | 'else'; cond?: string; lineNo: number; block: SourceLine[] }[] = [];
      const firstCond = text.slice(2, -1).trim();
      if (hasSingleEqualsInCondition(firstCond)) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: invalid '=' in if condition`,
          friendlyHint: `Check your comparison on line ${line.lineNo}. Use == (two equals signs) to check if values match, not =.`,
          tag: 'assign-in-condition',
        });
      }
      const firstCollect = collectBlock(lines, i + 1, expectedIndent, line.lineNo, 'if');
      branches.push({ kind: 'if', cond: firstCond, lineNo: line.lineNo, block: firstCollect.block });
      i = firstCollect.nextIndex;

      while (i < lines.length && lines[i].indent === expectedIndent) {
        const nextLine = lines[i];
        if (/^elif\b/.test(nextLine.text)) {
          if (!nextLine.text.endsWith(':')) {
            throw new ExecutionError({
              line: nextLine.lineNo,
              type: 'SyntaxError',
              message: `Line ${nextLine.lineNo}: expected ':' at end of elif statement`,
              friendlyHint: `Missing colon ':' at the end of your elif statement on line ${nextLine.lineNo}.`,
              tag: 'missing-colon',
            });
          }
          const cond = nextLine.text.slice(4, -1).trim();
          if (hasSingleEqualsInCondition(cond)) {
            throw new ExecutionError({
              line: nextLine.lineNo,
              type: 'SyntaxError',
              message: `Line ${nextLine.lineNo}: invalid '=' in elif condition`,
              friendlyHint: `Use == (two equals signs) instead of = to compare values on line ${nextLine.lineNo}.`,
              tag: 'assign-in-condition',
            });
          }
          const col = collectBlock(lines, i + 1, expectedIndent, nextLine.lineNo, 'elif');
          branches.push({ kind: 'elif', cond, lineNo: nextLine.lineNo, block: col.block });
          i = col.nextIndex;
        } else if (/^else\b/.test(nextLine.text)) {
          if (nextLine.text !== 'else:') {
            throw new ExecutionError({
              line: nextLine.lineNo,
              type: 'SyntaxError',
              message: `Line ${nextLine.lineNo}: expected 'else:'`,
              friendlyHint: `An else line should be written simply as else: with a colon at the end (no condition).`,
              tag: 'missing-colon',
            });
          }
          const col = collectBlock(lines, i + 1, expectedIndent, nextLine.lineNo, 'else');
          branches.push({ kind: 'else', lineNo: nextLine.lineNo, block: col.block });
          i = col.nextIndex;
          break;
        } else {
          break;
        }
      }

      for (const branch of branches) {
        if (branch.kind === 'else') {
          executeBlock(branch.block, branch.block[0].indent, ctx, inLoop);
          break;
        }
        const condVal = new ExprEvaluator(branch.cond!, ctx, branch.lineNo).evaluate();
        if (isTruthy(condVal)) {
          executeBlock(branch.block, branch.block[0].indent, ctx, inLoop);
          break;
        }
      }
      continue;
    }

    // FOR LOOP
    if (/^for\b/.test(text)) {
      if (!text.endsWith(':')) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: expected ':' at end of for loop`,
          friendlyHint: `Missing colon ':' at the end of line ${line.lineNo}. Every for loop must end with a colon.`,
          tag: 'missing-colon',
        });
      }
      const forMatch = text.slice(0, -1).match(/^for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\s+(.+)$/);
      if (!forMatch) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: invalid for loop syntax`,
          friendlyHint: `A for loop should look like: for i in range(5):`,
          tag: 'syntax',
        });
      }
      const varName = forMatch[1];
      const iterExpr = forMatch[2].trim();
      const { block, nextIndex } = collectBlock(lines, i + 1, expectedIndent, line.lineNo, 'for');
      i = nextIndex;

      const values = parseRangeCall(iterExpr, ctx, line.lineNo);
      for (const n of values) {
        ctx.loopIterations++;
        if (ctx.loopIterations > ctx.maxIterations) {
          throw new ExecutionError({
            line: line.lineNo,
            type: 'RuntimeError',
            message: `Loop stopped after ${ctx.maxIterations} iterations`,
            friendlyHint: `Your loop ran too many times (${ctx.maxIterations}+). Check your range() numbers.`,
            tag: 'infinite-loop',
          });
        }
        ctx.vars[varName] = { kind: 'int', value: n };
        try {
          executeBlock(block, block[0].indent, ctx, true);
        } catch (sig) {
          if (sig instanceof BreakSignal) break;
          if (sig instanceof ContinueSignal) continue;
          throw sig;
        }
      }
      continue;
    }

    // WHILE LOOP
    if (/^while\b/.test(text)) {
      if (!text.endsWith(':')) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: expected ':' at end of while loop`,
          friendlyHint: `Missing colon ':' at the end of line ${line.lineNo}. Every while statement must end with a colon.`,
          tag: 'missing-colon',
        });
      }
      const cond = text.slice(5, -1).trim();
      if (!cond) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: missing condition in while loop`,
          friendlyHint: `Add a condition between while and ':', such as while count <= 5:`,
          tag: 'syntax',
        });
      }
      if (hasSingleEqualsInCondition(cond)) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: invalid '=' in while condition`,
          friendlyHint: `Use == (two equals signs) to compare values inside a while condition on line ${line.lineNo}.`,
          tag: 'assign-in-condition',
        });
      }
      const { block, nextIndex } = collectBlock(lines, i + 1, expectedIndent, line.lineNo, 'while');
      i = nextIndex;

      let localCount = 0;
      while (true) {
        const condVal = new ExprEvaluator(cond, ctx, line.lineNo).evaluate();
        if (!isTruthy(condVal)) break;

        localCount++;
        ctx.loopIterations++;
        if (localCount > ctx.maxIterations || ctx.loopIterations > ctx.maxIterations) {
          throw new ExecutionError({
            line: line.lineNo,
            type: 'InfiniteLoopError',
            message: `Infinite loop detected on line ${line.lineNo}! Stopped safely after ${ctx.maxIterations} iterations.`,
            friendlyHint: `Your while loop never stopped! Make sure the counter or control variable changes inside the loop so the condition eventually becomes False.`,
            tag: 'infinite-loop',
          });
        }
        try {
          executeBlock(block, block[0].indent, ctx, true);
        } catch (sig) {
          if (sig instanceof BreakSignal) break;
          if (sig instanceof ContinueSignal) continue;
          throw sig;
        }
      }
      continue;
    }

    // ASSIGNMENT OR AUGMENTED ASSIGNMENT
    const assign = findAssignmentIndex(text);
    if (assign) {
      const lhs = text.slice(0, assign.idx).trim();
      const rhs = text.slice(assign.idx + assign.op.length).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(lhs)) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: invalid variable name '${lhs}'`,
          friendlyHint: `Variable names can only contain letters, numbers, and underscores, and cannot start with a number (or have spaces).`,
          tag: 'syntax',
        });
      }
      if (!rhs) {
        throw new ExecutionError({
          line: line.lineNo,
          type: 'SyntaxError',
          message: `Line ${line.lineNo}: missing value after '${assign.op}'`,
          friendlyHint: `Put a value on the right side of '${assign.op}' on line ${line.lineNo}.`,
          tag: 'syntax',
        });
      }
      if (assign.op === '=') {
        ctx.vars[lhs] = new ExprEvaluator(rhs, ctx, line.lineNo).evaluate();
      } else {
        const opChar = assign.op[0];
        const expandedExpr = `${lhs} ${opChar} (${rhs})`;
        ctx.vars[lhs] = new ExprEvaluator(expandedExpr, ctx, line.lineNo).evaluate();
      }
      i++;
      continue;
    }

    // EXPRESSION STATEMENT (e.g. print(...), move_right())
    new ExprEvaluator(text, ctx, line.lineNo).evaluate();
    i++;
  }
}

export function runPython(
  code: string,
  options?: { inputs?: string[]; maxIterations?: number }
): RunPythonResult {
  const ctx: RuntimeContext = {
    vars: {},
    output: [],
    terminalLines: [],
    inputs: options?.inputs ?? [],
    inputIndex: 0,
    robotMoves: 0,
    loopIterations: 0,
    maxIterations: options?.maxIterations ?? 80,
  };

  try {
    const lines = preprocessLines(code);
    if (lines.length === 0) {
      return {
        ok: true,
        output: [],
        terminalLines: [{ kind: 'system', text: '(No code to run)' }],
        variables: {},
        robotMoves: 0,
        inputsUsed: 0,
        loopIterations: 0,
      };
    }

    if (lines[0].indent > 0) {
      throw new ExecutionError({
        line: lines[0].lineNo,
        type: 'IndentationError',
        message: `Line ${lines[0].lineNo}: unexpected indent`,
        friendlyHint: `The first line of code should start at the left edge with no extra spaces.`,
        tag: 'indentation',
      });
    }

    executeBlock(lines, 0, ctx, false);

    return {
      ok: true,
      output: ctx.output,
      terminalLines: ctx.terminalLines,
      variables: ctx.vars,
      robotMoves: ctx.robotMoves,
      inputsUsed: ctx.inputIndex,
      loopIterations: ctx.loopIterations,
    };
  } catch (err) {
    if (err instanceof ExecutionError) {
      ctx.terminalLines.push({
        kind: 'error',
        text: `${err.pyError.type}: ${err.pyError.message}`,
      });
      return {
        ok: false,
        output: ctx.output,
        terminalLines: ctx.terminalLines,
        variables: ctx.vars,
        robotMoves: ctx.robotMoves,
        inputsUsed: ctx.inputIndex,
        loopIterations: ctx.loopIterations,
        error: err.pyError,
      };
    }
    const fallback: PyError = {
      type: 'RuntimeError',
      message: err instanceof Error ? err.message : 'Unexpected error',
      friendlyHint: 'Check your syntax carefully and try running your code again.',
      tag: 'syntax',
    };
    ctx.terminalLines.push({ kind: 'error', text: fallback.message });
    return {
      ok: false,
      output: ctx.output,
      terminalLines: ctx.terminalLines,
      variables: ctx.vars,
      robotMoves: ctx.robotMoves,
      inputsUsed: ctx.inputIndex,
      loopIterations: ctx.loopIterations,
      error: fallback,
    };
  }
}
