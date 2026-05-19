import { prisma } from "../../config/database";
import {
  GetDepartmentCostsQuery,
  GetExpensiveToolsQuery,
} from "./analytics.schema";

export class AnalyticsService {
  async getDepartmentCosts(filters: GetDepartmentCostsQuery) {
    const { sortBy = "total_cost", sortOrder = "desc" } = filters;

    const tools = await prisma.tools.findMany({
      where: { status: "active" },
      select: {
        owner_department: true,
        monthly_cost: true,
        active_users_count: true,
      },
    });

    const departmentMap = new Map<
      string,
      {
        total_cost: number;
        tools_count: number;
        total_users: number;
      }
    >();

    for (const tool of tools) {
      const dept = tool.owner_department;
      const existing = departmentMap.get(dept) ?? {
        total_cost: 0,
        tools_count: 0,
        total_users: 0,
      };

      const totalCostForTool =
        Number(tool.monthly_cost) * tool.active_users_count;

      departmentMap.set(dept, {
        total_cost: existing.total_cost + totalCostForTool,
        tools_count:
          existing.tools_count + (tool.active_users_count > 0 ? 1 : 0),
        total_users: existing.total_users + tool.active_users_count,
      });
    }

    const totalCompanyCost = [...departmentMap.values()].reduce(
      (sum, dpt) => sum + dpt.total_cost,
      0,
    );

    let data = [...departmentMap.entries()].map(([department, stats]) => ({
      department,
      total_cost: Math.round(stats.total_cost * 100) / 100,
      tools_count: stats.tools_count,
      total_users: stats.total_users,
      average_cost_per_tool:
        stats.tools_count > 0
          ? Math.round((stats.total_cost / stats.tools_count) * 100) / 100
          : 0,
      cost_percentage:
        totalCompanyCost > 0
          ? Math.round((stats.total_cost / totalCompanyCost) * 10000) / 100
          : 0,
    }));

    data.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];

      if (aVal !== bVal) {
        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
      }
      return a.department.localeCompare(b.department);
    });

    const mostExpensive = [...departmentMap.entries()].reduce(
      (max, [dept, stats]) => {
        if (stats.total_cost > max.cost)
          return { dept, cost: stats.total_cost };
        if (stats.total_cost === max.cost && dept < max.dept)
          return { dept, cost: stats.total_cost };
        return max;
      },
      { dept: "", cost: -1 },
    );

    return {
      data,
      summary: {
        total_company_cost: Math.round(totalCompanyCost * 100) / 100,
        departments_count: departmentMap.size,
        most_expensive_department: mostExpensive.dept,
      },
    };
  }

  async getExpensiveTools(filters: GetExpensiveToolsQuery) {
    const { min_cost, limit = 10 } = filters;

    const allTools = await prisma.tools.findMany({
      where: { status: "active" },
      select: {
        id: true,
        name: true,
        monthly_cost: true,
        active_users_count: true,
        owner_department: true,
        vendor: true,
      },
    });

    const toolsWithUsers = allTools.filter((t) => t.active_users_count > 0);
    const totalCost = toolsWithUsers.reduce(
      (sum, t) => sum + Number(t.monthly_cost) * t.active_users_count,
      0,
    );
    const totalUsers = toolsWithUsers.reduce(
      (sum, t) => sum + t.active_users_count,
      0,
    );
    const avgCostPerUserCompany =
      totalUsers > 0 ? Math.round((totalCost / totalUsers) * 100) / 100 : 0;

    const getEfficiencyRating = (
      costPerUser: number,
    ): "excellent" | "good" | "average" | "low" => {
      if (avgCostPerUserCompany === 0) return "average";
      const ratio = costPerUser / avgCostPerUserCompany;
      if (ratio < 0.5) return "excellent";
      if (ratio < 0.8) return "good";
      if (ratio <= 1.2) return "average";
      return "low";
    };

    let data = allTools
      .map((tool) => {
        const toolTotalCost =
          Number(tool.monthly_cost) * tool.active_users_count;
        const costPerUser =
          tool.active_users_count > 0
            ? Math.round((toolTotalCost / tool.active_users_count) * 100) / 100
            : 0;

        return {
          id: tool.id,
          name: tool.name,
          monthly_cost: Number(tool.monthly_cost) * tool.active_users_count,
          active_users_count: tool.active_users_count,
          cost_per_user: Number(tool.monthly_cost),
          department: tool.owner_department,
          vendor: tool.vendor,
          efficiency_rating: getEfficiencyRating(costPerUser),
        };
      })
      .filter((tool) => min_cost === undefined || tool.monthly_cost >= min_cost)
      .sort((a, b) => b.monthly_cost - a.monthly_cost)
      .slice(0, limit);

    // analysis
    const potentialSavings = data
      .filter((t) => t.efficiency_rating === "low")
      .reduce((sum, t) => sum + t.monthly_cost, 0);

    return {
      data,
      analysis: {
        total_tools_analyzed: data.length,
        avg_cost_per_user_company: avgCostPerUserCompany,
        potential_savings_identified: Math.round(potentialSavings * 100) / 100,
      },
    };
  }

  async getToolsByCategory() {
    const tools = await prisma.tools.findMany({
      where: { status: "active" },
      select: {
        monthly_cost: true,
        active_users_count: true,
        categories: { select: { name: true } },
      },
    });

    const categoryMap = new Map<
      string,
      {
        tools_count: number;
        total_cost: number;
        total_users: number;
      }
    >();

    for (const tool of tools) {
      const categoryName = tool.categories.name;
      const existing = categoryMap.get(categoryName) ?? {
        tools_count: 0,
        total_cost: 0,
        total_users: 0,
      };
      const toolTotalCost = Number(tool.monthly_cost) * tool.active_users_count;

      categoryMap.set(categoryName, {
        tools_count: existing.tools_count + 1,
        total_cost: existing.total_cost + toolTotalCost,
        total_users: existing.total_users + tool.active_users_count,
      });
    }

    const totalCompanyCost = [...categoryMap.values()].reduce(
      (sum, c) => sum + c.total_cost,
      0,
    );

    const data = [...categoryMap.entries()].map(([category_name, stats]) => ({
      category_name,
      tools_count: stats.tools_count,
      total_cost: Math.round(stats.total_cost * 100) / 100,
      total_users: stats.total_users,
      percentage_of_budget:
        totalCompanyCost > 0
          ? Math.round((stats.total_cost / totalCompanyCost) * 10000) / 100
          : 0,
      average_cost_per_user:
        stats.total_users > 0
          ? Math.round((stats.total_cost / stats.total_users) * 100) / 100
          : 0,
    }));

    // insights
    const mostExpensive = data.reduce((max, c) =>
      c.total_cost > max.total_cost ||
      (c.total_cost === max.total_cost && c.category_name < max.category_name)
        ? c
        : max,
    );

    const categoriesWithUsers = data.filter((c) => c.total_users > 0);
    const mostEfficient = categoriesWithUsers.reduce((min, c) =>
      c.average_cost_per_user < min.average_cost_per_user ||
      (c.average_cost_per_user === min.average_cost_per_user &&
        c.category_name < min.category_name)
        ? c
        : min,
    );

    return {
      data,
      insights: {
        most_expensive_category: mostExpensive.category_name,
        most_efficient_category: mostEfficient.category_name,
      },
    };
  }
}
