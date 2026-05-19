import { stat } from "node:fs";
import { prisma } from "../../config/database";
import { PostToolBody, PutToolBody } from "./tools.schema";

export interface GetToolsFilters {
  search?: string;
  status?: "active" | "deprecated" | "trial";
  category_id?: number;
  page?: number;
  limit?: number;
  sortBy?: "monthly_cost" | "name" | "created_at";
  sortOrder?: "asc" | "desc";
}

export class ToolsService {
  async getAllTools(filters: GetToolsFilters) {
    const {
      search,
      status,
      category_id,
      page = 1,
      limit = 10,
      sortBy = "name",
      sortOrder = "asc",
    } = filters;

    const where: any = {};

    if (status) {
      where.status = status;
    }
    if (category_id) {
      where.category_id = category_id;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { vendor: { contains: search } },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.tools.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: { categories: true },
      }),
      prisma.tools.count({ where }),
    ]);

    return {
      data: data.map((tool) => ({
        ...tool,
        category: tool.categories?.name || null,
      })),
      total,
      filtered: data.length,
      filters_applied: {
        search,
        status,
        category_id,
      },
    };
  }

  async getToolById(id: number) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const tool = await prisma.tools.findUnique({
      where: { id },
      include: {
        categories: true,
        cost_tracking: {
          orderBy: { month_year: "desc" },
          take: 1,
        },
        usage_logs: {
          where: {
            session_date: { gte: thirtyDaysAgo },
          },
        },
      },
    });

    if (!tool) return null;

    const totalSessions = tool.usage_logs.length;
    const avgSessionMinutes =
      totalSessions > 0
        ? Math.round(
            tool.usage_logs.reduce(
              (sum, log) => sum + (log.usage_minutes ?? 0),
              0,
            ) / totalSessions,
          )
        : 0;

    return {
      id: tool.id,
      name: tool.name,
      description: tool.description,
      vendor: tool.vendor,
      website_url: tool.website_url,
      category: tool.categories.name,
      monthly_cost: Number(tool.monthly_cost),
      owner_department: tool.owner_department,
      status: tool.status,
      active_users_count: tool.active_users_count,
      total_monthly_cost: Number(
        tool.cost_tracking[0]?.total_monthly_cost ?? 0,
      ),
      created_at: tool.created_at,
      updated_at: tool.updated_at,
      usage_metrics: {
        last_30_days: {
          total_sessions: totalSessions,
          avg_session_minutes: avgSessionMinutes,
        },
      },
    };
  }

  async postTool(data: PostToolBody) {
    const category = await prisma.categories.findUnique({
      where: { id: data.category_id },
    });

    if (!category) {
      throw { status: 404, error: "Category not found", message: "Category with id " + data.category_id + " not found" };
    }

    const nameExists = await prisma.tools.findFirst({
      where: { name: data.name },
    });

    if (nameExists) {
      throw { status: 409, error: "Tool name must be unique", message: "Tool with name \"" + data.name + "\" already exists" };
    }

    const tool = await prisma.tools.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        vendor: data.vendor,
        website_url: data.website_url ?? null,
        category_id: data.category_id,
        monthly_cost: data.monthly_cost,
        owner_department: data.owner_department,
        status: "active",
        active_users_count: 0,
      },
      include: { categories: true },
    });

    return {
      id: tool.id,
      name: tool.name,
      description: tool.description,
      vendor: tool.vendor,
      website_url: tool.website_url,
      category: tool.categories.name,
      monthly_cost: Number(tool.monthly_cost),
      owner_department: tool.owner_department,
      status: tool.status,
      active_users_count: tool.active_users_count,
      created_at: tool.created_at,
      updated_at: tool.updated_at,
    };
  }

  async putTool(id: number, data: PutToolBody) {
  const existing = await prisma.tools.findUnique({ where: { id } });
  if (!existing) throw { statusCode: 404, error: "Tool not found", message: "Tool with id " + id + " not found" };

  if (data.category_id) {
    const category = await prisma.categories.findUnique({ where: { id: data.category_id } });
    if (!category) throw { statusCode: 404, error: "Category not found", message: "Category with id " + data.category_id + " not found" };
  }

  if (data.name) {
    const nameExists = await prisma.tools.findFirst({
      where: { name: data.name, NOT: { id } }
    });
    if (nameExists) throw { statusCode: 409, error: "Tool name must be unique", message: "Tool with name \"" + data.name + "\" already exists" };
  }

  const tool = await prisma.tools.update({
    where: { id },
    data: {
      ...data.name !== undefined && { name: data.name },
      ...data.description !== undefined && { description: data.description },
      ...data.vendor !== undefined && { vendor: data.vendor },
      ...data.website_url !== undefined && { website_url: data.website_url },
      ...data.category_id !== undefined && { category_id: data.category_id },
      ...data.monthly_cost !== undefined && { monthly_cost: data.monthly_cost },
      ...data.owner_department !== undefined && { owner_department: data.owner_department },
      ...data.status !== undefined && { status: data.status },
      updated_at: new Date(),
    },
    include: { categories: true }
  });

  return {
    id: tool.id,
    name: tool.name,
    description: tool.description,
    vendor: tool.vendor,
    website_url: tool.website_url,
    category: tool.categories.name,
    monthly_cost: Number(tool.monthly_cost),
    owner_department: tool.owner_department,
    status: tool.status,
    active_users_count: tool.active_users_count,
    created_at: tool.created_at,
    updated_at: tool.updated_at,
  };
}
}
