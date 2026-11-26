import { Router } from 'express';
import {
  createEmployee,
  deleteEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
} from '../controllers/employeeController.js';
import { validateInput } from '../middleware/validateMiddleware.js';
import {
  employeeBodySchema,
  employeeIdParamSchema,
  employeeQuerySchema,
} from '../validators/employeeSchema.js';

const router = Router();

router.get('/', validateInput({ query: employeeQuerySchema }), getAllEmployees);
router.post('/', validateInput({ body: employeeBodySchema }), createEmployee);
router.get(
  '/:id',
  validateInput({ params: employeeIdParamSchema }),
  getEmployeeById
);
router.put(
  '/:id',
  validateInput({ params: employeeIdParamSchema, body: employeeBodySchema }),
  updateEmployee
);
router.delete(
  '/:id',
  validateInput({ params: employeeIdParamSchema }),
  deleteEmployee
);

export default router;
