import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Employee from './models/Employee.js';

dotenv.config();

const SAMPLE_EMPLOYEES = [
  {
    name: 'Aarav Sharma',
    email: 'aarav.sharma@bmdu.in',
    phone: '+91 98765 43210',
    department: 'Engineering',
    designation: 'Senior Full Stack Developer',
    joiningDate: new Date('2024-03-18'),
    status: 'Active',
  },
  {
    name: 'Priya Verma',
    email: 'priya.verma@bmdu.in',
    phone: '+91 98112 34567',
    department: 'Design',
    designation: 'Lead UI/UX Designer',
    joiningDate: new Date('2023-08-07'),
    status: 'Active',
  },
  {
    name: 'Rohan Malhotra',
    email: 'rohan.malhotra@bmdu.in',
    phone: '+91 97654 21098',
    department: 'Product',
    designation: 'Product Manager',
    joiningDate: new Date('2024-01-15'),
    status: 'Active',
  },
  {
    name: 'Neha Kapoor',
    email: 'neha.kapoor@bmdu.in',
    phone: '+91 99104 55678',
    department: 'Human Resources',
    designation: 'HR Operations Specialist',
    joiningDate: new Date('2022-11-21'),
    status: 'Inactive',
  },
  {
    name: 'Siddharth Nair',
    email: 'siddharth.nair@bmdu.in',
    phone: '+91 98450 67891',
    department: 'Marketing',
    designation: 'Digital Growth Strategist',
    joiningDate: new Date('2025-02-10'),
    status: 'Active',
  },
  {
    name: 'Ananya Gupta',
    email: 'ananya.gupta@bmdu.in',
    phone: '+91 96501 22334',
    department: 'Finance',
    designation: 'Accounts & Payroll Analyst',
    joiningDate: new Date('2024-07-01'),
    status: 'Inactive',
  },
];

async function seedDatabase() {
  const mongoUri =
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/bmdu_employee_management';

  try {
    await connectDB(mongoUri);
    const existingCount = await Employee.countDocuments();
    if (existingCount > 0) {
      console.log(
        `Database already has ${existingCount} employee record(s). Skipping seed.`
      );
    } else {
      await Employee.insertMany(SAMPLE_EMPLOYEES);
      console.log(`Seeded ${SAMPLE_EMPLOYEES.length} sample employees.`);
    }
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
