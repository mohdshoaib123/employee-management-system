import mongoose from 'mongoose';

export const EMPLOYEE_STATUSES = ['Active', 'Inactive'];

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Employee name is required.'],
      trim: true,
      minlength: [2, 'Employee name must be at least 2 characters.'],
      maxlength: [100, 'Employee name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address.',
      ],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      validate: {
        validator(value) {
          const digits = String(value || '').replace(/\D/g, '');
          return digits.length >= 10 && digits.length <= 15;
        },
        message: 'Phone number must contain 10 to 15 digits.',
      },
    },
    department: {
      type: String,
      required: [true, 'Department is required.'],
      trim: true,
      minlength: [2, 'Department must be at least 2 characters.'],
      maxlength: [80, 'Department cannot exceed 80 characters.'],
    },
    designation: {
      type: String,
      required: [true, 'Designation is required.'],
      trim: true,
      minlength: [2, 'Designation must be at least 2 characters.'],
      maxlength: [100, 'Designation cannot exceed 100 characters.'],
    },
    joiningDate: {
      type: Date,
      required: [true, 'Joining date is required.'],
    },
    status: {
      type: String,
      enum: {
        values: EMPLOYEE_STATUSES,
        message: 'Status must be either Active or Inactive.',
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

employeeSchema.index({ name: 'text', email: 'text', department: 'text', designation: 'text' });

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
