import { jsonResponse } from "@/lib/utils/api-response";

export async function GET() {
  return jsonResponse({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "SmartDiningOS API",
  });
}

