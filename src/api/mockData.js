// Заглушки данных: позволяют работать без backend (VITE_USE_MOCK=true)
export const TOPICS = ['Arrays', 'Strings', 'Stack', 'Trees', 'DP'];

export const TASKS = [
  { id: 1, title: 'Two Sum', difficulty: 'Easy', topic: 'Arrays', acceptance: '49%' },
  { id: 2, title: 'Valid Parentheses', difficulty: 'Easy', topic: 'Stack', acceptance: '41%' },
  { id: 3, title: 'Merge Sorted Arrays', difficulty: 'Easy', topic: 'Arrays', acceptance: '52%' },
  { id: 4, title: 'Climbing Stairs', difficulty: 'Easy', topic: 'DP', acceptance: '53%' },
  { id: 5, title: 'Longest Substring Without Repeating', difficulty: 'Medium', topic: 'Strings', acceptance: '34%' },
  { id: 6, title: 'Binary Tree Level Order', difficulty: 'Medium', topic: 'Trees', acceptance: '63%' },
  { id: 7, title: 'Coin Change', difficulty: 'Medium', topic: 'DP', acceptance: '44%' },
  { id: 8, title: '3Sum', difficulty: 'Medium', topic: 'Arrays', acceptance: '33%' },
  { id: 9, title: 'Word Break', difficulty: 'Medium', topic: 'DP', acceptance: '46%' },
  { id: 10, title: 'Serialize Binary Tree', difficulty: 'Hard', topic: 'Trees', acceptance: '56%' },
  { id: 11, title: 'Edit Distance', difficulty: 'Hard', topic: 'DP', acceptance: '57%' },
  { id: 12, title: 'Median of Two Sorted Arrays', difficulty: 'Hard', topic: 'Arrays', acceptance: '38%' },
];

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ?fail=1 в адресе страницы имитирует недоступный сервер (для проверки экранов ошибок)
export function shouldFail() {
  return new URLSearchParams(window.location.search).get('fail') === '1';
}

export function makeError(kind, message) {
  const err = new Error(message);
  err.kind = kind;
  return err;
}

export async function mockLogin(email, password) {
  await delay(600);
  if (shouldFail()) throw makeError('network', 'Server is unavailable');
  if (email === 'demo@clowncode.dev' && password === 'password123') {
    return { access_token: 'mock-token', token_type: 'bearer' };
  }
  throw makeError('auth', 'Incorrect email or password');
}

export async function mockGetTasks() {
  await delay(500);
  if (shouldFail()) throw makeError('network', 'Failed to load tasks');
  return TASKS;
}
