import { z, ZodError } from 'zod';
import { NODE_ENV } from '../config/env.js';
import {
  AppError,
  BadRequestError,
  ConflictError,
  ValidationError,
} from '../utils/ApiError.js';
import logger from '../utils/logger.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    err: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}

function normalizeKnownError(err) {
  if (err instanceof AppError) {
    return err;
  }

  if (err instanceof ZodError) {
    return new ValidationError(
      'validation failed',
      z.flattenError(err).fieldErrors
    );
  }

  if (err?.type === 'entity.parse.failed') {
    return new BadRequestError('Malformed JSON request body.');
  }

  if (err?.name === 'ValidationError') {
    const fieldErrors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      fieldErrors[field] = detail.message;
    }
    const firstMessage = Object.values(fieldErrors)[0] || 'Validation failed.';
    return new ValidationError(firstMessage, fieldErrors);
  }

  if (err?.name === 'CastError') {
    return new BadRequestError(`Invalid value for ${err.path || 'field'}.`);
  }

  if (err?.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    return new ConflictError(
      `An employee with this ${duplicateField} already exists.`
    );
  }

  return err;
}

// eslint-disable-next-line no-unused-vars
export const globalfErrorHandler = (err, req, res, next) => {
  const normalizedErr = normalizeKnownError(err);

  if (normalizedErr instanceof AppError) {
    logger.warn(
      {
        code: normalizedErr.code,
        statuscode: normalizedErr.statusCode,
        details: normalizedErr.details,
      },
      normalizedErr.message
    );

    const body = {
      success: false,
      err: {
        code: normalizedErr.code,
        message: normalizedErr.message,
        ...(normalizedErr.details && { details: normalizedErr.details }),
      },
    };
    res.status(normalizedErr.statusCode).json(body);
    return;
  }

  logger.error({ err: normalizedErr, stack: normalizedErr?.stack }, 'unhandled error');
  const body = {
    success: false,
    err: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        NODE_ENV === 'development'
          ? normalizedErr?.message || 'Unexpected error occurred.'
          : 'Unexpected error occurred. Please try again later.',
    },
  };
  res.status(500).json(body);
};

export const errorHandler = globalfErrorHandler;
