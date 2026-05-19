import { z } from "zod";

export const getDepartmentCostsQuerySchema = z.object({
  sortBy: z
    .enum(["total_cost", "average_cost_per_tool", "cost_percentage"])
    .optional()
    .default("total_cost")
    .describe("Field to sort by"),
  sortOrder: z
    .enum(["asc", "desc"])
    .optional()
    .default("desc")
    .describe("Sort order (ascending or descending)"),
});

export const getDepartmentCostsResponseSchema = z.object({
  data: z.array(
    z.object({
      department: z.string().describe("Department name"),
      total_cost: z
        .number()
        .positive()
        .describe("Total cost for the department"),
      tools_count: z
        .number()
        .nonnegative()
        .describe("Number of tools used by the department"),
      total_users: z
        .number()
        .nonnegative()
        .describe("Total number of users in the department"),
      average_cost_per_tool: z
        .number()
        .positive()
        .describe("Average cost per tool for the department"),
      cost_percentage: z
        .number()
        .min(0)
        .max(100)
        .describe("Percentage of total cost for the department"),
    }),
  ),
  summary: z.object({
    total_company_cost: z
      .number()
      .positive()
      .describe("Total cost across all departments"),
    departments_count: z
      .number()
      .nonnegative()
      .describe("Total number of departments"),
    most_expensive_department: z
      .string()
      .describe("Name of the most expensive department"),
  }),
});

export type GetDepartmentCostsQuery = z.infer<
  typeof getDepartmentCostsQuerySchema
>;

export const getExpensiveToolsQuerySchema = z.object({
  min_cost: z.coerce
    .number()
    .positive()
    .optional()
    .describe("Minimum monthly cost to filter tools"),
  limit: z.coerce
    .number()
    .min(1)
    .max(100)
    .default(10)
    .describe("Number of tools to return"),
});

export const getExpensiveToolsResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      monthly_cost: z.number(),
      active_users_count: z.number(),
      cost_per_user: z.number(),
      department: z.string(),
      vendor: z.string().nullable(),
      efficiency_rating: z.enum(["low", "average", "good", "excellent"]),
    }),
  ),
  analysis: z.object({
    total_tools_analyzed: z.number(),
    avg_cost_per_user_company: z.number(),
    potential_savings_identified: z.number(),
  }),
});

export type GetExpensiveToolsQuery = z.infer<
  typeof getExpensiveToolsQuerySchema
>;

export const getToolsByCategoryResponseSchema = z.object({
  data: z.array(
    z.object({
      category_name: z.string(),
      tools_count: z.number(),
      total_cost: z.number(),
      total_users: z.number(),
      percentage_of_budget: z.number(),
      average_cost_per_user: z.number(),
    }),
  ),
  insights: z.object({
    most_expensive_category: z.string(),
    most_efficient_category: z.string(),
  }),
});
