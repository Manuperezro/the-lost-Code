import { MissionDefinition } from '../../types/game';
import { runPython } from '../../engine/pythonRunner';

function normaliseLines(text: string): string[] {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
}

export const MISSIONS_WORLD_1_TO_4: MissionDefinition[] = [
  // =========================================================================
  // WORLD 1 — STARTER VILLAGE (Python basics and syntax)
  // =========================================================================
  {
    id: 1,
    worldId: 1,
    orderInWorld: 1,
    title: 'The Silent Radio',
    kind: 'code-edit',
    topicTag: 'Strings & Quotes',
    learningObjective: 'Fix a missing quotation mark inside a print() statement.',
    story: 'Starter Village needs to broadcast an emergency signal, but the radio tower is completely silent.',
    task: 'Repair the broken print() line so the radio broadcasts Hello Adventurer.',
    byteIntro: 'Hi! I am BYTE. Look closely at the end of line 1 — text inside print() needs matching quotation marks on both sides.',
    fragmentName: 'Fragment 01: Quotation Seal',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['print', 'strings'],
    sceneObject: 'radio',
    sceneBeforeLabel: 'Radio Tower: Offline (Syntax Static)',
    sceneAfterLabel: 'Radio Tower: Broadcasting Clear Signal!',
    starterCode: 'print("Hello Adventurer)',
    hints: [
      'Look at the end of the text Hello Adventurer — something is missing just before the closing bracket ).',
      'In Python, every string (piece of text) must start and end with matching quotation marks, such as "..." or \'...\'.',
      'Similar example: print("Signal Online")',
    ],
    workedSolution: 'print("Hello Adventurer")',
    whyItWorks: 'Adding the closing quotation mark tells Python where the string ends, so print() can send the message to the radio.',
    visualTool: {
      kind: 'data-types',
      title: 'How Python Sees Text (Strings)',
      caption: 'Strings are always wrapped in matching quotation marks.',
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your quotation marks and brackets.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/\bprint\s*\(/.test(code)) {
        return {
          passed: false,
          feedback: 'Make sure you keep the print() statement to activate the radio.',
          terminalOutput: res.output,
        };
      }
      if (res.output.length === 1 && res.output[0].trim() === 'Hello Adventurer') {
        return {
          passed: true,
          feedback: 'Brilliant! The Starter Village radio crackles back to life with your message!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `Your code ran without errors, but it printed "${res.output.join(' ')}". The radio needs to display: Hello Adventurer`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 2,
    worldId: 1,
    orderInWorld: 2,
    title: 'The Broken Sign',
    kind: 'code-edit',
    topicTag: 'print() Brackets',
    learningObjective: 'Use round brackets with print() in Python 3.',
    story: 'The glowing welcome sign at the village gate is flickering and showing an error code.',
    task: 'Fix the missing brackets in the print statement so the sign displays Welcome.',
    byteIntro: 'In modern Python (Python 3), print is a function — it always needs round brackets ( ) around the message!',
    fragmentName: 'Fragment 02: Bracket Core',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['print', 'debugging'],
    sceneObject: 'sign',
    sceneBeforeLabel: 'Village Sign: Flickering Error',
    sceneAfterLabel: 'Village Sign: Glowing "Welcome"!',
    starterCode: 'print "Welcome"',
    hints: [
      'Something is missing around "Welcome" after the word print.',
      'Python 3 requires round brackets ( and ) immediately after print.',
      'Similar example: print("Hello")',
    ],
    workedSolution: 'print("Welcome")',
    whyItWorks: 'Putting "Welcome" inside round brackets calls the print() function properly in Python 3.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the brackets around "Welcome".',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.output.length === 1 && res.output[0].trim() === 'Welcome') {
        return {
          passed: true,
          feedback: 'Spot on! The village gate sign lights up with a warm Welcome!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `Almost there! Make sure the sign prints exactly: Welcome`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 3,
    worldId: 1,
    orderInWorld: 3,
    title: 'The Message Machine',
    kind: 'code-order',
    topicTag: 'Sequence',
    learningObjective: 'Arrange Python statements in the right top-to-bottom sequence.',
    story: 'The village message machine scrambled its broadcast lines. Python runs code from top to bottom!',
    task: 'Put the three print() lines in the right order so the terminal prints:\n1. System booting...\n2. Signal found\n3. Village online',
    byteIntro: 'Python executes instructions line by line from top to bottom. Drag the blocks or use the Up/Down buttons to sort them.',
    fragmentName: 'Fragment 03: Sequence Gear',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['print'],
    sceneObject: 'terminal',
    sceneBeforeLabel: 'Message Machine: Scrambled Broadcast',
    sceneAfterLabel: 'Message Machine: Broadcast Ordered!',
    orderBlocks: [
      { id: 'b3', code: 'print("Village online")' },
      { id: 'b1', code: 'print("System booting...")' },
      { id: 'b2', code: 'print("Signal found")' },
    ],
    hints: [
      'Which line should appear first when a machine starts up?',
      'Python always runs the top line first, then the middle line, then the bottom line.',
      'Start with print("System booting...") at position 1, and end with print("Village online").',
    ],
    workedSolution: 'print("System booting...")\nprint("Signal found")\nprint("Village online")',
    whyItWorks: 'Because Python runs statements in order from top to bottom, placing the three print() lines in sequence produces the messages in the exact order needed.',
    validate: ({ orderedIds }) => {
      const expected = ['b1', 'b2', 'b3'];
      const actual = orderedIds ?? [];
      const linesMap: Record<string, string> = {
        b1: 'print("System booting...")',
        b2: 'print("Signal found")',
        b3: 'print("Village online")',
      };
      const assembled = actual.map((id) => linesMap[id]).join('\n');
      const res = runPython(assembled);
      if (actual.length === 3 && expected.every((id, idx) => actual[idx] === id)) {
        return {
          passed: true,
          feedback: 'Clean sequence! The message machine broadcasts all three steps in order.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Not quite in the right order yet. Check the terminal output against the three required messages.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 4,
    worldId: 1,
    orderInWorld: 4,
    title: 'The Hidden Message',
    kind: 'predict-output',
    topicTag: 'Reading Code',
    learningObjective: 'Read two print() statements and predict their exact terminal output.',
    story: 'Before unlocking the village relay, BYTE wants to make sure you can read what a Python program will output.',
    task: 'Read the two print() lines below and type the exact output that will appear on screen (two lines).',
    byteIntro: 'Notice that quotation marks are NOT printed in the output — only the text inside them!',
    fragmentName: 'Fragment 04: Decoder Lens',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['print', 'strings'],
    sceneObject: 'relay',
    sceneBeforeLabel: 'Village Relay: Awaiting Verification',
    sceneAfterLabel: 'Village Relay: Code Decoded!',
    predictCode: 'print("Code Ready")\nprint("Level 1")',
    predictPlaceholder: 'Type line 1, press Enter, then type line 2...',
    predictMultiline: true,
    hints: [
      'Each print() statement creates its own line of output.',
      'Do not include the quotation marks or the word print in your answer — only the text shown in the terminal.',
      'Line 1 outputs Code Ready. What does line 2 output?',
    ],
    workedSolution: 'Code Ready\nLevel 1',
    whyItWorks: 'Each print() displays the text inside its quotation marks on a new line, without showing the quotes themselves.',
    validate: ({ predictedOutput }) => {
      const lines = normaliseLines(predictedOutput ?? '');
      if (lines.length === 2 && lines[0] === 'Code Ready' && lines[1] === 'Level 1') {
        return {
          passed: true,
          feedback: 'Exact match! You read the Python code like a true Syntax Scout.',
          terminalOutput: ['Code Ready', 'Level 1'],
        };
      }
      if ((predictedOutput ?? '').includes('"') || (predictedOutput ?? '').includes('print')) {
        return {
          passed: false,
          feedback: 'Remember: the terminal only shows the text inside the quotes, not the word print or the quotation marks.',
        };
      }
      return {
        passed: false,
        feedback: 'Check both lines carefully (including capital letters and spaces). Put each printed message on its own line.',
      };
    },
  },
  {
    id: 5,
    worldId: 1,
    orderInWorld: 5,
    title: 'Village Rescue',
    kind: 'code-edit',
    topicTag: 'Complete a Program',
    learningObjective: 'Write a complete print() line to finish a short program.',
    story: 'One final broadcast line is missing from the village rescue bulletin before the villagers can celebrate!',
    task: 'Line 1 is already locked in place. Complete line 2 so the program also prints: Find the Lost Code',
    byteIntro: 'You have got this! Line 1 is locked because it already works. Write a working print() statement on line 2.',
    fragmentName: 'Fragment 05: Village Beacon',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['print', 'strings', 'debugging'],
    sceneObject: 'beacon',
    sceneBeforeLabel: 'Village Beacon: Half-Powered',
    sceneAfterLabel: 'Starter Village Restored! Syntax Sword Earned!',
    starterCode: 'print("Mission Started")\n',
    lockedLines: [1],
    hints: [
      'On line 2, write a new print() command.',
      'Wrap Find the Lost Code inside matching quotation marks and round brackets.',
      'Similar example: print("Save the Village")',
    ],
    workedSolution: 'print("Mission Started")\nprint("Find the Lost Code")',
    whyItWorks: 'Both print() statements run in order, displaying the complete rescue instructions to Starter Village.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your syntax on line 2.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (
        res.output.length === 2 &&
        res.output[0] === 'Mission Started' &&
        res.output[1].trim() === 'Find the Lost Code'
      ) {
        return {
          passed: true,
          feedback: 'Starter Village is restored! You have earned the Syntax Sword!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure line 1 prints "Mission Started" and line 2 prints "Find the Lost Code" (check spelling and capital letters).',
        terminalOutput: res.output,
      };
    },
  },

  // =========================================================================
  // WORLD 2 — VARIABLE FOREST (Variables and data types)
  // =========================================================================
  {
    id: 6,
    worldId: 2,
    orderInWorld: 1,
    title: 'Name the Hero',
    kind: 'code-edit',
    topicTag: 'String Variables',
    learningObjective: 'Assign a string value to a variable and print it.',
    story: 'At the entrance to Variable Forest, the enchanted signpost needs your hero name stored in memory.',
    task: 'Replace ______ with any hero name inside quotation marks (a valid string) so print(hero) displays it.',
    byteIntro: 'Think of a variable like a labelled box. Here, the box is called hero — put a string (text in quotes) inside it!',
    fragmentName: 'Fragment 06: Hero Tag',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['variables', 'strings'],
    sceneObject: 'forest-gate',
    sceneBeforeLabel: 'Forest Gate: Hero Name Missing',
    sceneAfterLabel: 'Forest Gate: Hero Registered!',
    starterCode: 'hero = ______\nprint(hero)',
    lockedLines: [2],
    hints: [
      'Delete the underscores ______ and type a name inside quotation marks.',
      'Text values (strings) must be enclosed in matching quotes like "Aria" or \'Sam\'.',
      'Similar example: hero = "Nova"',
    ],
    workedSolution: 'hero = "Aria"\nprint(hero)',
    whyItWorks: 'Assigning a string to hero stores the text in that variable. print(hero) then looks inside the box and displays the name.',
    visualTool: {
      kind: 'variables',
      title: 'Variable Memory Box',
      caption: 'A variable stores a labelled value in memory.',
      variables: [{ name: 'hero', value: '"Aria"', typeLabel: 'str (text)' }],
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check that your hero name is inside quotation marks.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      const heroVar = res.variables.hero;
      if (!heroVar) {
        return {
          passed: false,
          feedback: 'Make sure you keep the variable named hero.',
          terminalOutput: res.output,
        };
      }
      if (heroVar.kind !== 'str') {
        return {
          passed: false,
          feedback: `Your hero variable currently holds a ${heroVar.kind}, not a string. Wrap the name in quotation marks, like "Nova".`,
          terminalOutput: res.output,
          diagnosticTag: 'type-error',
        };
      }
      if (heroVar.value.trim().length === 0) {
        return {
          passed: false,
          feedback: 'Give your hero a non-empty name inside the quotes!',
          terminalOutput: res.output,
        };
      }
      if (res.output.length >= 1 && res.output[0] === heroVar.value) {
        return {
          passed: true,
          feedback: `Welcome to Variable Forest, ${heroVar.value}! Your string variable is stored cleanly.`,
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Keep print(hero) on line 2 so your hero name appears in the terminal.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 7,
    worldId: 2,
    orderInWorld: 2,
    title: 'Gold Coins',
    kind: 'code-edit',
    topicTag: 'Integers vs Strings',
    learningObjective: 'Fix a TypeError caused by storing a number as a string.',
    story: 'A forest goblin merchant tried to add 5 bonus coins to a chest of 10 gold, but the counter crashed!',
    task: 'Repair the code so gold is stored as a whole number (integer) and the program prints 15.',
    byteIntro: 'Watch out! "10" in quotes is text (a string), NOT a number. Python cannot add text and 5 together!',
    fragmentName: 'Fragment 07: Integer Coin',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['integers', 'variables'],
    sceneObject: 'gold-pile',
    sceneBeforeLabel: 'Coin Counter: TypeError Crash!',
    sceneAfterLabel: 'Coin Counter: 15 Gold Counted!',
    starterCode: 'gold = "10"\nprint(gold + 5)',
    hints: [
      'Look closely at line 1: why does Python think gold is text instead of a number?',
      'Remove the quotation marks around 10 so gold becomes an integer (whole number).',
      'Similar example:\ncoins = 20\nprint(coins + 5)',
    ],
    workedSolution: 'gold = 10\nprint(gold + 5)',
    whyItWorks: 'Without quotation marks, 10 is an integer (int). Python can now add gold + 5 to produce 15.',
    visualTool: {
      kind: 'data-types',
      title: 'Strings vs Integers vs Floats',
      caption: '"10" is text, 10 is a whole number (int), and 10.5 is a decimal (float).',
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the data type of gold on line 1.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      const goldVar = res.variables.gold;
      if (!goldVar || goldVar.kind !== 'int' || goldVar.value !== 10) {
        return {
          passed: false,
          feedback: 'Store the whole number 10 in the variable gold (without quotes), and add 5 inside print().',
          terminalOutput: res.output,
        };
      }
      if (!/\+/.test(code)) {
        return {
          passed: false,
          feedback: 'Keep the addition (gold + 5) rather than typing 15 directly.',
          terminalOutput: res.output,
        };
      }
      if (res.output.length === 1 && res.output[0] === '15') {
        return {
          passed: true,
          feedback: 'Nice fix! Removing the quotes turned "10" into an integer so gold + 5 equals 15.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure the program prints 15 using gold + 5.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 8,
    worldId: 2,
    orderInWorld: 3,
    title: 'Potion Shop',
    kind: 'identify-value',
    topicTag: 'Identifying Floats',
    learningObjective: 'Identify which Python value is a float (decimal number).',
    story: 'The forest apothecary labels every potion with a Python data type. One potion requires a float value to brew properly!',
    task: 'Inspect the four potion labels below and select the one whose value is a float.',
    byteIntro: 'Remember: strings have quotes, integers are whole numbers, booleans are True/False, and floats have a decimal point!',
    fragmentName: 'Fragment 08: Float Phial',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['floats', 'booleans'],
    sceneObject: 'potions',
    sceneBeforeLabel: 'Potion Shelf: Waiting for Float Ingredient',
    sceneAfterLabel: 'Potion Shelf: Elixir Brewed!',
    identifyOptions: [
      {
        id: 'opt-str',
        label: 'Emerald Herb',
        code: 'label = "3.5"',
        valueType: 'str',
        explanation: 'Tricky one! Even though 3.5 has a dot, it is wrapped in quotation marks, so Python treats "3.5" as a string (text).',
      },
      {
        id: 'opt-int',
        label: 'Iron Tonic',
        code: 'strength = 12',
        valueType: 'int',
        explanation: '12 is a whole number with no decimal point, so it is an integer (int).',
      },
      {
        id: 'opt-float',
        label: 'Starlight Drops',
        code: 'weight = 4.75',
        valueType: 'float',
        explanation: 'Correct! 4.75 has a decimal point and no quotation marks, making it a float.',
      },
      {
        id: 'opt-bool',
        label: 'Truth Serum',
        code: 'is_ready = True',
        valueType: 'bool',
        explanation: 'True (without quotes) is a boolean (bool), not a float.',
      },
    ],
    hints: [
      'A float is a number with a decimal point — and NO quotation marks around it.',
      'Be careful of "3.5": quotes always turn anything inside them into a string!',
      'Look for a bare decimal number like 2.5 or 4.75.',
    ],
    workedSolution: 'weight = 4.75  (float)',
    whyItWorks: '4.75 is written without quotes and includes a decimal point, so Python stores it as a float.',
    visualTool: {
      kind: 'data-types',
      title: 'Quick Data Type Guide',
      caption: 'Spot the difference between str, int, float, and bool.',
    },
    validate: ({ selectedOptionId }) => {
      if (selectedOptionId === 'opt-float') {
        return {
          passed: true,
          feedback: 'Spot on! 4.75 is a float — it has a decimal point and no quotation marks.',
          terminalOutput: ['Selected: weight = 4.75  ->  type: float'],
        };
      }
      if (selectedOptionId === 'opt-str') {
        return {
          passed: false,
          feedback: 'Watch out for those quotation marks! "3.5" is actually a string (text), not a float.',
        };
      }
      if (selectedOptionId === 'opt-int') {
        return {
          passed: false,
          feedback: '12 is an integer (whole number) because it has no decimal point.',
        };
      }
      if (selectedOptionId === 'opt-bool') {
        return {
          passed: false,
          feedback: 'True is a boolean value, not a decimal number.',
        };
      }
      return {
        passed: false,
        feedback: 'Select one of the four potion labels above first.',
      };
    },
  },
  {
    id: 9,
    worldId: 2,
    orderInWorld: 4,
    title: 'Inventory Repair',
    kind: 'code-order',
    topicTag: 'Variable Order',
    learningObjective: 'Create variables before printing or using them.',
    story: 'Your forest backpack log is jumbled — it tries to print the inventory before creating the variables!',
    task: 'Order the lines so items and coins are created first, and then both are displayed without a NameError.',
    byteIntro: 'In Python, you must create a variable BEFORE you try to print it. Otherwise Python says NameError!',
    fragmentName: 'Fragment 09: Pack Matrix',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['variables', 'debugging'],
    sceneObject: 'backpack',
    sceneBeforeLabel: 'Inventory Log: NameError!',
    sceneAfterLabel: 'Inventory Log: Organised!',
    orderBlocks: [
      { id: 'v3', code: 'print(item, coins)' },
      { id: 'v2', code: 'coins = 25' },
      { id: 'v1', code: 'item = "Torch"' },
    ],
    hints: [
      'If print(item, coins) runs before item and coins exist, Python crashes with NameError.',
      'Put both variable assignments above the print() statement.',
      'Create item = "Torch" and coins = 25 first, then put print(item, coins) at the bottom.',
    ],
    workedSolution: 'item = "Torch"\ncoins = 25\nprint(item, coins)',
    whyItWorks: 'Both item and coins are stored in memory before print(item, coins) tries to read them.',
    validate: ({ orderedIds }) => {
      const actual = orderedIds ?? [];
      const linesMap: Record<string, string> = {
        v1: 'item = "Torch"',
        v2: 'coins = 25',
        v3: 'print(item, coins)',
      };
      const assembled = actual.map((id) => linesMap[id]).join('\n');
      const res = runPython(assembled);
      if (res.ok && res.output.length === 1 && res.output[0] === 'Torch 25') {
        return {
          passed: true,
          feedback: 'Well done! Creating variables before printing them prevents NameErrors.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: res.error?.friendlyHint ?? 'Make sure both variables are defined before print(item, coins).',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 10,
    worldId: 2,
    orderInWorld: 5,
    title: 'The Treasure Chest',
    kind: 'code-edit',
    topicTag: 'Create & Print Variable',
    learningObjective: 'Create an integer variable and print its value.',
    story: 'Deep inside Variable Forest sits a locked treasure chest. Store its coin count and display it to open the latch!',
    task: 'Create a variable called coins storing the whole number 50, then use print() to display coins.',
    byteIntro: 'Write two short lines: line 1 sets coins = 50, and line 2 prints coins (no quotes around the variable name!).',
    fragmentName: 'Fragment 10: Chest Cipher',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['variables', 'integers'],
    sceneObject: 'chest',
    sceneBeforeLabel: 'Treasure Chest: Sealed',
    sceneAfterLabel: 'Variable Forest Restored! Variable Shield Earned!',
    starterCode: '# Create the coins variable and print it\n',
    hints: [
      'Line 1 should assign the whole number 50 to a variable named coins.',
      'On line 2, call print(coins) — do not put quotes around coins, or it will print the word "coins" instead of 50!',
      'Similar example:\ngems = 25\nprint(gems)',
    ],
    workedSolution: 'coins = 50\nprint(coins)',
    whyItWorks: 'coins = 50 stores the integer 50 in memory, and print(coins) retrieves and displays 50.',
    visualTool: {
      kind: 'variables',
      title: 'Treasure Chest Memory',
      variables: [{ name: 'coins', value: '50', typeLabel: 'int (whole number)' }],
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check your variable assignment and print statement.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      const c = res.variables.coins;
      if (!c) {
        return {
          passed: false,
          feedback: 'Create a variable named coins (all lowercase).',
          terminalOutput: res.output,
        };
      }
      if (c.kind !== 'int' || c.value !== 50) {
        return {
          passed: false,
          feedback: 'Store the whole number 50 (no quotation marks) inside coins.',
          terminalOutput: res.output,
        };
      }
      if (res.output.some((o) => o.trim() === 'coins')) {
        return {
          passed: false,
          feedback: 'Oops! You printed the word "coins" because of quotation marks. Use print(coins) without quotes.',
          terminalOutput: res.output,
        };
      }
      if (res.output.some((o) => o.includes('50'))) {
        return {
          passed: true,
          feedback: 'The chest springs open! Variable Forest is restored and you earned the Variable Shield!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Remember to display your variable using print(coins).',
        terminalOutput: res.output,
      };
    },
  },

  // =========================================================================
  // WORLD 3 — OPERATOR MINES (Input, output, type conversion and arithmetic)
  // =========================================================================
  {
    id: 11,
    worldId: 3,
    orderInWorld: 1,
    title: 'The Name Scanner',
    kind: 'code-edit',
    topicTag: 'input()',
    learningObjective: 'Repair a broken input() statement to collect text from the user.',
    story: 'The mine entrance scanner must ask every visitor for their name before lowering the lift.',
    task: 'Fix the broken input() statement on line 1 so the scanner reads a name and greets the hero.',
    byteIntro: 'Look closely at line 1 — input() needs matching quotation marks and closing brackets just like print().',
    fragmentName: 'Fragment 11: Scanner Lens',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['input'],
    sceneObject: 'scanner',
    sceneBeforeLabel: 'Mine Scanner: Syntax Jam',
    sceneAfterLabel: 'Mine Scanner: Identity Confirmed!',
    starterCode: 'name = input("Enter your name: )\nprint("Welcome", name)',
    lockedLines: [2],
    sampleInputs: ['Sam'],
    inputLabels: ['Visitor Name'],
    hints: [
      'Check the prompt string inside input(...) on line 1.',
      'The text "Enter your name:  is missing its closing quotation mark before the ).',
      'Similar example: hero = input("Hero name: ")',
    ],
    workedSolution: 'name = input("Enter your name: ")\nprint("Welcome", name)',
    whyItWorks: 'Closing the quotation marks completes the prompt string so input() can ask the user and store their reply in name.',
    visualTool: {
      kind: 'ipo',
      title: 'Input -> Process -> Output',
      ipo: {
        input: 'input("Enter your name: ") -> "Sam"',
        process: 'Store "Sam" inside variable name',
        output: 'print("Welcome", name) -> Welcome Sam',
      },
    },
    validate: ({ code }) => {
      const res = runPython(code, { inputs: ['Sam'] });
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the quotes and brackets on line 1.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.inputsUsed < 1) {
        return {
          passed: false,
          feedback: 'Keep the input() call so the scanner asks the user for their name.',
          terminalOutput: res.output,
        };
      }
      if (res.output.length >= 1 && res.output[0] === 'Welcome Sam') {
        return {
          passed: true,
          feedback: 'The scanner beeps green and the mine lift descends!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure line 1 stores input(...) in name and line 2 prints Welcome followed by name.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 12,
    worldId: 3,
    orderInWorld: 2,
    title: 'The Age Detector',
    kind: 'code-edit',
    topicTag: 'int() Conversion',
    learningObjective: 'Convert user input into an integer using int() before doing arithmetic.',
    story: 'A safety gate in the mines checks your age next year, but it crashes whenever someone types a number!',
    task: 'Repair the code using int() so age is converted to a whole number and age + 1 works.',
    byteIntro: 'Remember: input() ALWAYS gives you text (a string). Try wrapping input("Age: ") inside int(...)!',
    fragmentName: 'Fragment 12: Integer Converter',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['int-convert', 'input'],
    sceneObject: 'age-gate',
    sceneBeforeLabel: 'Age Detector: TypeError!',
    sceneAfterLabel: 'Age Detector: Calculation Verified!',
    starterCode: 'age = input("Age: ")\nprint(age + 1)',
    sampleInputs: ['17'],
    inputLabels: ['Age'],
    hints: [
      'Why does age + 1 fail? Because input() returns "17" as text instead of the number 17.',
      'Wrap input("Age: ") inside int(...), making sure you have two closing brackets at the end.',
      'Similar example: score = int(input("Score: "))',
    ],
    workedSolution: 'age = int(input("Age: "))\nprint(age + 1)',
    whyItWorks: 'int() converts the text from input() into a whole number, allowing Python to add 1 safely.',
    visualTool: {
      kind: 'ipo',
      title: 'Converting Input to int',
      ipo: {
        input: 'input("Age: ") gives "17" (str)',
        process: 'int("17") -> 17 (int), then 17 + 1 -> 18',
        output: 'print(age + 1) -> 18',
      },
    },
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['17'] });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Remember to convert input() with int().',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      if (r1.inputsUsed < 1) {
        return {
          passed: false,
          feedback: 'Keep input("Age: ") so the detector reads the age from the user.',
          terminalOutput: r1.output,
        };
      }
      const r2 = runPython(code, { inputs: ['24'] });
      if (r1.output[0] === '18' && r2.ok && r2.output[0] === '25') {
        return {
          passed: true,
          feedback: 'Great work! int() converted the input text into an integer.',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'When the user types 17, the program should output 18 (and 25 when they type 24).',
        terminalOutput: r1.output,
      };
    },
  },
  {
    id: 13,
    worldId: 3,
    orderInWorld: 3,
    title: 'The Potion Calculator',
    kind: 'code-edit',
    topicTag: 'float() Conversion',
    learningObjective: 'Use float() to convert decimal user input for calculations.',
    story: 'Mine healers buy glowing potions priced in decimals like 2.50 gold, but int() crashes on decimal points!',
    task: 'Replace int with float so the program accepts decimal prices (like 2.5) and prints the cost of 2 potions.',
    byteIntro: 'int() only accepts whole numbers. For decimal values like 2.5, use float() instead!',
    fragmentName: 'Fragment 13: Decimal Scale',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['float-convert', 'floats'],
    sceneObject: 'scales',
    sceneBeforeLabel: 'Potion Scale: ValueError on Decimals',
    sceneAfterLabel: 'Potion Scale: Decimal Price Calculated!',
    starterCode: 'price = int(input("Potion price: "))\nprint(price * 2)',
    sampleInputs: ['2.5'],
    inputLabels: ['Potion Price'],
    hints: [
      'Look at line 1: int() cannot read a decimal point like 2.5.',
      'Change int(...) to float(...) on line 1.',
      'Similar example: weight = float(input("Weight: "))',
    ],
    workedSolution: 'price = float(input("Potion price: "))\nprint(price * 2)',
    whyItWorks: 'float() converts decimal text like "2.5" into a floating-point number so multiplying by 2 produces 5.0.',
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['2.5'] });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Try using float() instead of int() on line 1.',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      if (!/\bfloat\s*\(/.test(code)) {
        return {
          passed: false,
          feedback: 'Use float() to convert the user input into a decimal number.',
          terminalOutput: r1.output,
        };
      }
      const r2 = runPython(code, { inputs: ['3.25'] });
      if (
        r1.output.length === 1 &&
        parseFloat(r1.output[0]) === 5 &&
        r2.ok &&
        parseFloat(r2.output[0]) === 6.5
      ) {
        return {
          passed: true,
          feedback: 'Spot on! float() handles decimal prices cleanly.',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'Check that price is converted with float() and multiplied by 2.',
        terminalOutput: r1.output,
      };
    },
  },
  {
    id: 14,
    worldId: 3,
    orderInWorld: 4,
    title: 'The Gold Machine',
    kind: 'code-edit',
    topicTag: 'Arithmetic Operators',
    learningObjective: 'Choose the multiplication operator (*) to calculate a total cost.',
    story: 'The mine ore machine needs to calculate the total value of 3 gold bars priced at 5 coins each.',
    task: 'Replace ___ with the correct Python arithmetic operator so total calculates 5 multiplied by 3 (15).',
    byteIntro: 'In Python, we do NOT use the letter x to multiply. Which symbol multiplies two numbers?',
    fragmentName: 'Fragment 14: Arithmetic Cog',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['arithmetic'],
    sceneObject: 'gold-machine',
    sceneBeforeLabel: 'Gold Machine: Missing Operator',
    sceneAfterLabel: 'Gold Machine: Total = 15 Gold!',
    starterCode: 'price = 5\nquantity = 3\n\ntotal = price ___ quantity\n\nprint(total)',
    lockedLines: [1, 2, 6],
    operatorHelpers: ['+', '-', '*', '/'],
    hints: [
      'You need to multiply price by quantity.',
      'In Python, the asterisk symbol * is used for multiplication.',
      'Similar example: cost = rate * hours',
    ],
    workedSolution: 'price = 5\nquantity = 3\n\ntotal = price * quantity\n\nprint(total)',
    whyItWorks: 'The * operator multiplies price (5) by quantity (3), storing 15 in total.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Replace ___ with the multiplication operator *.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (res.variables.total?.kind === 'int' && res.variables.total.value === 15 && res.output[0] === '15') {
        if (!/\*/.test(code)) {
          return {
            passed: false,
            feedback: 'Use the multiplication operator (*) between price and quantity.',
            terminalOutput: res.output,
          };
        }
        return {
          passed: true,
          feedback: 'Clank-clink! The Gold Machine multiplies 5 * 3 and outputs 15.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: `Your code output "${res.output.join(' ')}". Use * to multiply price and quantity to get 15.`,
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 15,
    worldId: 3,
    orderInWorld: 5,
    title: 'The Mining Calculator',
    kind: 'code-edit',
    topicTag: 'Input + Arithmetic',
    learningObjective: 'Combine int(input()) and addition in a short working program.',
    story: 'Two mine carts arrive full of ore. Complete the calculator so miners can add any two whole-number loads together!',
    task: 'Complete lines 2 and 3 so the program asks for a second whole number (num2), adds num1 + num2 into total, and prints total.',
    byteIntro: 'Look at line 1 as a template for line 2! Then add num1 and num2 together on line 3.',
    fragmentName: 'Fragment 15: Ore Adder',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['input', 'int-convert', 'arithmetic'],
    sceneObject: 'mine-carts',
    sceneBeforeLabel: 'Mine Carts: Unweighed',
    sceneAfterLabel: 'Operator Mines Restored! Operator Pickaxe Earned!',
    starterCode:
      'num1 = int(input("First load: "))\nnum2 = ______(input("Second load: "))\ntotal = num1 ___ num2\nprint(total)',
    lockedLines: [1, 4],
    sampleInputs: ['12', '8'],
    inputLabels: ['First Load', 'Second Load'],
    hints: [
      'Line 2 needs the same conversion function used on line 1 to turn input into a whole number.',
      'Use int on line 2, and use the + operator on line 3 to add num1 and num2.',
      'Similar example:\nb = int(input("Second: "))\nsum_total = a + b',
    ],
    workedSolution:
      'num1 = int(input("First load: "))\nnum2 = int(input("Second load: "))\ntotal = num1 + num2\nprint(total)',
    whyItWorks: 'Both inputs are converted to integers using int(), then added with + so Python calculates their numerical sum.',
    visualTool: {
      kind: 'ipo',
      title: 'Mining Calculator Flow',
      ipo: {
        input: 'num1 = 12, num2 = 8',
        process: 'total = num1 + num2 -> 20',
        output: 'print(total) -> 20',
      },
    },
    validate: ({ code }) => {
      const r1 = runPython(code, { inputs: ['12', '8'] });
      if (!r1.ok) {
        return {
          passed: false,
          feedback: r1.error?.friendlyHint ?? 'Check lines 2 and 3 carefully.',
          terminalOutput: r1.output,
          errorLine: r1.error?.line,
          diagnosticTag: r1.error?.tag,
        };
      }
      const r2 = runPython(code, { inputs: ['7', '15'] });
      if (r1.inputsUsed >= 2 && r1.output[0] === '20' && r2.ok && r2.output[0] === '22') {
        return {
          passed: true,
          feedback: 'The mine carts roll smoothly! Operator Mines is restored and you earned the Operator Pickaxe!',
          terminalOutput: r1.output,
        };
      }
      return {
        passed: false,
        feedback: 'Test failed: with inputs 12 and 8, total should print 20 (and 22 for inputs 7 and 15).',
        terminalOutput: r1.output,
      };
    },
  },

  // =========================================================================
  // WORLD 4 — DECISION CASTLE (if, elif, else and comparisons)
  // =========================================================================
  {
    id: 16,
    worldId: 4,
    orderInWorld: 1,
    title: 'The Locked Gate',
    kind: 'code-edit',
    topicTag: 'if Statement Colon',
    learningObjective: 'End every if statement with a colon (:).',
    story: 'You reach Decision Castle with 12 gold coins, enough to pay the toll — yet the iron gate refuses to budge!',
    task: 'Fix the missing colon on the if statement so the gate opens when gold >= 10.',
    byteIntro: 'Check the very end of the if line. Every Python if statement needs a special punctuation mark!',
    fragmentName: 'Fragment 16: Colon Sigil',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['conditionals', 'comparisons'],
    sceneObject: 'castle-gate',
    sceneBeforeLabel: 'Castle Gate: Jammed Shut',
    sceneAfterLabel: 'Castle Gate: Portcullis Rising!',
    starterCode: 'gold = 12\nif gold >= 10\n    print("Gate open")',
    lockedLines: [1, 3],
    hints: [
      'Look at the end of line 2 (if gold >= 10).',
      'In Python, every if statement MUST end with a colon :.',
      'Similar example:\nif score >= 50:\n    print("Pass")',
    ],
    workedSolution: 'gold = 12\nif gold >= 10:\n    print("Gate open")',
    whyItWorks: 'The colon : tells Python that an indented block of code belongs to the if condition.',
    visualTool: {
      kind: 'conditional',
      title: 'How an if Decision Works',
      conditional: {
        condition: 'gold >= 10',
        trueBranch: 'print("Gate open")',
        falseBranch: '(skip indented block)',
        sampleValues: [
          { label: 'gold = 12', isTrue: true },
          { label: 'gold = 5', isTrue: false },
        ],
      },
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the end of your if statement.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/\bif\s+gold\s*>=\s*10\s*:/.test(code)) {
        return {
          passed: false,
          feedback: 'Keep the condition if gold >= 10: with a colon at the end.',
          terminalOutput: res.output,
        };
      }
      if (res.output[0] === 'Gate open') {
        return {
          passed: true,
          feedback: 'The heavy iron portcullis rises! Welcome inside Decision Castle.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure the program prints Gate open.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 17,
    worldId: 4,
    orderInWorld: 2,
    title: 'The Password Door',
    kind: 'code-edit',
    topicTag: '== vs =',
    learningObjective: 'Use == to compare values instead of =.',
    story: 'Inside the courtyard, the Vault Door checks a secret password — but The Bug swapped the comparison symbol!',
    task: 'Fix the comparison operator on line 3 so the door checks whether password equals "dragon".',
    byteIntro: 'Remember: a single = SETS a variable, while double == CHECKS if two things are equal!',
    fragmentName: 'Fragment 17: Twin Equals',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['assign-vs-compare', 'comparisons'],
    sceneObject: 'vault-door',
    sceneBeforeLabel: 'Password Door: Comparison Error',
    sceneAfterLabel: 'Password Door: Access Granted!',
    starterCode: 'password = "dragon"\n\nif password = "dragon":\n    print("Access granted")',
    lockedLines: [1, 4],
    hints: [
      'Look at line 3 inside the if condition.',
      'Line 1 uses = to store "dragon". Line 3 needs == (two equals signs) to compare.',
      'Similar example:\nif code == "open":\n    print("Unlocked")',
    ],
    workedSolution: 'password = "dragon"\n\nif password == "dragon":\n    print("Access granted")',
    whyItWorks: '== checks whether password has the same value as "dragon" (returning True), whereas = is only for variable assignment.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the equals sign in your if condition.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/==/.test(code)) {
        return {
          passed: false,
          feedback: 'Use the == comparison operator in the if statement.',
          terminalOutput: res.output,
        };
      }
      if (res.output[0] === 'Access granted') {
        return {
          passed: true,
          feedback: 'Click! The Vault Door swings open with Access granted.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Ensure the program prints Access granted when password == "dragon".',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 18,
    worldId: 4,
    orderInWorld: 3,
    title: 'The Broken Guard',
    kind: 'code-edit',
    topicTag: 'Indentation',
    learningObjective: 'Fix indentation inside an if/else statement.',
    story: 'A mechanical castle guard is frozen mid-sentence because its if/else instructions are not indented!',
    task: 'Indent the two print() lines (using 4 spaces) so they sit properly inside the if and else blocks.',
    byteIntro: 'Python uses spaces at the start of a line (indentation) to know which code belongs inside if and else.',
    fragmentName: 'Fragment 18: Indent Pillar',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['indentation', 'conditionals'],
    sceneObject: 'guard',
    sceneBeforeLabel: 'Castle Guard: IndentationError',
    sceneAfterLabel: 'Castle Guard: On Duty!',
    starterCode: 'has_pass = True\nif has_pass:\nprint("You may enter")\nelse:\nprint("Halt!")',
    lockedLines: [1, 2, 4],
    hints: [
      'Lines 3 and 5 sit right underneath lines ending with a colon (:).',
      'Add 4 spaces at the start of line 3 and line 5 (you can press Tab or Spacebar).',
      'Similar example:\nif ready:\n    print("Go")\nelse:\n    print("Wait")',
    ],
    workedSolution: 'has_pass = True\nif has_pass:\n    print("You may enter")\nelse:\n    print("Halt!")',
    whyItWorks: 'Indenting each print() by 4 spaces tells Python which line runs when has_pass is True and which runs when it is False.',
    visualTool: {
      kind: 'conditional',
      title: 'if / else Branches',
      conditional: {
        condition: 'has_pass == True',
        trueBranch: 'print("You may enter")',
        falseBranch: 'print("Halt!")',
        sampleValues: [
          { label: 'has_pass = True', isTrue: true },
          { label: 'has_pass = False', isTrue: false },
        ],
      },
    },
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check the indentation of both print() lines.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      // Also test when has_pass is flipped to False to confirm else branch works
      const flipped = code.replace(/has_pass\s*=\s*True/, 'has_pass = False');
      const resFalse = runPython(flipped);
      if (res.output[0] === 'You may enter' && resFalse.ok && resFalse.output[0] === 'Halt!') {
        return {
          passed: true,
          feedback: 'The guard salutes and steps aside! Your indentation is spotless.',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure both print() lines are indented properly under if and else.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 19,
    worldId: 4,
    orderInWorld: 4,
    title: 'The Three Doors',
    kind: 'code-edit',
    topicTag: 'elif Keyword',
    learningObjective: 'Use elif to check a second condition in a multi-branch decision.',
    story: 'Three magical doors stand in the throne corridor. Door 2 leads straight to the Logic Key, but the middle check is blank!',
    task: 'Replace ____ on line 4 with the Python keyword for "else if" so Door 2 opens the Silver Hall.',
    byteIntro: 'In Python, we shorten "else if" into one 4-letter keyword. Remember it stays lowercase!',
    fragmentName: 'Fragment 19: Branch Prism',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['conditionals'],
    sceneObject: 'three-doors',
    sceneBeforeLabel: 'Three Doors: Middle Branch Broken',
    sceneAfterLabel: 'Three Doors: Silver Hall Unlocked!',
    starterCode:
      'door = 2\nif door == 1:\n    print("Bronze Room")\n____ door == 2:\n    print("Silver Hall")\nelse:\n    print("Locked")',
    lockedLines: [1, 2, 3, 5, 6, 7],
    hints: [
      'Line 4 needs a Python keyword that tests a second condition after if.',
      'In Python, "else if" is written as one word: elif.',
      'Similar example:\nelif choice == 2:\n    print("Path B")',
    ],
    workedSolution:
      'door = 2\nif door == 1:\n    print("Bronze Room")\nelif door == 2:\n    print("Silver Hall")\nelse:\n    print("Locked")',
    whyItWorks: 'Since door == 1 is False, Python checks elif door == 2:, finds it True, and prints "Silver Hall".',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check line 4 — use the elif keyword.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      if (!/\belif\s+door\s*==\s*2\s*:/.test(code)) {
        return {
          passed: false,
          feedback: 'Use elif door == 2: on line 4.',
          terminalOutput: res.output,
        };
      }
      if (res.output[0] === 'Silver Hall') {
        return {
          passed: true,
          feedback: 'The middle door glides open to reveal the Silver Hall!',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Make sure the code prints Silver Hall when door is 2.',
        terminalOutput: res.output,
      };
    },
  },
  {
    id: 20,
    worldId: 4,
    orderInWorld: 5,
    title: 'The Royal Checkpoint',
    kind: 'code-edit',
    topicTag: 'and / or Logic',
    learningObjective: 'Combine two conditions using the logical operator and.',
    story: 'To claim the Logic Key, you must pass the Royal Checkpoint: you need BOTH a key AND at least 10 gold!',
    task: 'Replace ___ with the logical operator that requires BOTH conditions to be True.',
    byteIntro: 'Should BOTH conditions be True, or just one? Use and when both must be True, or use or when either one is enough.',
    fragmentName: 'Fragment 20: Royal Crest',
    xpReward: 100,
    noHintBonusXp: 25,
    unlocksJournal: ['booleans', 'conditionals', 'comparisons'],
    sceneObject: 'royal-gate',
    sceneBeforeLabel: 'Royal Checkpoint: Awaiting Both Checks',
    sceneAfterLabel: 'Decision Castle Restored! Logic Key Earned!',
    starterCode:
      'has_key = True\ngold = 15\nif has_key ___ gold >= 10:\n    print("Royal pass granted")\nelse:\n    print("Access denied")',
    lockedLines: [1, 2, 4, 5, 6],
    operatorHelpers: ['and', 'or'],
    hints: [
      'The royal guard requires BOTH has_key to be True AND gold to be at least 10.',
      'In Python, write and in lowercase between the two conditions.',
      'Similar example:\nif has_ticket and age >= 12:',
    ],
    workedSolution:
      'has_key = True\ngold = 15\nif has_key and gold >= 10:\n    print("Royal pass granted")\nelse:\n    print("Access denied")',
    whyItWorks: 'Using and means both has_key and gold >= 10 must be True. If either is False, the checkpoint denies access.',
    validate: ({ code }) => {
      const res = runPython(code);
      if (!res.ok) {
        return {
          passed: false,
          feedback: res.error?.friendlyHint ?? 'Check line 3 — use a logical operator between the two conditions.',
          terminalOutput: res.output,
          errorLine: res.error?.line,
          diagnosticTag: res.error?.tag,
        };
      }
      // Verify it denies when gold is low (so 'or' is caught cleanly!)
      const lowGoldCode = code.replace(/gold\s*=\s*15/, 'gold = 2');
      const lowGoldRes = runPython(lowGoldCode);
      if (res.output[0] === 'Royal pass granted' && lowGoldRes.ok && lowGoldRes.output[0] === 'Access denied') {
        return {
          passed: true,
          feedback: 'The Royal Checkpoint opens! Decision Castle is restored and you earned the Logic Key!',
          terminalOutput: res.output,
        };
      }
      if (lowGoldRes.ok && lowGoldRes.output[0] === 'Royal pass granted') {
        return {
          passed: false,
          feedback: 'Careful! Using "or" lets someone in even with only 2 gold. The checkpoint requires BOTH conditions — use "and".',
          terminalOutput: res.output,
        };
      }
      return {
        passed: false,
        feedback: 'Use and between has_key and gold >= 10 on line 3.',
        terminalOutput: res.output,
      };
    },
  },
];
