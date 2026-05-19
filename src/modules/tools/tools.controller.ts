import { FastifyRequest, FastifyReply } from "fastify";
import { ToolsService, GetToolsFilters } from "./tools.service";
import { PostToolBody, PutToolBody } from "./tools.schema";

const toolsService = new ToolsService();

export const getToolsController = async (
  request: FastifyRequest<{ Querystring: GetToolsFilters }>,
  reply: FastifyReply,
) => {
  const filters = request.query;
  const result = await toolsService.getAllTools(filters);
  return reply.status(200).send(result);
};

export const getToolByIdController = async (
  request: FastifyRequest<{ Params: { id: number } }>,
  reply: FastifyReply,
) => {
  const { id } = request.params;
  const result = await toolsService.getToolById(id);
  if (!result) {
    return reply.status(404).send({ message: "Tool not found" });
  }
  return reply.status(200).send(result);
};

export const postToolController = async (
  request: FastifyRequest<{ Body: PostToolBody }>,
  reply: FastifyReply,
) => {
  const result = await toolsService.postTool(request.body);
  return reply.status(201).send(result);
};

export const putToolController = async (
  request: FastifyRequest<{ Params: { id: number }, Body: PutToolBody }>,
  reply: FastifyReply,
) => {
  const { id } = request.params;
  const result = await toolsService.putTool(id, request.body);
  return reply.status(200).send(result);
};
