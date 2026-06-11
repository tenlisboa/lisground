import { useQuery } from '@tanstack/react-query';
import { EvaluateRequest, EvaluateResponse } from '../types';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000';

async function evaluateFunction(request: EvaluateRequest): Promise<EvaluateResponse> {
  const response = await fetch(`${API_URL}/api/v1/functions/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);

    if (errorData) {
      // Handle our custom error format: { detail: { message, error, suggestion } }
      if (errorData.detail?.message) {
        const detail = errorData.detail;
        throw new Error(detail.suggestion || detail.message || detail.error);
      }

      // Handle Pydantic validation errors: { detail: [{ msg, type, loc, ... }] }
      if (Array.isArray(errorData.detail)) {
        const messages = errorData.detail
          .map((d: any) => {
            const field = d.loc?.slice(-1)[0] || 'input';
            return `${field}: ${d.msg}`;
          })
          .join('; ');
        throw new Error(messages);
      }

      // Fallback
      throw new Error(errorData.message || errorData.error || `Request failed (${response.status})`);
    }

    throw new Error(`Request failed (${response.status})`);
  }

  return response.json();
}

export function useEvaluate(request: EvaluateRequest | null) {
  return useQuery<EvaluateResponse, Error>({
    queryKey: ['evaluate', request],
    queryFn: () => evaluateFunction(request!),
    enabled: !!request && !!request.expression.trim(),
    staleTime: Infinity,
    retry: false,
  });
}