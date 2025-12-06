const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server: SocketIOServer } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
// Support both HOSTNAME and HOST environment variables for cross-platform compatibility
// For network access, set HOSTNAME=0.0.0.0 or use dev:network script
let hostname = process.env.HOSTNAME || process.env.HOST || 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

// For dev:network, default to 0.0.0.0 if no hostname is specified
if (hostname === 'localhost' && process.env.npm_lifecycle_event === 'dev:network') {
  hostname = '0.0.0.0';
}

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

let io = null;

// Initialize Socket.IO server
function initializeSocket(server) {
  if (io) {
    return io;
  }

  io = new SocketIOServer(server, {
    path: '/api/socket',
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    // Join kitchen room
    socket.on('join-kitchen', (restaurantId) => {
      socket.join(`kitchen-${restaurantId}`);
      console.log(`Socket ${socket.id} joined kitchen-${restaurantId}`);
    });

    // Join staff room
    socket.on('join-staff', (restaurantId) => {
      socket.join(`staff-${restaurantId}`);
      console.log(`Socket ${socket.id} joined staff-${restaurantId}`);
    });

    // Join order room
    socket.on('join-order', (orderId) => {
      socket.join(`order-${orderId}`);
      console.log(`Socket ${socket.id} joined order-${orderId}`);
    });

    // Join restaurant room
    socket.on('join-restaurant', (restaurantId) => {
      socket.join(`restaurant-${restaurantId}`);
      console.log(`Socket ${socket.id} joined restaurant-${restaurantId}`);
    });

    // Handle order status updates
    socket.on('order-status-update', (data) => {
      // Broadcast to kitchen and staff rooms
      io.to(`kitchen-${data.restaurantId}`).emit('order-updated', {
        orderId: data.orderId,
        status: data.status,
      });
      io.to(`staff-${data.restaurantId}`).emit('order-updated', {
        orderId: data.orderId,
        status: data.status,
      });
      // Also broadcast to specific order room
      io.to(`order-${data.orderId}`).emit('status-updated', {
        status: data.status,
        orderId: data.orderId,
      });
    });

    // Handle new order notifications
    socket.on('new-order', (data) => {
      io.to(`kitchen-${data.restaurantId}`).emit('new-order-notification', {
        orderId: data.orderId,
      });
      io.to(`staff-${data.restaurantId}`).emit('new-order-notification', {
        orderId: data.orderId,
      });
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });

  return io;
}

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Initialize Socket.IO server if WebSocket is enabled
  if (process.env.NEXT_PUBLIC_ENABLE_WEBSOCKET === 'true') {
    try {
      initializeSocket(httpServer);
      console.log('✅ Socket.IO server initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Socket.IO server:', error);
      console.log('⚠️  Continuing without Socket.IO support');
    }
  } else {
    console.log('ℹ️  Socket.IO is disabled (NEXT_PUBLIC_ENABLE_WEBSOCKET !== "true")');
  }

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, hostname === '0.0.0.0' ? undefined : hostname, () => {
      console.log(`> Ready on http://${hostname === '0.0.0.0' ? 'localhost' : hostname}:${port}`);
      if (hostname === '0.0.0.0') {
        console.log(`> Network access: http://[your-local-ip]:${port}`);
      }
    });
});

