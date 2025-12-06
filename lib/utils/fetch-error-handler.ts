/**
 * Handles fetch errors and provides user-friendly error messages
 */
export function handleFetchError(error: unknown, defaultMessage: string): never {
  if (error instanceof TypeError && error.message === "Failed to fetch") {
    throw new Error("Unable to connect to server. Please check if the server is running.");
  }
  if (error instanceof Error) {
    throw error;
  }
  throw new Error(defaultMessage);
}

/**
 * Wraps a fetch call with proper error handling
 */
export async function safeFetch(
  url: string,
  options?: RequestInit,
  errorMessage: string = "Request failed"
): Promise<Response> {
  try {
    const response = await fetch(url, options);
    return response;
  } catch (error) {
    handleFetchError(error, errorMessage);
  }
}

