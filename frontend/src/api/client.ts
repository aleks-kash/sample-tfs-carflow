/**
 * Base API URL configured via environment variable or relative proxy path.
 */
const s_api_base = (import.meta.env.VITE_API_URL as string | undefined) || '/api';

/**
 * Structured error thrown when an API request fails.
 */
export class ApiError extends Error {
  /** HTTP status code returned by the server. */
  public readonly i_status: number;

  /** Field-level validation errors (HTTP 422), if present. */
  public readonly o_field_errors: Record<string, string[]>;

  /**
   * Initializes an ApiError instance.
   *
   * @param text_message Human-readable error message.
   * @param i_status HTTP status code.
   * @param o_field_errors Optional validation errors keyed by field name.
   */
  public constructor(
    text_message: string,
    i_status: number,
    o_field_errors: Record<string, string[]> = {},
  ) {
    super(text_message);
    this.name = 'ApiError';
    this.i_status = i_status;
    this.o_field_errors = o_field_errors;
  }
}

/**
 * Builds a query string supporting scalar and array parameters (using key[]).
 *
 * @param o_params Key-value map of query parameters.
 * @returns Encoded query string prefixed with '?' or empty string.
 */
export function buildQueryString(
  o_params: Record<string, string | number | Array<string | number> | undefined | null>,
): string {
  const o_search = new URLSearchParams();

  for (const [s_key, x_value] of Object.entries(o_params)) {
    if (x_value === undefined || x_value === null || x_value === '') {
      continue;
    }

    if (Array.isArray(x_value)) {
      for (const x_item of x_value) {
        if (x_item !== '' && x_item !== null && x_item !== undefined) {
          o_search.append(`${s_key}[]`, String(x_item));
        }
      }
    } else {
      o_search.set(s_key, String(x_value));
    }
  }

  const s_query = o_search.toString();
  return s_query ? `?${s_query}` : '';
}

/**
 * Performs an HTTP JSON request against the backend API.
 *
 * @param s_path Endpoint path relative to the API base URL.
 * @param o_options Standard fetch RequestInit options.
 * @returns Parsed JSON response body.
 */
export async function apiRequest<T>(s_path: string, o_options: RequestInit = {}): Promise<T> {
  const o_response = await fetch(`${s_api_base}${s_path}`, {
    ...o_options,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(o_options.headers ?? {}),
    },
  });

  if (o_response.status === 204) {
    return undefined as T;
  }

  const o_body = (await o_response.json().catch(() => ({}))) as {
    message?: string;
    errors?: Record<string, string[]>;
  };

  if (!o_response.ok) {
    throw new ApiError(
      o_body.message || `Request failed with status ${o_response.status}`,
      o_response.status,
      o_body.errors || {},
    );
  }

  return o_body as T;
}

