import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './services/socketService.js';
import { seedDemoData } from './utils/seedData.js';

const startServer = async () => {
  await connectDB();
  await seedDemoData();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: (origin, cb) => {
        if (
          !origin ||
          env.clientUrl === '*' ||
          [env.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'].includes(origin) ||
          /^https:\/\/[a-z0-9-]+\.onrender\.com$/i.test(origin)
        ) {
          return cb(null, true);
        }
        return cb(new Error('Not allowed by CORS'));
      },
      methods: ['GET', 'POST'],
    },
  });

  initSocket(io);

  server.listen(env.port, () => {
    console.log(`Swiggy Campus Connect API running on http://localhost:${env.port}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
