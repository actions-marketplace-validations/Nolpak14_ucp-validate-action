import type { ValidationResult } from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function validateDomain(
  domain: string,
  apiUrl: string,
  apiKey?: string
): Promise<ValidationResult> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'User-Agent': 'ucptools/validate-action/1.0.0',
  };

  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  }

  const url = `${apiUrl.replace(/\/$/, '')}/validate`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ domain }),
    });
  } catch (error) {
    throw new ApiError(
      `Network error calling ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  if (!response.ok) {
    let errorMessage: string;
    try {
      const body = (await response.json()) as Record<string, string>;
      errorMessage = body.message || body.error || `HTTP ${response.status}`;
    } catch {
      errorMessage = `HTTP ${response.status} ${response.statusText}`;
    }
    throw new ApiError(errorMessage, response.status);
  }

  const result = await response.json();
  return result as ValidationResult;
}
