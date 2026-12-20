/**
 * Extracts a human-readable error message from a failed Laravel JSON response.
 *
 * @param o_res Failed HTTP response.
 * @param text_fallback Default error message when JSON body has no details.
 * @returns Extracted error message string.
 */
export async function extractApiError(o_res: Response, text_fallback: string): Promise<string> {
  try {
    const o_body = (await o_res.json()) as {
      message?: string;
      errors?: Record<string, string[]>;
    };
    if (o_body.errors) {
      const a_first = Object.values(o_body.errors)[0];
      if (a_first && a_first[0]) {
        return a_first[0];
      }
    }
    if (o_body.message) {
      return o_body.message;
    }
  } catch {
    // Fallback when response body is not valid JSON.
  }
  return text_fallback;
}

/**
 * Performs a GET request expecting a JSON payload from the Laravel API.
 *
 * @param s_url Target API endpoint URL.
 * @param text_fallback Fallback error message on failure.
 * @param o_signal Optional AbortSignal to cancel the request.
 * @returns Parsed JSON response body.
 */
export async function apiGetJson<T>(
  s_url: string,
  text_fallback: string,
  o_signal?: AbortSignal,
): Promise<T> {
  const o_res = await fetch(s_url, {
    headers: { Accept: 'application/json' },
    signal: o_signal,
  });

  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, text_fallback));
  }

  return (await o_res.json()) as T;
}

/**
 * Performs a POST or PUT request with a JSON body and returns the parsed JSON response.
 *
 * @param s_url Target API endpoint URL.
 * @param s_method HTTP method (`POST` or `PUT`).
 * @param o_payload Request body object to serialize as JSON.
 * @param text_fallback Fallback error message on failure.
 * @returns Parsed JSON response body.
 */
export async function apiSendJson<T>(
  s_url: string,
  s_method: 'POST' | 'PUT',
  o_payload: unknown,
  text_fallback: string,
): Promise<T> {
  const o_res = await fetch(s_url, {
    method: s_method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(o_payload),
  });

  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, text_fallback));
  }

  return (await o_res.json()) as T;
}

/**
 * Performs a DELETE request against the Laravel API.
 *
 * @param s_url Target API endpoint URL.
 * @param text_fallback Fallback error message on failure.
 */
export async function apiDelete(s_url: string, text_fallback: string): Promise<void> {
  const o_res = await fetch(s_url, {
    method: 'DELETE',
    headers: { Accept: 'application/json' },
  });

  if (!o_res.ok) {
    throw new Error(await extractApiError(o_res, text_fallback));
  }
}

