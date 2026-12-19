import { afterEach, describe, expect, it, vi } from 'vitest';

function makeRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('errorHandler production redaction', () => {
  afterEach(() => {
    vi.resetModules();
    vi.doUnmock('../src/config/env.js');
    vi.restoreAllMocks();
  });

  it('logs only error name with correlation ref and hides raw message in production', async () => {
    vi.doMock('../src/config/env.js', () => ({
      default: Object.freeze({ nodeEnv: 'production' }),
    }));
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { errorHandler } = await import('../src/middleware/errorHandler.js');

    const res = makeRes();
    const err = new Error('secret database payload');
    err.name = 'DatabaseError';

    errorHandler(err, { method: 'POST', path: '/api/entries' }, res, () => {});

    expect(res.statusCode).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/^Internal server error \(ref: [0-9a-f]{8}\)$/);
    expect(res.body.message).not.toContain('secret database payload');

    expect(consoleSpy).toHaveBeenCalledTimes(1);
    const logged = consoleSpy.mock.calls[0].join(' ');
    expect(logged).toContain('DatabaseError');
    expect(logged).toContain('/api/entries');
    expect(logged).not.toContain('secret database payload');
  });
});
