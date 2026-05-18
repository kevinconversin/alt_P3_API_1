import { FastifyRequest, FastifyReply } from "fastify";
import { ToolsService, GetToolsFilters } from "./tools.service";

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
