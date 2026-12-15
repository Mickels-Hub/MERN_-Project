import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import userRoutes from './routes/user.routes.js';
import authRoutes from './routes/auth.routes.js';
import listingRouter from './routes/listing.route.js';
import paystackRouter from './routes/paystack.route.js';
import cors from 'cors';
import adminRouter from './routes/admin.route.js';
import dashboardRouter from './routes/dashboard.route.js';
import reportRouter from './routes/report.route.js';
import availabilityRouter from './routes/availability.route.js';
//Hosting changes 1
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

mongoose
  .connect(process.env.MONGO)
  .then(() => {
    console.log('Connected to MongoDB!');
  })
  .catch((err) => {
    console.log(err);
  });

const app = express();
//Hosting changes 2
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientPath = path.join(__dirname, '../client/dist');
console.log('Frontend directory:', clientPath);
console.log('Frontend folder exists:', fs.existsSync(clientPath));
console.log(
  'Frontend index exists:',
  fs.existsSync(path.join(clientPath, 'index.html'))
);

app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://mern-service-do3l.onrender.com'  //Hosting changes 3
  ],
  credentials: true,
}));

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));


// Move all route declarations here, BEFORE app.listen():
app.use('/api/user', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/listing', listingRouter);
app.use('/api/paystack', paystackRouter);
app.use('/api/admin', adminRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/reports', reportRouter);
app.use('/api/availability', availabilityRouter);

//Hosting changes 4
// Serve React frontend
app.use(express.static(clientPath));
// Handle React frontend routes
app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(clientPath, 'index.html'));
});
//Hosting changes 4 ends

//Hosting changes 5
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}!`);
});
//Hosting changes 5 ends

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
});

