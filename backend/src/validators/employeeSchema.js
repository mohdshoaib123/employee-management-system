import mongoose from 'mongoose';
import { z } from 'zod';
import { EMPLOYEE_STATUSES } from '../models/Employee.js';

const requiredString = (requiredMsg, minLen, minMsg, maxLen, maxMsg) =>
  z
    .string({ error: requiredMsg })
    .trim()
    .min(1, requiredMsg)
    .min(minLen, minMsg)
    .max(maxLen, maxMsg);

export const employeeBodySchema = z.object({
  name: requiredString(
    'Employee name is required.',
    2,
    'Employee name must be at least 2 characters.',
    100,
    'Employee name cannot exceed 100 characters.'
  ),
  email: z
    .string({ error: 'Email address is required.' })
    .trim()
    .min(1, 'Email address is required.')
    .toLowerCase()
    .pipe(z.email({ error: 'Please provide a valid email address.' })),
  phone: z
    .string({ error: 'Phone number is required.' })
    .trim()
    .min(1, 'Phone number is required.')
    .refine((value) => {
      const digits = value.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    }, 'Phone number must contain 10 to 15 digits.'),
  department: requiredString(
    'Department is required.',
    2,
    'Department must be at least 2 characters.',
    80,
    'Department cannot exceed 80 characters.'
  ),
  designation: requiredString(
    'Designation is required.',
    2,
    'Designation must be at least 2 characters.',
    100,
    'Designation cannot exceed 100 characters.'
  ),
  joiningDate: z
    .union([z.string(), z.date()], {
      error: 'A valid joining date is required.',
    })
    .transform((value, ctx) => {
      if (typeof value === 'string' && value.trim() === '') {
        ctx.addIssue({
          code: 'custom',
          message: 'A valid joining date is required.',
        });
        return z.NEVER;
      }
      const parsed = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(parsed.getTime())) {
        ctx.addIssue({
          code: 'custom',
          message: 'A valid joining date is required.',
        });
        return z.NEVER;
      }
      return parsed;
    }),
  status: z
    .enum(EMPLOYEE_STATUSES, {
      error: 'Status must be Active or Inactive.',
    })
    .default('Active'),
});

export const employeeQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z
    .enum(['All', ...EMPLOYEE_STATUSES], {
      error: 'Invalid status filter. Use All, Active, or Inactive.',
    })
    .optional(),
  department: z.string().trim().optional(),
});

export const employeeIdParamSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid employee ID format.',
  }),
});
