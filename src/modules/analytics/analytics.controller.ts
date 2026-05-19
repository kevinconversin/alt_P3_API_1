import { FastifyRequest, FastifyReply } from 'fastify';
import { AnalyticsService, } from './analytics.service.js';
import { GetDepartmentCostsQuery, GetExpensiveToolsQuery } from './analytics.schema.js';

const analyticsService = new AnalyticsService();

export const getDepartmentCostsController = async (
  request: FastifyRequest<{ Querystring: GetDepartmentCostsQuery }>,
  reply: FastifyReply,
) => {
  const result = await analyticsService.getDepartmentCosts(request.query);
  return reply.status(200).send(result);
};

export const getExpensiveToolsController = async (
  request: FastifyRequest<{ Querystring: GetExpensiveToolsQuery }>,
  reply: FastifyReply,
) => {
  const result = await analyticsService.getExpensiveTools(request.query);
  return reply.status(200).send(result);
};

export const getToolsByCategoryController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const result = await analyticsService.getToolsByCategory();
  return reply.status(200).send(result);
}