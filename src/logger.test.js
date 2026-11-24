import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./api/config', () => ({ API_URL: '/api', MOCK_AUTH: false, MOCK_TASKS: false }));

describe('client logger', () => {
  beforeEach(() => vi.resetModules());

  it('sends a bounded structured batch without query parameters', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    const { log } = await import('./logger');
    log('error', 'failure');
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/client-logs');
    expect(JSON.parse(options.body).entries[0]).toMatchObject({ level: 'error', message: 'failure', page: '/' });
  });

  it('retains a failed batch for a later retry', async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    const { log, flushLogs } = await import('./logger');
    log('warning', 'offline');
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await vi.waitFor(async () => { await flushLogs(); expect(fetchMock).toHaveBeenCalledTimes(2); });
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).entries[0].message).toBe('offline');
  });
});
