import { z } from 'zod';
import { ValidationError } from '../utils/ApiError.js';
import logger from '../utils/logger.js';

export const validateInput = (schemas) => (req, res, next) => {
  const errors = {};

  if (schemas.body) {
    const result = schemas.body.safeParse(req.body ?? {});
    if (!result.success) {
      errors.body = z.flattenError(result.error).fieldErrors;
      logger.warn({ errors: errors.body }, 'Validation failed for request body');
    } else {
      req.body = result.data;
    }
  }

  if (schemas.query) {
    const result = schemas.query.safeParse(req.query ?? {});
    if (!result.success) {
      errors.query = z.flattenError(result.error).fieldErrors;
      logger.warn({ errors: errors.query }, 'Validation failed for request query');
    } else {
      res.locals.query = result.data;
    }
  }

  if (schemas.params) {
    const result = schemas.params.safeParse(req.params ?? {});
    if (!result.success) {
      errors.params = z.flattenError(result.error).fieldErrors;
      logger.warn({ errors: errors.params }, 'Validation failed for request params');
    } else {
      req.params = result.data;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new ValidationError('validation failed', errors);
  }

  next();
};
