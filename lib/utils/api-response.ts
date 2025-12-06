import { NextResponse } from "next/server";

/**
 * Creates a JSON response with proper Content-Type header including charset
 * This fixes webhint warnings about missing charset in Content-Type headers
 */
export function jsonResponse<T>(
  data: T,
  status: number = 200,
  headers?: HeadersInit
): NextResponse<T> {
  const response = NextResponse.json(data, { status, headers });
  
  // Ensure Content-Type includes charset
  const contentType = response.headers.get("content-type");
  if (contentType && !contentType.includes("charset")) {
    response.headers.set("content-type", `${contentType}; charset=utf-8`);
  } else if (!contentType) {
    response.headers.set("content-type", "application/json; charset=utf-8");
  }
  
  return response;
}

/**
 * Creates an error response with proper Content-Type header
 */
export function errorResponse(
  message: string,
  status: number = 500,
  headers?: HeadersInit
): NextResponse {
  return jsonResponse({ error: message }, status, headers);
}

