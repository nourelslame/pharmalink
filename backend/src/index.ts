import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { env } from './config/env';
import { connectDB } from './config/database';
import { connectRedis } from './config/redis';
import { logger } from './utils/logger';
import { globalLimiter } from './middleware/rateLimit.middleware';

import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import pharmacyRoutes from './routes/pharmacy.routes';
import inventoryRoutes from './routes/inventory.routes';
import supplierRoutes from './routes/supplier.routes';
import medicineRoutes from './routes/medicine.routes';
import categoryRoutes from './routes/category.routes';
import reservationRoutes from './routes/reservation.routes';
import orderRoutes from './routes/order.routes';
import adminRoutes from './routes/admin.routes';
import notificationRoutes from './routes/notification.routes';

const app = express();
const httpServer = createServer(app);

import { initSocket } from './socket/socket';

export const io = initSocket(httpServer, env.ALLOWED_ORIGINS.split(','));

// Middlewares
app.use(helmet());
app.use(cors({ origin: env.ALLOWED_ORIGINS.split(','), credentials: true }));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(globalLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/pharmacies', pharmacyRoutes);
app.use('/api/pharmacy/inventory', inventoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  if (statusCode === 500) {
    logger.error(`[${req.method}] ${req.path} >> StatusCode:: ${statusCode}, Message:: ${err.message}\n${err.stack}`);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message,
      details: err.details || [],
    },
  });
});

const startServer = async () => {
  await connectDB();
  await connectRedis();

  // require('./socket/socket'); // Initialize socket handlers (already init above)
  require('./jobs/reservation.job'); // Initialize jobs
  require('./jobs/lowstock.job');

  httpServer.listen(env.PORT, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    console.log(`
======================================================
🚀 PharmaLink DZ Backend is Running!
======================================================
🌍 Environment: ${env.NODE_ENV}
🔌 Port       : ${env.PORT}
🔗 API URL    : http://localhost:${env.PORT}/api
🌐 Frontend   : ${env.FRONTEND_URL}

📊 Database   : Connected (MongoDB)
⚡ Cache      : Connected (Redis / In-Memory Mock)
======================================================
`);
  });
};

startServer();
