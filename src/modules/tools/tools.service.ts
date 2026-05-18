import { prisma } from "../../config/database";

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
}
