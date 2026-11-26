import dotenv from 'dotenv';

dotenv.config();

export const NODE_ENV = process.env.NODE_ENV || 'development';
export const PORT = Number(process.env.PORT) || 5000;
export const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bmdu_employee_management';
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
