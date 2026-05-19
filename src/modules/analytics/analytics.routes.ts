import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import {
  getDepartmentCostsQuerySchema,
  getDepartmentCostsResponseSchema,
  getExpensiveToolsQuerySchema,
  getExpensiveToolsResponseSchema,
  getToolsByCategoryResponseSchema,
} from "./analytics.schema";
import {
  getDepartmentCostsController,
  getExpensiveToolsController,
  getToolsByCategoryController,
} from "./analytics.controller";

export async function analyticsRoutes(fastify: FastifyInstance) {
  const api = fastify.withTypeProvider<ZodTypeProvider>();

  api.get(
    "/department-costs",
    {
      schema: {
        querystring: getDepartmentCostsQuerySchema,
        response: {
          200: getDepartmentCostsResponseSchema,
        },
      },
    },
    getDepartmentCostsController,
  );

  api.get(
    "/expensive-tools",
    {
      schema: {
        querystring: getExpensiveToolsQuerySchema,
        response: {
          200: getExpensiveToolsResponseSchema,
        },
      },
    },
    getExpensiveToolsController,
  );

  api.get(
    "/tools-by-category",
    {
      schema: {
        response: {
          200: getToolsByCategoryResponseSchema,
        },
      },
    },
    getToolsByCategoryController,
  );
}
