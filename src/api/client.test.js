import { beforeEach, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  post: vi.fn(),
  get: vi.fn(),
  interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
}));
vi.mock('axios', () => ({ default: { create: () => api } }));
vi.mock('./config', () => ({ API_TIMEOUT: 8000, API_URL: '/api', MOCK_AUTH: false, MOCK_TASKS: false, USE_MOCK: false }));
vi.mock('../logger', () => ({ log: vi.fn() }));

import { login } from './client';

beforeEach(() => vi.clearAllMocks());

it('sends credentials and returns the access token', async () => {
  api.post.mockResolvedValue({ data: { access_token: 'token' } });
  await expect(login('user@example.com', 'password123')).resolves.toEqual({ access_token: 'token' });
  expect(api.post).toHaveBeenCalledWith('/auth/login', { email: 'user@example.com', password: 'password123' });
});

it('normalizes a network failure', async () => {
  api.post.mockRejectedValue(new Error('offline'));
  await expect(login('user@example.com', 'password123')).rejects.toMatchObject({ kind: 'network' });
});
