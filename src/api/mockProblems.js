import { TASKS, makeError, shouldFail } from './mockData';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export const LANGUAGES = [
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'java', label: 'Java' },
  { id: 'cpp', label: 'C++' },
];

// Шаблон решения одинаковый для всех задач: функция solution и маркер TODO,
// пока маркер на месте, решение считается неверным (и в заглушке, и на backend)
export const STARTER_CODE = {
  python: `def solution(*args):
    # TODO: write your solution here
    pass
`,
  javascript: `function solution(...args) {
  // TODO: write your solution here
}
`,
  java: `class Solution {
    public Object solution(Object... args) {
        // TODO: write your solution here
        return null;
    }
}
`,
  cpp: `class Solution {
public:
    int solution() {
        // TODO: write your solution here
        return 0;
    }
};
`,
};

const DESCRIPTION = {
  intro:
    'Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume that each input has exactly one solution, and you may not use the same element twice.',
  examples: [
    { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]' },
    { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]' },
  ],
  constraints: [
    '2 ≤ nums.length ≤ 10⁴',
    '-10⁹ ≤ nums[i] ≤ 10⁹',
    'Only one valid answer exists.',
  ],
};

export async function mockGetProblem(id) {
  await delay(400);
  if (shouldFail()) throw makeError('network', 'Failed to load the problem');
  const task = TASKS.find((t) => t.id === Number(id));
  if (!task) throw makeError('notfound', 'Problem not found');
  return { ...task, ...DESCRIPTION };
}

const TESTS = [
  { name: 'Test 1: nums=[2,7,11,15], target=9', expected: '[0, 1]' },
  { name: 'Test 2: nums=[3,2,4], target=6', expected: '[1, 2]' },
  { name: 'Test 3: nums=[3,3], target=6', expected: '[0, 1]' },
  { name: 'Test 4: nums=[-1,-2,-3,-4,-5], target=-8', expected: '[2, 4]' },
  { name: 'Test 5: nums=[0,4,3,0], target=0', expected: '[0, 3]' },
];

// Простейший «судья»: пока в коде остался TODO из шаблона, решение считается неверным
export async function mockSubmit({ code }) {
  await delay(1200);
  if (shouldFail()) throw makeError('network', 'Server error. Solution was not submitted');
  const solved = !code.includes('TODO');
  const tests = TESTS.map((t, i) => {
    const passed = solved || i < 2;
    return { name: t.name, passed, expected: t.expected, actual: passed ? t.expected : 'None' };
  });
  const passed = tests.filter((t) => t.passed).length;
  return {
    status: solved ? 'accepted' : 'wrong',
    passed,
    total: tests.length,
    runtimeMs: solved ? 56 : 12,
    tests,
  };
}
