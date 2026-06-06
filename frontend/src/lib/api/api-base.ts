import { readStorage, storageKeys } from "../storage";

// Define base url of api
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api";

// Define HTTP methods
type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

// Define request options for api request
type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  auth?: boolean;
  headers?: HeadersInit;
};

/* Define generalized error type for api error 
 * responses to handle errors consistently
*/
export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(status: number, message: string, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// Helper function to build api url
function buildUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

/* Helper function to parse api response.
 * Returns undefined for status 204.
 * Returns json object if included.
 * Else returns response text.
*/
async function parseResponse(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

/* Helper function for throwing ApiErrors.
 * Gets error message if given in response data.
 * Else returns fallback error message.
*/
function getErrorMessage(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === "object" &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return fallback;
}

// Get auth token from local storagee
function getAuthToken(): string {
  return readStorage(storageKeys.authToken, "");
}

/* Helper function for api requests sent to backend.
 * Sends request to given endpoint. Parses response
 * and throws ApiError if response is not ok. Returns
 * data given in response if
*/
export async function apiRequest<T>(
  path: string,
  { method = "GET", body, auth = false, headers }: RequestOptions = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);

  // Set content type
  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders.set("Content-Type", "application/json");
  }

  // Set token
  if (auth) {
    const token = getAuthToken();

    if (token) {
      requestHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  // Send request
  const response = await fetch(buildUrl(path), {
    method,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  // Parse response
  const data = await parseResponse(response);

  // Throw ApiError if response is faulty
  if (!response.ok) {
    throw new ApiError(
      response.status,
      getErrorMessage(data, `Request failed with status ${response.status}`),
      data,
    );
  }

  // Return data as given type
  return data as T;
}

/* Helper function for api downloads.
 * Used for compliance documents.
*/
export async function apiDownload(
  path: string,
  auth = true,
): Promise<Blob> {
  const headers = new Headers();

  // Set token
  if (auth) {
    const token = getAuthToken();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  // Send request
  const response = await fetch(buildUrl(path), { headers });

  // Throw ApiError if response is faulty
  if (!response.ok) {
    const data = await parseResponse(response);
    throw new ApiError(
      response.status,
      getErrorMessage(data, `Download failed with status ${response.status}`),
      data,
    );
  }

  // Return blob data in response for download
  return response.blob();
}

/* Helper function for ApiErrors.
 * Returns error message if given error
 * has it. Else returns generalized error message.
*/
export function handleApiError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
