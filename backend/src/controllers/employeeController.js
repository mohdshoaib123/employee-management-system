import Employee from '../models/Employee.js';
import { ConflictError, NotFoundError } from '../utils/ApiError.js';


import { TryCatch } from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/employees
 * Supports optional query params: search, status, department
 */
export const getAllEmployees=TryCatch( async(req, res)=> {
  const { search, status, department } = res.locals.query ?? req.query;
  const filter = {};

  if (status && status !== 'All') {
    filter.status = status;
  }

  if (department && department !== 'All') {
    filter.department = department;
  }

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: pattern },
      { email: pattern },
      { phone: pattern },
      { department: pattern },
      { designation: pattern },
    ];
  }

  const employees = await Employee.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: employees.length,
    data: employees,
  });
}
)
/**
 * GET /api/employees/:id
 */
export const getEmployeeById= TryCatch(async(req, res)=> {
  const { id } = req.params;

  const employee = await Employee.findById(id);
  if (!employee) {
    logger.warn("employee not exist")
    throw new NotFoundError('Employee record');
  }

  res.status(200).json({
    success: true,
    data: employee,
  });
})

/**
 * POST /api/employees
 */
export const createEmployee=TryCatch(async(req, res)=> {
  const payload = req.body;

  const existing = await Employee.findOne({ email: payload.email });
  if (existing) {
    logger.warn("An employee with this email address already exists")
   throw new ConflictError("An employee with this email address already exists.");
  }

  const employee = await Employee.create(payload);
logger.info("employee create successfully")
  res.status(201).json({
    success: true,
    message: 'Employee created successfully.',
    data: employee,
  });
})

/**
 * PUT /api/employees/:id
 */
export const updateEmployee = TryCatch(async (req, res) => {
  const { id } = req.params;
  const payload = req.body;

  const duplicate = await Employee.findOne({
    email: payload.email,
    _id: { $ne: id },
  });
  if (duplicate) {
    logger.warn(`Another employee is already using this email address`);
    throw new ConflictError(
      'Another employee is already using this email address.'
    );
  }

  const updated = await Employee.findByIdAndUpdate(id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!updated) {
    logger.warn(`Employee not found for updation: ${id}`);
    throw new NotFoundError('Employee record');
  }

  logger.info("Employee update successfully")

  res.status(200).json({
    success: true,
    message: 'Employee updated successfully.',
    data: updated,
  });
});

/**
 * DELETE /api/employees/:id
 */
export const deleteEmployee = TryCatch(async (req, res) => {
  const { id } = req.params;

  const deleted = await Employee.findByIdAndDelete(id);
  if (!deleted) {
    logger.warn(`Employee not found for deletion: ${id}`);
    throw new NotFoundError('Employee record');
  }
logger.info("employee delete successfully")
  res.status(200).json({
    success: true,
    message: 'Employee deleted successfully.',
    data: { deletedId: id },
  });
})
