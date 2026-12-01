import { describe, expect, it } from 'vitest';
import { ALL_MISSIONS, getMissionById } from '../data/missions';
import { WORLDS } from '../data/worlds';
import { JOURNAL_ENTRIES } from '../data/journal';
import { ACHIEVEMENTS } from '../data/progression';
import { runPython } from '../engine/pythonRunner';

describe('Python Adventure: The Lost Code — Structure & Content', () => {
  it('defines 8 worlds and 40 unique missions (5 per world)', () => {
    expect(WORLDS).toHaveLength(8);
    expect(ALL_MISSIONS).toHaveLength(40);
    for (let w = 1; w <= 8; w++) {
      const worldMissions = ALL_MISSIONS.filter((m) => m.worldId === w);
      expect(worldMissions).toHaveLength(5);
    }
    const ids = new Set(ALL_MISSIONS.map((m) => m.id));
    expect(ids.size).toBe(40);
  });

  it('has at least 70% of missions requiring direct code interaction', () => {
    const directCode = ALL_MISSIONS.filter(
      (m) => m.kind === 'code-edit' || m.kind === 'robot-code' || m.kind === 'code-order'
    );
    expect(directCode.length / ALL_MISSIONS.length).toBeGreaterThanOrEqual(0.7);
  });

  it('provides 3 progressive hints and a non-empty worked solution for all 40 missions', () => {
    for (const m of ALL_MISSIONS) {
      expect(m.hints).toHaveLength(3);
      expect(m.hints.every((h) => h.trim().length > 5)).toBe(true);
      expect(m.workedSolution.trim().length).toBeGreaterThan(0);
      expect(m.whyItWorks.trim().length).toBeGreaterThan(10);
    }
  });

  it('includes all 20 required Code Journal notes and 9 achievements', () => {
    expect(JOURNAL_ENTRIES).toHaveLength(20);
    expect(ACHIEVEMENTS).toHaveLength(9);
    for (const entry of JOURNAL_ENTRIES) {
      expect(entry.definition.length).toBeGreaterThan(10);
      expect(entry.example.length).toBeGreaterThan(3);
      expect(entry.commonMistake.length).toBeGreaterThan(10);
      expect(entry.tip.length).toBeGreaterThan(10);
    }
  });
});

describe('Python Runner & Beginner Diagnostics', () => {
  it('detects missing quotes, brackets, colons, indentation, and = vs ==', () => {
    expect(runPython('print("Hello)').error?.tag).toBe('missing-quote');
    expect(runPython('print "Welcome"').error?.tag).toBe('missing-bracket');
    expect(runPython('if 5 > 2\n    print("Yes")').error?.tag).toBe('missing-colon');
    expect(runPython('if 5 > 2:\nprint("Yes")').error?.tag).toBe('indentation');
    expect(runPython('x = 5\nif x = 5:\n    print("Yes")').error?.tag).toBe('assign-in-condition');
  });

  it('catches TypeError when adding string and integer', () => {
    const res = runPython('gold = "10"\nprint(gold + 5)');
    expect(res.ok).toBe(false);
    expect(res.error?.tag).toBe('type-error');
  });

  it('safely halts infinite while loops', () => {
    const res = runPython('count = 1\nwhile count <= 5:\n    print(count)', { maxIterations: 20 });
    expect(res.ok).toBe(false);
    expect(res.error?.tag).toBe('infinite-loop');
  });
});

describe('All 40 Missions — Expected Solutions, Equivalents & Common Mistakes', () => {
  const orderSolutions: Record<number, string[]> = {
    3: ['b1', 'b2', 'b3'],
    9: ['v1', 'v2', 'v3'],
    38: ['c1', 'c2', 'c3', 'c4'],
  };

  const predictSolutions: Record<number, string> = {
    4: 'Code Ready\nLevel 1',
    22: '1\n2\n3\n4\n5',
    24: '20\n50\n80',
    26: '1\n2\n3',
  };

  for (const mission of ALL_MISSIONS) {
    it(`M${mission.id} (${mission.title}) accepts its worked solution and rejects unedited starter`, () => {
      if (mission.kind === 'code-edit' || mission.kind === 'robot-code') {
        const pass = mission.validate({
          code: mission.workedSolution,
          followUpId: mission.id === 30 ? 'fu-correct' : undefined,
        });
        expect(pass.passed, `Expected M${mission.id} worked solution to pass: ${pass.feedback}`).toBe(true);

        const starterFail = mission.validate({
          code: mission.starterCode ?? '',
        });
        expect(starterFail.passed, `Expected M${mission.id} starter code to fail`).toBe(false);
      } else if (mission.kind === 'code-order') {
        const pass = mission.validate({
          code: '',
          orderedIds: orderSolutions[mission.id],
        });
        expect(pass.passed).toBe(true);

        const initialOrder = mission.orderBlocks!.map((b) => b.id);
        const fail = mission.validate({ code: '', orderedIds: initialOrder });
        expect(fail.passed).toBe(false);
      } else if (mission.kind === 'predict-output') {
        const pass = mission.validate({
          code: '',
          predictedOutput: predictSolutions[mission.id],
        });
        expect(pass.passed).toBe(true);

        const fail = mission.validate({ code: '', predictedOutput: 'wrong' });
        expect(fail.passed).toBe(false);
      } else if (mission.kind === 'identify-value') {
        const pass = mission.validate({ code: '', selectedOptionId: 'opt-float' });
        expect(pass.passed).toBe(true);

        const fail = mission.validate({ code: '', selectedOptionId: 'opt-str' });
        expect(fail.passed).toBe(false);
      }
    });
  }

  it('supports equivalent valid Python solutions (single quotes, += 1, different valid names)', () => {
    // M1 with single quotes
    expect(getMissionById(1)!.validate({ code: "print('Hello Adventurer')" }).passed).toBe(true);
    // M6 with any valid string name
    expect(getMissionById(6)!.validate({ code: "hero = 'Zara'\nprint(hero)" }).passed).toBe(true);
    // M28 with count += 1
    expect(
      getMissionById(28)!.validate({
        code: 'count = 1\n\nwhile count <= 5:\n    print(count)\n    count += 1',
      }).passed
    ).toBe(true);
    // M38 accepting num2 before num1
    expect(
      getMissionById(38)!.validate({ code: '', orderedIds: ['c2', 'c1', 'c3', 'c4'] }).passed
    ).toBe(true);
  });

  it('rejects common shortcuts or subtle student mistakes', () => {
    // M7 deleting arithmetic to just print(15)
    expect(getMissionById(7)!.validate({ code: 'gold = 10\nprint(15)' }).passed).toBe(false);
    // M20 using 'or' instead of 'and'
    expect(
      getMissionById(20)!.validate({
        code: 'has_key = True\ngold = 15\nif has_key or gold >= 10:\n    print("Royal pass granted")\nelse:\n    print("Access denied")',
      }).passed
    ).toBe(false);
    // M22 including 6 in range(1, 6)
    expect(
      getMissionById(22)!.validate({ code: '', predictedOutput: '1\n2\n3\n4\n5\n6' }).passed
    ).toBe(false);
    // M30 code right but follow-up missing
    expect(
      getMissionById(30)!.validate({
        code: 'again = "yes"\n\nwhile again == "yes":\n    print("Working")\n    again = input("Again? yes/no: ")',
      }).passed
    ).toBe(false);
    // M37 forgetting int() causing "15" * 2 == "1515"
    expect(
      getMissionById(37)!.validate({
        code: 'power = input("Power level: ")\nboost = power * 2\nprint("Boost:", boost)',
      }).passed
    ).toBe(false);
  });
});
