const JSON_CONTENT_TYPE = 'application/json';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function parseResponseBody(response) {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes(JSON_CONTENT_TYPE)) {
    return null;
  }
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function request(path, { method = 'GET', body, headers, ...options } = {}) {
  const authToken = localStorage.getItem('authToken');

  const response = await fetch(`/api${path}`, {
    ...options,
    method,
    headers: {
      Accept: JSON_CONTENT_TYPE,
      ...(body !== undefined ? { 'Content-Type': JSON_CONTENT_TYPE } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await parseResponseBody(response);

  if (!response.ok) {
    const message = data?.message || response.statusText || 'Request failed.';
    throw new ApiError(message, response.status, data);
  }

  return data;
}
