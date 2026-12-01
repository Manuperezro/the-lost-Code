import { MissionDefinition } from '../../types/game';
import { runPython } from '../../engine/pythonRunner';

function normaliseLines(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

export const MISSIONS_WORLD_5_TO_8: MissionDefinition[] = [
  // =========================================================================
  // WORLD 5 — LOOP LABORATORY (for loops and range())
  // =========================================================================
  {
    id: 21,
    worldId: 5,
    orderInWorld: 1,
    title: 'Activate the Machine',
    kind: 'code-edit',
    topicTag: 'for Loops & range()',
    learningObjective: 'Use range() inside a for loop to repeat a statement 5 times.',
    story: 'The Loop Laboratory power machine needs five startup pulses to come back online.',
    task: 'Replace _____ with the Python function that generates 5 numbers so Power on prints 5 times.',
    byteIntro: 'A for loop repeats a fixed number of times. Which Python function goes before (5) to count from 0 to 4?',
    fragmentName: 'Fragment 21: Pulse Coil',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['for-loops', 'range'],
    sceneObject: 'lab-machine',
    sceneBeforeLabel: 'Lab Machine: Dormant',
    sceneAfterLabel: 'Lab Machine: 5x Power Online!',
    starterCode: 'for i in _____(5):\n    print("Power on")',
    lockedLines: [2],
    hints: [
      'We need the built-in Python function that creates a sequence of numbers for a for loop.',
      'The function name is range (all lowercase).',
      'Similar example:\nfor i in range(3):\n    print("Beep")',
    ],
    workedSolution: 'for i in range(5):\n    print("Power on")',
    whyItWorks: 'range(5) generates five values (0, 1, 2, 3, 4), so the indented print("Power on") runs five times.',
    visualTool: {
      kind: 'for-loop',
      title: 'Step-by-Step for Loop',
      caption: 'Click Next Step to watch i change on every pass through range(5).',
      range: { start: 0, stop: 5, step: 1 },
      code: 'for i in range(5):\n    print("Power on")',
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your for loop on line 1.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/\bfor\b/.test(code) || !/\brange\s*\(/.test(code)) {
        return {
          passed: false,
          feedback: 'Use a for loop with range(5) instead of writing five separate prints.',
          terminalOutput: res.output,
        };
      }
      if (res.output.length === 5 && res.output.every((l) => l === 'Power on')) {
        return {
          passed: true,
          feedback: 'Hum-whirrr! The laboratory machine pulses five times and switches on!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `The machine received ${res.output.length} pulses instead of 5. Use range(5).`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 22,
    worldId: 5,
    orderInWorld: 2,
    title: 'The Counting Robot',
    kind: 'predict-output',
    topicTag: 'range(start, stop)',
    learningObjective: 'Predict the output of range(1, 6), remembering that the stop number is excluded.',
    story: 'A counting drone is calibrating its sensors. Predict the exact numbers it will print before activating it.',
    task: 'Type each number printed by this loop, one per line.',
    byteIntro: 'Watch the stop value carefully! range(1, 6) starts at 1 and stops BEFORE 6.',
    fragmentName: 'Fragment 22: Counter Chip',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['range', 'for-loops'],
    sceneObject: 'counting-robot',
    sceneBeforeLabel: 'Counting Robot: Calibration Pending',
    sceneAfterLabel: 'Counting Robot: 1 to 5 Calibrated!',
    predictCode: 'for i in range(1, 6):\n    print(i)',
    predictPlaceholder: 'Type each printed number on its own line...',
    predictMultiline: true,
    hints: [
      'The first number is 1. Does range(1, 6) include 6?',
      'In Python, range(start, stop) stops one step BEFORE the stop number (so it stops at 5).',
      'The output has 5 lines: 1, then 2, then 3, then 4, then 5.',
    ],
    workedSolution: '1\n2\n3\n4\n5',
    whyItWorks: 'range(1, 6) begins at 1 and stops just before 6, printing 1, 2, 3, 4, and 5.',
    visualTool: {
      kind: 'for-loop',
      title: 'Step Through range(1, 6)',
      caption: 'Use Next Step to trace every iteration.',
      range: { start: 1, stop: 6, step: 1 },
      code: 'for i in range(1, 6):\n    print(i)',
    },
    validate: ({ predictedOutput }) => {
      const lines = normaliseLines(predictedOutput ?? '');
      const expected = ['1', '2', '3', '4', '5'];
      if (lines.length === 5 && expected.every((v, idx) => lines[idx] === v)) {
        return {
          passed: true,
          feedback: 'Spot on! range(1, 6) counts from 1 up to 5 (6 is not included).',
          terminalOutput: expected,
        };
      }
      if (lines.includes('6')) {
        return {
          passed: false,
          feedback: 'Close! Remember that in Python, range(1, 6) stops BEFORE 6, so 6 is not printed.',
        };
      }
      if (lines[0] === '0') {
        return {
          passed: false,
          feedback: 'Check the start number: range(1, 6) starts at 1, not 0.',
        };
      }
      return {
        passed: false,
        feedback: 'Put each number on its own line, starting at 1 and stopping before 6.',
      };
    },
  },
  {
    id: 23,
    worldId: 5,
    orderInWorld: 3,
    title: 'Repair the Loop',
    kind: 'code-edit',
    topicTag: 'Loop Syntax & Indentation',
    learningObjective: 'Fix both a missing colon and missing indentation in a for loop.',
    story: 'A cooling fan loop in the laboratory has two classic Python bugs at once!',
    task: 'Fix the missing colon on line 1 AND indent print(i) on line 2.',
    byteIntro: 'Check two things: the end of the for line, and the spaces at the start of print(i)!',
    fragmentName: 'Fragment 23: Indent Rotor',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['for-loops', 'indentation'],
    sceneObject: 'generator',
    sceneBeforeLabel: 'Cooling Fan: Syntax & Indent Fault',
    sceneAfterLabel: 'Cooling Fan: Spinning Smoothly!',
    starterCode: 'for i in range(5)\nprint(i)',
    hints: [
      'There are two problems here: one at the end of line 1, and one at the start of line 2.',
      'Add a colon : after range(5) and indent print(i) by 4 spaces.',
      'Similar example:\nfor n in range(3):\n    print(n)',
    ],
    workedSolution: 'for i in range(5):\n    print(i)',
    whyItWorks: 'The colon starts the loop block, and indenting print(i) places it inside the for loop so 0, 1, 2, 3, 4 are printed.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check both the colon on line 1 and indentation on line 2.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.join(',') === '0,1,2,3,4') {
        return {
          passed: true,
          feedback: 'Both bugs fixed! The cooling fan whirs cleanly through 0 to 4.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Keep range(5) and print(i) so the loop prints 0, 1, 2, 3, 4.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 24,
    worldId: 5,
    orderInWorld: 4,
    title: 'The Energy Generator',
    kind: 'predict-output',
    topicTag: 'range(start, stop, step)',
    learningObjective: 'Trace a for loop that uses start, stop, and step values.',
    story: 'The lab energy generator charges in steps of 30 units. Predict the exact charge levels it will print!',
    task: 'Use the visual range(start, stop, step) explorer if you like, then type the numbers printed (one per line).',
    byteIntro: 'range(20, 101, 30) means: START at 20, STOP before 101, and jump in STEPs of 30!',
    fragmentName: 'Fragment 24: Step Capacitor',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['range'],
    sceneObject: 'energy-gen',
    sceneBeforeLabel: 'Energy Generator: Awaiting Step Prediction',
    sceneAfterLabel: 'Energy Generator: 20 -> 50 -> 80 Charged!',
    predictCode: 'for i in range(20, 101, 30):\n    print(i)',
    predictPlaceholder: 'Type each printed number on its own line...',
    predictMultiline: true,
    hints: [
      'Start at 20, then keep adding 30 while the number is still less than 101.',
      '20 + 30 = 50. 50 + 30 = 80. What is 80 + 30? Is 110 less than 101?',
      'Because 110 is past 101, the loop stops after printing three numbers: 20, 50, and 80.',
    ],
    workedSolution: '20\n50\n80',
    whyItWorks: 'start=20, step=30 produces 20, 50, 80. The next step (110) is past stop=101, so the loop finishes.',
    visualTool: {
      kind: 'range-stepper',
      title: 'Visual Guide: range(start, stop, step)',
      caption: 'See how start=20, stop=101, and step=30 jump along the number line.',
      range: { start: 20, stop: 101, step: 30 },
      code: 'for i in range(20, 101, 30):\n    print(i)',
    },
    validate: ({ predictedOutput }) => {
      const lines = normaliseLines(predictedOutput ?? '');
      const expected = ['20', '50', '80'];
      if (lines.length === 3 && expected.every((v, idx) => lines[idx] === v)) {
        return {
          passed: true,
          feedback: 'Brilliant! The Energy Generator charges cleanly at 20, 50, and 80!',
          terminalOutput: expected,
        };
      }
      if (lines.includes('110')) {
        return {
          passed: false,
          feedback: '110 is greater than the stop value (101), so Python stops at 80.',
        };
      }
      return {
        passed: false,
        feedback: 'Start at 20 and add 30 each time, stopping before 101. Put each number on a new line.',
      };
    },
  },
  {
    id: 25,
    worldId: 5,
    orderInWorld: 5,
    title: 'Robot Escape',
    kind: 'robot-code',
    topicTag: 'Robot Loop Challenge',
    learningObjective: 'Use a for loop to move a robot 3 spaces to the exit pad.',
    story: 'A friendly lab bot is trapped 3 tiles left of the exit teleporter. Program its movement loop so it reaches the exit!',
    task: 'Complete the for loop so move_right() runs exactly 3 times.',
    byteIntro: 'Note: move_right() is a special game command built for this lab — not a standard Python function. Use a for loop to call it 3 times!',
    fragmentName: 'Fragment 25: Nav Core',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['for-loops', 'range', 'indentation'],
    sceneObject: 'robot-grid',
    sceneBeforeLabel: 'Lab Bot: Trapped at Tile 0',
    sceneAfterLabel: 'Loop Laboratory Restored! Loop Engine Earned!',
    starterCode: 'for i in range(___):\n    move_right()',
    robotTargetSpaces: 3,
    robotNote: 'Heads up: move_right() is a special command created for this game, not a built-in Python function.',
    hints: [
      'How many spaces right does the robot need to travel to reach the glowing exit?',
      'Put the number 3 inside range(3) so move_right() repeats 3 times.',
      'Similar example:\nfor i in range(4):\n    move_right()',
    ],
    workedSolution: 'for i in range(3):\n    move_right()',
    whyItWorks: 'range(3) repeats the indented move_right() command three times, guiding the robot right onto tile 3.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your for loop syntax.',
          terminalOutput: res.output,
          robotMoves: res.robotMoves,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/\bfor\b/.test(code)) {
        return {
          passed: false,
          feedback: 'Use a for loop with range(3) rather than calling move_right() manually.',
          terminalOutput: res.output,
          robotMoves: res.robotMoves,
        };
      }
      if (res.robotMoves === 3) {
        return {
          passed: true,
          feedback: 'Beep-boop! The robot reached the exit! Loop Laboratory is restored and you earned the Loop Engine!',
          terminalOutput: res.output,
          robotMoves: 3,
        };
      }
      return {
        passed: false,
        feedback: `The robot moved ${res.robotMoves} space(s), but the exit is exactly 3 spaces to the right!`,
        terminalOutput: res.output,
        robotMoves: res.robotMoves,
      };
    },
  },

  // =========================================================================
  // WORLD 6 — INFINITE VOLCANO (while loops and counter updates)
  // =========================================================================
  {
    id: 26,
    worldId: 6,
    orderInWorld: 1,
    title: 'The Reactor Counter',
    kind: 'predict-output',
    topicTag: 'Tracing while Loops',
    learningObjective: 'Trace a while loop condition and counter update step by step.',
    story: 'Inside Infinite Volcano, the monitoring screen runs a short while loop. Trace what it prints before touching the controls!',
    task: 'Step through the visual while-loop checker, then type the numbers this code prints (one per line).',
    byteIntro: 'Before EVERY loop pass, Python checks the condition count <= 3. As soon as count becomes 4, the loop stops!',
    fragmentName: 'Fragment 26: Thermal Gauge',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['while-loops', 'counter-updates'],
    sceneObject: 'reactor-gauge',
    sceneBeforeLabel: 'Reactor Monitor: Trace Required',
    sceneAfterLabel: 'Reactor Monitor: Sequence Confirmed!',
    predictCode: 'count = 1\n\nwhile count <= 3:\n    print(count)\n    count = count + 1',
    predictPlaceholder: 'Type each printed number on its own line...',
    predictMultiline: true,
    hints: [
      'count starts at 1. Is 1 <= 3 True? Yes! So it prints 1, then count becomes 2.',
      'Next it checks 2 <= 3 (True, prints 2, count becomes 3), then 3 <= 3 (True, prints 3, count becomes 4).',
      'When count is 4, 4 <= 3 is False, so the loop stops after printing 1, 2, and 3.',
    ],
    workedSolution: '1\n2\n3',
    whyItWorks: 'The condition count <= 3 is True for 1, 2, and 3. After printing 3, count increases to 4, making count <= 3 False.',
    visualTool: {
      kind: 'while-loop',
      title: 'Step-by-Step while Loop Condition',
      caption: 'Click Next Step to watch the condition check before every iteration.',
      whileDemo: {
        initVar: 'count',
        initVal: 1,
        conditionLabel: 'count <= 3',
        stepLabel: 'count = count + 1',
        steps: [
          { iteration: 1, value: 1, conditionResult: true, output: '1', nextValue: 2 },
          { iteration: 2, value: 2, conditionResult: true, output: '2', nextValue: 3 },
          { iteration: 3, value: 3, conditionResult: true, output: '3', nextValue: 4 },
          { iteration: 4, value: 4, conditionResult: false },
        ],
      },
    },
    validate: ({ predictedOutput }) => {
      const lines = normaliseLines(predictedOutput ?? '');
      const expected = ['1', '2', '3'];
      if (lines.length === 3 && expected.every((v, idx) => lines[idx] === v)) {
        return {
          passed: true,
          feedback: 'Exact trace! You followed both the condition check and counter update.',
          terminalOutput: expected,
        };
      }
      if (lines.includes('4')) {
        return {
          passed: false,
          feedback: 'When count becomes 4, count <= 3 is False, so 4 is never printed!',
        };
      }
      return {
        passed: false,
        feedback: 'Check each step starting from count = 1 while count <= 3. Put one number per line.',
      };
    },
  },
  {
    id: 27,
    worldId: 6,
    orderInWorld: 2,
    title: 'Missing Colon',
    kind: 'code-edit',
    topicTag: 'while Statement Syntax',
    learningObjective: 'Fix a missing colon at the end of a while loop header.',
    story: 'A lava vent valve refuses to cycle because its while loop is missing a vital piece of syntax.',
    task: 'Repair the while statement on line 2 so the valve vents three times.',
    byteIntro: 'Just like if and for, every while statement must end with a colon!',
    fragmentName: 'Fragment 27: Vent Seal',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['while-loops'],
    sceneObject: 'lava-vent',
    sceneBeforeLabel: 'Lava Vent: SyntaxError',
    sceneAfterLabel: 'Lava Vent: Pressure Released!',
    starterCode: 'vent = 1\nwhile vent <= 3\n    print("Venting", vent)\n    vent = vent + 1',
    lockedLines: [1, 3, 4],
    hints: [
      'Look at the end of line 2 (while vent <= 3).',
      'Add a colon : right after 3.',
      'Similar example:\nwhile count <= 5:\n    print(count)',
    ],
    workedSolution: 'vent = 1\nwhile vent <= 3:\n    print("Venting", vent)\n    vent = vent + 1',
    whyItWorks: 'Adding the colon : completes the while header so Python runs the indented block while vent <= 3.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the end of your while statement on line 2.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.join('|') === 'Venting 1|Venting 2|Venting 3') {
        return {
          passed: true,
          feedback: 'Steam hisses safely out of the volcano! The while statement is repaired.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Keep vent <= 3 so it prints Venting 1, Venting 2, Venting 3.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 28,
    worldId: 6,
    orderInWorld: 3,
    title: 'Infinite Loop',
    kind: 'code-edit',
    topicTag: 'Fixing Infinite Loops',
    learningObjective: 'Add a missing counter update to stop an infinite while loop.',
    story: 'ALARM! The volcanic reactor is overheating because count stays at 1 forever and the while loop never ends!',
    task: 'Add an indented counter update inside the while loop so count increases by 1 each time and prints 1 to 5.',
    byteIntro: 'Your counter needs to change, otherwise the loop will never stop! Add count = count + 1 inside the loop.',
    fragmentName: 'Fragment 28: Brake Rod',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['counter-updates', 'while-loops'],
    sceneObject: 'reactor-core',
    sceneBeforeLabel: 'Reactor Core: OVERHEATING (Infinite Loop!)',
    sceneAfterLabel: 'Reactor Core: Stabilised (1 to 5)!',
    starterCode: 'count = 1\n\nwhile count <= 5:\n    print(count)\n',
    lockedLines: [1, 3, 4],
    hints: [
      'Why does count <= 5 stay True forever? Because count is never updated!',
      'Add an indented line underneath print(count) that adds 1 to count.',
      'Similar example:\n    count = count + 1',
    ],
    workedSolution: 'count = 1\n\nwhile count <= 5:\n    print(count)\n    count = count + 1',
    whyItWorks: 'Updating count = count + 1 (or count += 1) inside the loop ensures count eventually reaches 6, stopping the loop.',
    visualTool: {
      kind: 'while-loop',
      title: 'Why Counter Updates Matter',
      caption: 'Without updating count, count <= 5 is ALWAYS True.',
      whileDemo: {
        initVar: 'count',
        initVal: 1,
        conditionLabel: 'count <= 5',
        stepLabel: 'count = count + 1',
        steps: [
          { iteration: 1, value: 1, conditionResult: true, output: '1', nextValue: 2 },
          { iteration: 2, value: 2, conditionResult: true, output: '2', nextValue: 3 },
          { iteration: 3, value: 3, conditionResult: true, output: '3', nextValue: 4 },
          { iteration: 4, value: 4, conditionResult: true, output: '4', nextValue: 5 },
          { iteration: 5, value: 5, conditionResult: true, output: '5', nextValue: 6 },
          { iteration: 6, value: 6, conditionResult: false },
        ],
      },
    },
    validate: ({ code }) => {
      const res = runPython(code, { maxIterations: 30 });
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Add an indented counter update like count = count + 1.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.join(',') === '1,2,3,4,5') {
        return {
          passed: true,
          feedback: 'Phew! Reactor stabilised! Updating the counter stopped the infinite loop.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `Your loop printed [${res.output.join(', ')}]. It should print 1, 2, 3, 4, 5.`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 29,
    worldId: 6,
    orderInWorld: 4,
    title: 'The Broken Countdown',
    kind: 'code-edit',
    topicTag: 'Countdown Loop',
    learningObjective: 'Use subtraction (-) to count downwards in a while loop.',
    story: 'To cool the magma chamber, the emergency timer must count DOWN from 5 to 1.',
    task: 'Replace ___ with the correct arithmetic operator so count decreases from 5 down to 1.',
    byteIntro: 'Watch the direction! count starts at 5 and needs to get smaller until count > 0 becomes False.',
    fragmentName: 'Fragment 29: Coolant Timer',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['counter-updates', 'arithmetic'],
    sceneObject: 'countdown',
    sceneBeforeLabel: 'Coolant Timer: Missing Operator',
    sceneAfterLabel: 'Coolant Timer: 5, 4, 3, 2, 1 Cooled!',
    starterCode: 'count = 5\n\nwhile count > 0:\n    print(count)\n    count = count ___ 1',
    lockedLines: [1, 3, 4],
    operatorHelpers: ['+', '-', '*', '/'],
    hints: [
      'If you add 1, count becomes 6, 7, 8... and will NEVER stop! What operator makes a number smaller?',
      'Use the minus sign (-) so count decreases by 1 each loop.',
      'Similar example: timer = timer - 1',
    ],
    workedSolution: 'count = 5\n\nwhile count > 0:\n    print(count)\n    count = count - 1',
    whyItWorks: 'Subtracting 1 each pass counts 5, 4, 3, 2, 1. When count hits 0, count > 0 becomes False and the countdown ends.',
    validate: ({ code }) => {
      const res = runPython(code, { maxIterations: 30 });
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check line 5 — use - to count downwards.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.join(',') === '5,4,3,2,1') {
        return {
          passed: true,
          feedback: '5, 4, 3, 2, 1 — coolant deployed! Great countdown loop.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `Expected 5, 4, 3, 2, 1 but got [${res.output.join(', ')}].`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 30,
    worldId: 6,
    orderInWorld: 5,
    title: 'The Exit Door',
    kind: 'code-edit',
    topicTag: 'User-Controlled while Loop',
    learningObjective: 'Complete a while loop controlled by user input and explain how it stops.',
    story: 'The volcanic exit hatch runs a safety check until the adventurer types "no". Repair the loop and explain how it stops!',
    task: '1) Complete the while condition on line 3 so the loop runs while again equals "yes".\n2) Answer BYTE\'s quick question below about how the loop stops.',
    byteIntro: 'Use == to check if again equals "yes". Then pick the best explanation of how the loop stops!',
    fragmentName: 'Fragment 30: Exit Keycard',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['while-loops', 'assign-vs-compare'],
    sceneObject: 'volcano-exit',
    sceneBeforeLabel: 'Volcano Exit: Loop Incomplete',
    sceneAfterLabel: 'Infinite Volcano Restored! Reactor Crystal Earned!',
    starterCode: 'again = "yes"\n\nwhile again ___ "yes":\n    print("Working")\n    again = input("Again? yes/no: ")',
    lockedLines: [1, 4, 5],
    sampleInputs: ['yes', 'no'],
    inputLabels: ['1st Reply', '2nd Reply'],
    followUp: {
      prompt: 'Quick Check: How does this while loop stop?',
      options: [
        {
          id: 'fu-correct',
          label: 'When the user types something other than "yes" (like "no"), again == "yes" becomes False.',
          isCorrect: true,
          feedback: 'Exactly right! Updating again with input() allows the condition to become False.',
        },
        {
          id: 'fu-runs-once',
          label: 'It automatically stops after running 3 times.',
          isCorrect: false,
          feedback: 'Not quite — there is no counter here. It depends on what the user types into again.',
        },
        {
          id: 'fu-print',
          label: 'The print("Working") command turns the loop off.',
          isCorrect: false,
          feedback: 'print() only displays text; it does not change the while condition.',
        },
      ],
    },
    hints: [
      'Line 3 needs a comparison operator to check if again matches "yes".',
      'Use == (two equals signs) on line 3: while again == "yes":',
      'For the quick check: think about what makes again == "yes" become False when the user types "no".',
    ],
    workedSolution: 'again = "yes"\n\nwhile again == "yes":\n    print("Working")\n    again = input("Again? yes/no: ")',
    whyItWorks: 'The loop checks again == "yes" before every pass. When the user types "no", again changes to "no", making the condition False so the loop ends.',
    validate: ({ code, followUpId }) => {
      const res = runPython(code, { inputs: ['yes', 'no'], maxIterations: 20 });
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your comparison operator on line 3.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/while\s+again\s*==\s*["']yes["']\s*:/.test(code)) {
        return {
          passed: false,
          feedback: 'Complete line 3 as: while again == "yes":',
          terminalOutput: res.output,
        };
      }
      const resStopFirst = runPython(code, { inputs: ['no'], maxIterations: 20 });
      if (res.output.length !== 2 || resStopFirst.output.length !== 1) {
        return {
          passed: false,
          feedback: 'Make sure the loop repeats while again == "yes" and stops when "no" is typed.',
          terminalOutput: res.output,
        };
      }
      if (followUpId !== 'fu-correct') {
        return {
          passed: false,
          feedback: 'Your Python code works! Now answer BYTE\'s quick explanation question below to unlock the exit door.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: true,
        feedback: 'The volcano exit opens! Infinite Volcano is safe and you earned the Reactor Crystal!',
        terminalOutput: res.output,
      };
    },
  },

  // =========================================================================
  // WORLD 7 — MERCHANT TOWN (Combining previous knowledge)
  // =========================================================================
  {
    id: 31,
    worldId: 7,
    orderInWorld: 1,
    title: 'The Addition Machine',
    kind: 'code-edit',
    topicTag: 'Two-Number Calculator',
    learningObjective: 'Read two numbers using float(input()) and display their sum.',
    story: 'A bakery merchant in Merchant Town needs a working addition till for adding two item prices.',
    task: 'Complete lines 2 and 3 so the program reads a second number with float(input(...)), adds a and b, and prints total.',
    byteIntro: 'Look at line 1 — it uses float(input(...)) so decimals like 2.50 work too. Follow the same pattern on line 2!',
    fragmentName: 'Fragment 31: Ledger Bead',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['float-convert', 'arithmetic'],
    sceneObject: 'merchant-till',
    sceneBeforeLabel: 'Bakery Till: Incomplete Code',
    sceneAfterLabel: 'Bakery Till: Summing Sales!',
    starterCode:
      'a = float(input("First number: "))\nb = ______(input("Second number: "))\ntotal = _____\nprint("Total:", total)',
    lockedLines: [1, 4],
    sampleInputs: ['4.5', '3.5'],
    inputLabels: ['First Number', 'Second Number'],
    hints: [
      'Line 2 should convert the second input with float(...), just like line 1.',
      'Line 3 should add a and b together using +.',
      'Similar example:\nb = float(input("Second number: "))\ntotal = a + b',
    ],
    workedSolution:
      'a = float(input("First number: "))\nb = float(input("Second number: "))\ntotal = a + b\nprint("Total:", total)',
    whyItWorks: 'Both inputs are converted with float() and summed with a + b, so both whole and decimal prices add accurately.',
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['4.5', '3.5'] });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Check lines 2 and 3 carefully.',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      const r2 = runPython(code, { inputs: ['10', '2.25'] });
      if (
        r1.inputsUsed >= 2 &&
        r1.output[0] === 'Total: 8.0' &&
        r2.ok &&
        r2.output[0] === 'Total: 12.25'
      ) {
        return {
          passed: true,
          feedback: 'Cha-ching! The bakery till adds decimal and whole prices smoothly.',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'With 4.5 and 3.5, the till should print Total: 8.0 (and Total: 12.25 for 10 and 2.25).',
        terminalOutput: r1.output,
      };
    },
  },
  {
    id: 32,
    worldId: 7,
    orderInWorld: 2,
    title: 'Choose an Operation',
    kind: 'code-edit',
    topicTag: 'if / elif Calculator',
    learningObjective: 'Repair a calculator using if and elif to choose addition or subtraction.',
    story: 'The blacksmith needs a calculator that can either add OR subtract depending on the symbol typed.',
    task: 'Fix the two bugs in the if/elif statements so "+" prints a + b and "-" prints a - b.',
    byteIntro: 'Check line 4 (= vs ==) and line 6 (missing colon or keyword)!',
    fragmentName: 'Fragment 32: Switch Lever',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['conditionals', 'assign-vs-compare'],
    sceneObject: 'forge-calc',
    sceneBeforeLabel: 'Forge Calculator: Broken Branch',
    sceneAfterLabel: 'Forge Calculator: + and - Working!',
    starterCode:
      'a = int(input("First: "))\nb = int(input("Second: "))\nop = input("Choose + or -: ")\nif op = "+":\n    print(a + b)\nelif op == "-"\n    print(a - b)',
    lockedLines: [1, 2, 3, 5, 7],
    sampleInputs: ['10', '4', '-'],
    inputLabels: ['First', 'Second', 'Operation (+ or -)'],
    hints: [
      'Check line 4: it uses a single = instead of ==.',
      'Check the end of line 6: what punctuation mark must end every elif line?',
      'Line 4 should be if op == "+": and line 6 should be elif op == "-":',
    ],
    workedSolution:
      'a = int(input("First: "))\nb = int(input("Second: "))\nop = input("Choose + or -: ")\nif op == "+":\n    print(a + b)\nelif op == "-":\n    print(a - b)',
    whyItWorks: 'Using == for comparison and ending elif with a colon lets the program pick either addition or subtraction.',
    validate: ({ code }) => {
      const rSub = runPython(code, { inputs: ['10', '4', '-'] });
      if (!rSub.ok) {
        return {
          passed: false,
          feedback: rSub.error?.friendlyHint ?? 'Check lines 4 and 6 carefully.',
          terminalOutput: rSub.output,
          errorLine: rSub.error?.line,
          diagnosticTag: rSub.error?.tag,
        };
      }
      const rAdd = runPython(code, { inputs: ['10', '4', '+'] });
      if (rSub.output[0] === '6' && rAdd.ok && rAdd.output[0] === '14') {
        return {
          passed: true,
          feedback: 'Both + and - branches work! The blacksmith can calculate totals and discounts.',
          terminalOutput: rSub.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure "+" prints 14 for 10 and 4, and "-" prints 6.',
        terminalOutput: rSub.output,
      };
    },
  },
  {
    id: 33,
    worldId: 7,
    orderInWorld: 3,
    title: 'Currency Exchange',
    kind: 'code-edit',
    topicTag: 'Currency Converter',
    learningObjective: 'Multiply a float input by a fixed exchange rate (1.20).',
    story: 'Travellers from overseas want to exchange British Pounds (GBP) into Euros (EUR) at the classroom rate of 1.20.',
    task: 'Replace _____ on line 2 with the classroom exchange rate 1.20 so GBP converts to EUR.',
    byteIntro: 'For every 1 GBP, a traveller receives 1.20 EUR. Multiply gbp by 1.20!',
    fragmentName: 'Fragment 33: Exchange Coin',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['floats', 'float-convert', 'arithmetic'],
    sceneObject: 'exchange-desk',
    sceneBeforeLabel: 'Currency Booth: Rate Missing',
    sceneAfterLabel: 'Currency Booth: GBP -> EUR Online!',
    starterCode: 'gbp = float(input("GBP: "))\neur = gbp * _____\nprint("EUR:", eur)',
    lockedLines: [1, 3],
    sampleInputs: ['10'],
    inputLabels: ['Amount in GBP'],
    hints: [
      'Delete the underscores _____ on line 2.',
      'Type the fictional classroom rate 1.20 (no quotation marks — it is a float!).',
      'Line 2 should read: eur = gbp * 1.20',
    ],
    workedSolution: 'gbp = float(input("GBP: "))\neur = gbp * 1.20\nprint("EUR:", eur)',
    whyItWorks: 'Multiplying the float gbp by 1.20 calculates the EUR value (for example, 10 GBP * 1.20 = 12.0 EUR).',
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['10'] });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Replace _____ with the float 1.20 on line 2.',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      const r2 = runPython(code, { inputs: ['25'] });
      if (
        r1.output[0] === 'EUR: 12.0' &&
        r2.ok &&
        r2.output[0] === 'EUR: 30.0'
      ) {
        return {
          passed: true,
          feedback: 'The currency board lights up! 10 GBP cleanly converts to 12.0 EUR.',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'Use the classroom rate 1.20 so 10 GBP prints EUR: 12.0.',
        terminalOutput: r1.output,
      };
    },
  },
  {
    id: 34,
    worldId: 7,
    orderInWorld: 4,
    title: 'Three Customers',
    kind: 'code-edit',
    topicTag: 'for Loop + Converter',
    learningObjective: 'Wrap a currency converter inside a for loop so it serves 3 customers.',
    story: 'A queue of three customers is waiting at the currency desk! Right now the program only serves one person.',
    task: 'Add a for loop on line 1 using range(3) and make sure the 3 converter lines are indented inside it.',
    byteIntro: 'Line 1 is ready for your for loop! Notice lines 2, 3, and 4 are already indented for you — write the loop header on line 1.',
    fragmentName: 'Fragment 34: Queue Bell',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['for-loops', 'indentation'],
    sceneObject: 'merchant-queue',
    sceneBeforeLabel: 'Merchant Queue: 3 Customers Waiting',
    sceneAfterLabel: 'Merchant Queue: All 3 Customers Served!',
    starterCode:
      'for i in range(___):\n    gbp = float(input("GBP: "))\n    eur = gbp * 1.20\n    print("EUR:", eur)',
    lockedLines: [2, 3, 4],
    sampleInputs: ['10', '20', '5'],
    inputLabels: ['Customer 1 (GBP)', 'Customer 2 (GBP)', 'Customer 3 (GBP)'],
    hints: [
      'How many customers are in the queue?',
      'Replace ___ with 3 so the indented currency converter runs three times.',
      'Line 1 should read: for i in range(3):',
    ],
    workedSolution:
      'for i in range(3):\n    gbp = float(input("GBP: "))\n    eur = gbp * 1.20\n    print("EUR:", eur)',
    whyItWorks: 'Putting the three indented lines inside for i in range(3): repeats the entire conversion for three customers in a row.',
    validate: ({ code }) => {
      const res = runPython(code, { inputs: ['10', '20', '5'] });
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your for loop header on line 1.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (
        res.inputsUsed === 3 &&
        res.output.length === 3 &&
        res.output[0] === 'EUR: 12.0' &&
        res.output[1] === 'EUR: 24.0' &&
        res.output[2] === 'EUR: 6.0'
      ) {
        return {
          passed: true,
          feedback: 'All three customers served in seconds! Great combination of loops and arithmetic.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'The converter should run 3 times using range(3), converting 10, 20, and 5 GBP.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 35,
    worldId: 7,
    orderInWorld: 5,
    title: "The Merchant's Final Request",
    kind: 'code-edit',
    topicTag: 'while Loop Converter',
    learningObjective: 'Repeat a short currency converter using a while loop until the user types "no".',
    story: 'Busy market days can have any number of customers. Make the currency converter keep repeating until the merchant enters "no"!',
    task: 'Complete lines 2 and 6 so the loop runs while again != "no" (or while again == "yes") and asks the user whether to convert again.',
    byteIntro: 'Check line 2 for the while condition, and line 6 to update again using input() so the merchant can stop when they type "no"!',
    fragmentName: 'Fragment 35: Market Ledger',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['while-loops', 'float-convert'],
    sceneObject: 'market-square',
    sceneBeforeLabel: 'Market Square: Converter Needs Repeat Control',
    sceneAfterLabel: 'Merchant Town Restored! Golden Calculator Earned!',
    starterCode:
      'again = "yes"\nwhile again ___ "no":\n    gbp = float(input("GBP: "))\n    eur = gbp * 1.20\n    print("EUR:", eur)\n    again = ____("Another customer? yes/no: ")',
    lockedLines: [1, 3, 4, 5],
    sampleInputs: ['10', 'yes', '25', 'no'],
    inputLabels: ['1st GBP', 'Continue?', '2nd GBP', 'Continue?'],
    operatorHelpers: ['!=', '=='],
    hints: [
      'Line 2 should keep running as long as again is NOT equal to "no" (use !=).',
      'Line 6 needs the input() function so the merchant can type "yes" or "no".',
      'Line 2: while again != "no":\nLine 6: again = input("Another customer? yes/no: ")',
    ],
    workedSolution:
      'again = "yes"\nwhile again != "no":\n    gbp = float(input("GBP: "))\n    eur = gbp * 1.20\n    print("EUR:", eur)\n    again = input("Another customer? yes/no: ")',
    whyItWorks: 'The while loop repeats while again != "no". When the user types "no" into input(), the condition becomes False and the shop closes cleanly.',
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['10', 'yes', '25', 'no'], maxIterations: 15 });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Check lines 2 and 6 carefully.',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      const r2 = runPython(code, { inputs: ['5', 'no'], maxIterations: 15 });
      if (
        r1.output.length === 2 &&
        r1.output[0] === 'EUR: 12.0' &&
        r1.output[1] === 'EUR: 30.0' &&
        r2.ok &&
        r2.output.length === 1 &&
        r2.output[0] === 'EUR: 6.0'
      ) {
        return {
          passed: true,
          feedback: 'Merchant Town cheers! Trade is restored and you earned the Golden Calculator!',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure the converter repeats while the user does not enter "no", and updates again using input().',
        terminalOutput: r1.output,
      };
    },
  },

  // =========================================================================
  // WORLD 8 — THE FINAL BOSS (Review and apply all previous concepts)
  // =========================================================================
  {
    id: 36,
    worldId: 8,
    orderInWorld: 1,
    title: 'Syntax Attack',
    kind: 'code-edit',
    topicTag: 'Boss Phase 1: Debugging',
    learningObjective: 'Find and fix three simple syntax errors in one short program.',
    story: 'You enter the Central Computer! The Bug fires a Syntax Attack — scrambling quotes, brackets, and a colon in the firewall!',
    task: 'Fix all THREE syntax errors in the firewall script so it prints Shield online and Firewall ready.',
    byteIntro: 'Take it one line at a time! Check line 1 for brackets, line 2 for quotes, and line 4 for a colon.',
    fragmentName: 'Fragment 36: Firewall Patch',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['debugging', 'print'],
    sceneObject: 'boss-1',
    sceneBeforeLabel: 'The Bug HP: 100% — Syntax Attack Active!',
    sceneAfterLabel: 'The Bug HP: 80% — Syntax Attack Deflected!',
    starterCode:
      'print "Shield online"\nstatus = "ready\nif status == "ready"\n    print("Firewall ready")',
    hints: [
      'Line 1 is missing brackets around "Shield online".',
      'Line 2 is missing a closing quotation mark after ready.',
      'Line 3 is missing a colon : at the end of the if statement.',
    ],
    workedSolution:
      'print("Shield online")\nstatus = "ready"\nif status == "ready":\n    print("Firewall ready")',
    whyItWorks: 'Fixing brackets on print(), closing the string on line 2, and ending the if statement with a colon resolves all three syntax errors.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check each line for brackets, quotes, and colons.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.length === 2 && res.output[0] === 'Shield online' && res.output[1] === 'Firewall ready') {
        return {
          passed: true,
          feedback: 'Direct hit! All three syntax traps dismantled — The Bug takes 20% damage!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'The firewall needs to print "Shield online" and then "Firewall ready".',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 37,
    worldId: 8,
    orderInWorld: 2,
    title: 'Data Type Trap',
    kind: 'code-edit',
    topicTag: 'Boss Phase 2: Data Types',
    learningObjective: 'Repair incorrect input conversion inside a power-boost calculation.',
    story: 'The Bug springs a Data Type Trap! The shield booster asks for a power level, but crashes when doubling it.',
    task: 'Fix line 1 so power is converted to an integer with int(), allowing power * 2 to calculate correctly.',
    byteIntro: 'Remember what input() returns! Without int(), "15" * 2 gives "1515" (repeated text) instead of 30!',
    fragmentName: 'Fragment 37: Type Shield',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['int-convert', 'integers'],
    sceneObject: 'boss-2',
    sceneBeforeLabel: 'The Bug HP: 80% — Data Type Trap!',
    sceneAfterLabel: 'The Bug HP: 60% — Type Trap Shattered!',
    starterCode:
      'power = input("Power level: ")\nboost = power * 2\nprint("Boost:", boost)',
    lockedLines: [2, 3],
    sampleInputs: ['15'],
    inputLabels: ['Power Level'],
    hints: [
      'Watch what happens if you click Run right now: "15" * 2 repeats the text to make "1515" instead of 30!',
      'Wrap input("Power level: ") inside int(...) on line 1.',
      'Line 1 should read: power = int(input("Power level: "))',
    ],
    workedSolution:
      'power = int(input("Power level: "))\nboost = power * 2\nprint("Boost:", boost)',
    whyItWorks: 'Converting the string "15" into the integer 15 means power * 2 calculates 30 instead of repeating text.',
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['15'] });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Check line 1 — convert the input using int().',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      if (r1.output[0] === 'Boost: 1515') {
        return {
          passed: false,
          feedback: 'Aha! Look at the terminal: "15" * 2 gave "1515" because power is still a string! Wrap input(...) in int().',
          terminalOutput: r1.output,
          diagnosticTag: 'type-error',
        };
      }
      const r2 = runPython(code, { inputs: ['25'] });
      if (r1.output[0] === 'Boost: 30' && r2.ok && r2.output[0] === 'Boost: 50') {
        return {
          passed: true,
          feedback: 'Boom! The Data Type Trap shatters — The Bug drops to 60% HP!',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'With input 15, the program should output Boost: 30.',
        terminalOutput: r1.output,
      };
    },
  },
  {
    id: 38,
    worldId: 8,
    orderInWorld: 3,
    title: 'The Broken Algorithm',
    kind: 'code-order',
    topicTag: 'Boss Phase 3: Algorithm Order',
    learningObjective: 'Arrange input, calculation, and output lines in the right algorithmic order.',
    story: 'The Bug scrambled the Central Computer\'s shield calculator into the wrong order!',
    task: 'Put the four lines in the right order: read both numbers first, calculate total, then print the result.',
    byteIntro: 'Think Input -> Process -> Output! Get num1 and num2 before calculating total, and print total last.',
    fragmentName: 'Fragment 38: Logic Core',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['debugging', 'input'],
    sceneObject: 'boss-3',
    sceneBeforeLabel: 'The Bug HP: 60% — Algorithm Scrambled!',
    sceneAfterLabel: 'The Bug HP: 40% — Algorithm Restored!',
    orderBlocks: [
      { id: 'c4', code: 'print("Total:", total)' },
      { id: 'c3', code: 'total = num1 + num2' },
      { id: 'c1', code: 'num1 = int(input("Number 1: "))' },
      { id: 'c2', code: 'num2 = int(input("Number 2: "))' },
    ],
    sampleInputs: ['8', '7'],
    hints: [
      'A calculator must ask for inputs before it can add them.',
      'total = num1 + num2 must come AFTER num1 and num2, and BEFORE print("Total:", total).',
      'Order: num1, num2, total = num1 + num2, print("Total:", total).',
    ],
    workedSolution:
      'num1 = int(input("Number 1: "))\nnum2 = int(input("Number 2: "))\ntotal = num1 + num2\nprint("Total:", total)',
    whyItWorks: 'Following Input -> Process -> Output guarantees every variable exists before it is used in the calculation and printed.',
    validate: ({ orderedIds }) => {
      const actual = orderedIds ?? [];
      const map: Record<string, string> = {
        c1: 'num1 = int(input("Number 1: "))',
        c2: 'num2 = int(input("Number 2: "))',
        c3: 'total = num1 + num2',
        c4: 'print("Total:", total)',
      };
      const assembled = actual.map((id) => map[id]).join('\n');
      const res = runPython(assembled, { inputs: ['8', '7'] });
      // Accept either c1,c2 or c2,c1 before c3 and c4
      const validOrder =
        actual.length === 4 &&
        actual[2] === 'c3' &&
        actual[3] === 'c4' &&
        ((actual[0] === 'c1' && actual[1] === 'c2') || (actual[0] === 'c2' && actual[1] === 'c1'));
      if (res.ok && validOrder && res.output[0] === 'Total: 15') {
        return {
          passed: true,
          feedback: 'Algorithm restored! Another blast hits The Bug — down to 40% HP!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: res.error?.friendlyHint ?? 'Remember Input -> Process -> Output: collect both numbers first, add them, then print total.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 39,
    worldId: 8,
    orderInWorld: 4,
    title: 'The Loop Trap',
    kind: 'code-edit',
    topicTag: 'Boss Phase 4: Loop Repair',
    learningObjective: 'Fix both an indentation error and a missing counter update inside a while loop.',
    story: 'The Bug tries to freeze the Central Computer with a double Loop Trap!',
    task: 'Fix BOTH problems: indent print("Strike", hits) inside the while loop, and add hits = hits + 1 so it strikes 3 times (1, 2, 3).',
    byteIntro: 'Two fixes needed: indent line 3 AND add an indented counter update on line 4 so the loop stops after 3 strikes!',
    fragmentName: 'Fragment 39: Loop Breaker',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['indentation', 'counter-updates', 'while-loops'],
    sceneObject: 'boss-4',
    sceneBeforeLabel: 'The Bug HP: 40% — Loop Trap Engaged!',
    sceneAfterLabel: 'The Bug HP: 20% — Final Core Exposed!',
    starterCode: 'hits = 1\nwhile hits <= 3:\nprint("Strike", hits)\n',
    lockedLines: [1, 2],
    hints: [
      'Line 3 needs 4 spaces of indentation so it sits inside the while loop.',
      'Even after indenting line 3, hits stays 1 forever unless you update it inside the loop!',
      'Add an indented line 4:\n    hits = hits + 1',
    ],
    workedSolution: 'hits = 1\nwhile hits <= 3:\n    print("Strike", hits)\n    hits = hits + 1',
    whyItWorks: 'Indenting both lines inside while hits <= 3: prints Strike 1, Strike 2, Strike 3 and stops once hits reaches 4.',
    validate: ({ code }) => {
      const res = runPython(code, { maxIterations: 25 });
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the indentation on line 3 and add a counter update on line 4.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.join('|') === 'Strike 1|Strike 2|Strike 3') {
        return {
          passed: true,
          feedback: 'Three clean strikes! The Bug is down to 20% HP — time for the final mission!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `Expected Strike 1, Strike 2, Strike 3, but got [${res.output.join(', ')}].`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 40,
    worldId: 8,
    orderInWorld: 5,
    title: 'Defeat The Bug',
    kind: 'code-edit',
    topicTag: 'Final Boss: Guess the Number',
    learningObjective: 'Complete a guided Guess the Number game using int(), for, if/else, and break.',
    story: 'This is it! Crack The Bug\'s secret security code (7) in 3 tries to erase the virus and restore the entire kingdom!',
    task: 'Most of the program is ready! Fill in the 3 missing blanks:\n• Line 2: use range(3) for 3 tries\n• Line 3: convert input with int\n• Line 6: use break to exit the loop when the guess is correct',
    byteIntro: 'Every skill you learned comes together here! Replace the three blanks (___) and defeat The Bug once and for all!',
    fragmentName: 'Fragment 40: The Lost Code',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['break', 'for-loops', 'conditionals', 'int-convert', 'debugging'],
    sceneObject: 'boss-final',
    sceneBeforeLabel: 'THE BUG — FINAL CORE (20% HP)',
    sceneAfterLabel: 'THE BUG DEFEATED! KINGDOM RESTORED!',
    starterCode:
      'secret = 7\nfor turn in _____(3):\n    guess = ___(input("Guess the secret code: "))\n    if guess == secret:\n        print("Code cracked! The Bug is defeated!")\n        _____\n    else:\n        print("Try again")',
    lockedLines: [1, 4, 5, 7, 8],
    sampleInputs: ['3', '7'],
    inputLabels: ['1st Guess', '2nd Guess'],
    hints: [
      'Line 2 needs range to loop 3 times: for turn in range(3):',
      'Line 3 needs int to turn the typed guess into a whole number so guess == secret works.',
      'Line 6 needs the keyword break so the loop stops immediately once the code is cracked!',
    ],
    workedSolution:
      'secret = 7\nfor turn in range(3):\n    guess = int(input("Guess the secret code: "))\n    if guess == secret:\n        print("Code cracked! The Bug is defeated!")\n        break\n    else:\n        print("Try again")',
    whyItWorks: 'The for loop gives up to 3 attempts, int() converts each guess into a whole number, if checks guess == secret, and break immediately ends the loop once you win!',
    validate: ({ code }) => {
      const rWin2 = runPython(code, { inputs: ['3', '7', '9'] });
      if (!rWin2.ok) {
        return {
          passed: false,
          feedback: rWin2.error?.friendlyHint ?? 'Check the three blanks on lines 2, 3, and 6.',
          terminalOutput: rWin2.output,
          errorLine: rWin2.error?.line,
          diagnosticTag: rWin2.error?.tag,
        };
      }
      if (!/\bbreak\b/.test(code)) {
        return {
          passed: false,
          feedback: 'Remember to include break on line 6 so the loop stops immediately when the secret number is guessed!',
          terminalOutput: rWin2.output,
        };
      }
      const rWin1 = runPython(code, { inputs: ['7', '1', '2'] });
      const rLose = runPython(code, { inputs: ['1', '2', '3'] });
      const win2Ok =
        rWin2.inputsUsed === 2 &&
        rWin2.output.length === 2 &&
        rWin2.output[0] === 'Try again' &&
        rWin2.output[1] === 'Code cracked! The Bug is defeated!';
      const win1Ok =
        rWin1.ok &&
        rWin1.inputsUsed === 1 &&
        rWin1.output.length === 1 &&
        rWin1.output[0] === 'Code cracked! The Bug is defeated!';
      const loseOk =
        rLose.ok &&
        rLose.inputsUsed === 3 &&
        rLose.output.length === 3 &&
        rLose.output.every((l) => l === 'Try again');

      if (win2Ok && win1Ok && loseOk) {
        return {
          passed: true,
          feedback: 'VICTORY! The Bug dissolves into clean code! You are officially a Python Hero!',
          terminalOutput: rWin2.output,
        };
      }
      return {
        passed: false,
        feedback: 'Check all three blanks: range(3) on line 2, int(...) on line 3, and break on line 6.',
        terminalOutput: rWin2.output,
      };
    },
  },
];
