import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import {
  getToolByIdController,
  getToolsController,
  postToolController,
  putToolController,
} from "./tools.controller.js";
import {
  getToolByIdQuerySchema,
  getToolResponseSchema,
  getToolsQuerySchema,
  getToolsResponseSchema,
  postToolBodySchema,
  postToolResponseSchema,
  putToolBodySchema,
  putToolResponseSchema,
} from "./tools.schema.js";

export async function toolRoutes(fastify: FastifyInstance) {
  const api = fastify.withTypeProvider<ZodTypeProvider>();

  api.get(
    "/",
    {
      schema: {
        querystring: getToolsQuerySchema,
        response: {
          200: getToolsResponseSchema,
        },
      },
    },
    getToolsController,
  );

  api.get(
    "/:id",
    {
      schema: {
        params: getToolByIdQuerySchema,
        response: {
          200: getToolResponseSchema,
        },
      },
    },
    getToolByIdController,
  );

  api.post(
    "/",
    {
      schema: {
        body: postToolBodySchema,
        response: {
          201: postToolResponseSchema,
        },
      },
    },
    postToolController,
  );

  api.put(
    "/:id",
    {
      schema: {
        params: getToolByIdQuerySchema,
        body: putToolBodySchema,
        response: {
          200: putToolResponseSchema,
        },
      },
    },
    putToolController,
  );
}
