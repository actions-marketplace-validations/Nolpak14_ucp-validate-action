import { validateDomain, ApiError } from '../src/api';

const mockResult = {
  ok: true,
  domain: 'example.com',
  profile_url: 'https://example.com/.well-known/ucp',
  ucp_version: '2025-01-15',
  ai_readiness: { score: 85, grade: 'B', level: 'optimized', label: 'AI Optimized' },
  score_breakdown: {
    ucp: { score: 25, maxScore: 30, status: 'pass' },
    schema: { score: 35, maxScore: 40, status: 'pass' },
    performance: { score: 25, maxScore: 30, status: 'pass' },
    total: 85,
    maxTotal: 100,
  },
  sdk_validation: { validated: true, sdk_version: '0.1.0', compliant: true },
  ucp: { found: true, score: 90, issues: [] },
  issues: [],
};

describe('validateDomain', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('calls the correct URL with domain', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResult),
    });

    await validateDomain('example.com', 'https://api.ucptools.dev');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.ucptools.dev/validate',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ domain: 'example.com' }),
      })
    );
  });

  it('strips trailing slash from API URL', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResult),
    });

    await validateDomain('example.com', 'https://api.ucptools.dev/');

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.ucptools.dev/validate',
      expect.anything()
    );
  });

  it('includes Authorization header when API key provided', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResult),
    });

    await validateDomain('example.com', 'https://api.ucptools.dev', 'my-key');

    expect(global.fetch).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer my-key',
        }),
      })
    );
  });

  it('returns ValidationResult on success', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResult),
    });

    const result = await validateDomain('example.com', 'https://api.ucptools.dev');
    expect(result.ai_readiness.score).toBe(85);
    expect(result.ai_readiness.grade).toBe('B');
  });

  it('throws ApiError on HTTP error with message', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      json: () => Promise.resolve({ message: 'Invalid domain format' }),
    });

    await expect(
      validateDomain('bad!domain', 'https://api.ucptools.dev')
    ).rejects.toThrow(ApiError);
  });

  it('throws ApiError on network failure', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(
      validateDomain('example.com', 'https://api.ucptools.dev')
    ).rejects.toThrow(ApiError);
  });
});
