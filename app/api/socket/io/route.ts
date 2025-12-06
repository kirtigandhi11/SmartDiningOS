// This route is used by Socket.io client to connect
// The actual Socket.io server is initialized in server.js (custom server)
// Socket.io handles WebSocket upgrades directly, so this route should not be called
// during normal Socket.io operation. This is a fallback endpoint.

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const isWebSocketEnabled = process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET === "true";
  
  return NextResponse.json({ 
    message: "Socket.io endpoint",
    websocketEnabled: isWebSocketEnabled,
    note: isWebSocketEnabled 
      ? "Socket.io server is initialized in server.js. Make sure you're running 'npm run dev' (not 'next dev')."
      : "Socket.io is disabled. Set NEXT_PUBLIC_ENABLE_WEBSOCKET=true to enable."
  });
}

