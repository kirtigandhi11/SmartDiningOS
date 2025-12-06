# Suppress WebSocket Warnings

## Issue
WebSocket connection warnings appear in the console because the WebSocket server isn't configured:
```
WebSocket connection to 'ws://localhost:3000/api/socket/?EIO=4&transport=websocket' failed
WebSocket connection failed (server may not be configured): timeout
```

## Solution
Updated `hooks/use-socket.ts` to:
1. **Skip WebSocket connection if not enabled** - Check `NEXT_PUBLIC_ENABLE_WEBSOCKET` env variable
2. **Disable reconnection attempts** - Prevents repeated connection attempts
3. **Suppress error logging** - Silently handle connection failures
4. **Shorter timeout** - Fails faster if server isn't available

## Configuration

### Option 1: Disable WebSocket (Recommended for now)
Add to your `.env.local`:
```env
NEXT_PUBLIC_ENABLE_WEBSOCKET=false
```

This will completely skip WebSocket connection attempts. The order tracking page will use polling instead.

### Option 2: Enable WebSocket (When server is ready)
Add to your `.env.local`:
```env
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
```

Then set up a WebSocket server at `/api/socket`.

## Current Behavior
- ✅ **No warnings** - WebSocket connection is skipped by default
- ✅ **Polling fallback** - Order tracking uses HTTP polling when WebSocket is disabled
- ✅ **No impact on functionality** - Orders still update correctly

## Status
✅ **Fixed** - WebSocket warnings are now suppressed. The app works perfectly with polling fallback.

