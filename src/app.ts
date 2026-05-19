import Fastify, { FastifyInstance } from 'fastify';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { serializerCompiler, validatorCompiler, jsonSchemaTransform } from 'fastify-type-provider-zod';
import { errorHandler } from './config/errorHandler.js';
import { toolRoutes } from './modules/tools/tools.routes.js';
import { analyticsRoutes } from './modules/analytics/analytics.routes.js';

export async function buildApp(): Promise<FastifyInstance> {
  const fastify = Fastify({ logger: true });

  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);
  fastify.setErrorHandler(errorHandler);

  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'API INTERNAL TOOLS MANAGEMENT',
        description: 'Documentation générée automatiquement',
        version: '1.0.0'
      },
      servers: [{ url: 'http://localhost:3000' }]
    },
    transform: jsonSchemaTransform,
  });

  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/swagger-ui',
    uiConfig: { docExpansion: 'list', deepLinking: false }
  });

  await fastify.register(toolRoutes, { prefix: '/api/tools' });
  await fastify.register(analyticsRoutes, { prefix: '/api/analytics' });

  return fastify;
}