import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';

export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {

  if (error instanceof ZodError) {
    return reply.status(400).send({
      statusCode: 400,
      error: 'Validation Error',
      details: error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join(', ')
    });
  }

  if ((error as FastifyError).code === 'FST_ERR_RESPONSE_SERIALIZATION') {
    return reply.status(500).send({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Response serialization failed'
    });
  }

  if (error.message?.includes('Record to update not found')) {
    return reply.status(404).send({
      statusCode: 404,
      error: 'Not Found',
      message: 'Resource not found'
    });
  }

  const statusCode = 'statusCode' in error ? error.statusCode ?? 500 : 500;
  return reply.status(statusCode).send({
    statusCode,
    error: 'Internal Server Error',
    message: error.message ?? 'An unexpected error occurred'
  });
}