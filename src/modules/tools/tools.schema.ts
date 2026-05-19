import { z } from "zod";

export const getToolsQuerySchema = z.object({
  search: z
    .string()
    .optional()
    .describe("Search term to filter tools by name or vendor"),
  status: z
    .enum(["active", "deprecated", "trial"])
    .optional()
    .describe("Filter tools by their status"),
  category_id: z.coerce
    .number()
    .optional()
    .describe("Filter tools by category ID"),
  page: z.coerce
    .number()
    .optional()
    .default(1)
    .describe("Page number for pagination"),
  limit: z.coerce
    .number()
    .min(1)
    .max(100)
    .default(10)
    .describe("Number of items per page for pagination"),
  sortBy: z
    .enum(["monthly_cost", "name", "created_at"])
    .optional()
    .default("name")
    .describe("Field to sort by"),
  sortOrder: z
    .enum(["asc", "desc"])
    .optional()
    .default("asc")
    .describe("Sort order (ascending or descending)"),
});

export const getToolsResponseSchema = z.object({
  data: z.array(
    z.object({
      id: z.number(),
      name: z.string(),
      description: z.string().nullable(),
      vendor: z.string().nullable(),
      category: z.string().nullable(),
      monthly_cost: z.number(),
      status: z.string(),
      website_url: z.url().nullable(),
      active_users_count: z.number(),
      created_at: z.date().nullable(),
    }),
  ),
  total: z.number(),
  filtered: z.number(),
  filters_applied: z.object({
    search: z.string().optional(),
    status: z.enum(["active", "deprecated", "trial"]).optional(),
    category_id: z.number().optional(),
  }),
});

export type GetToolsQuery = z.infer<typeof getToolsQuerySchema>;

export const getToolByIdQuerySchema = z.object({
  id: z.coerce.number().describe("ID of the tool to retrieve"),
});

export const getToolResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  vendor: z.string().nullable(),
  website_url: z.url().nullable(),
  category: z.string(),
  monthly_cost: z.number(),
  owner_department: z.enum([
    "Engineering",
    "Sales",
    "Marketing",
    "HR",
    "Finance",
    "Operations",
    "Design",
  ]),
  status: z.string().nullable(),
  active_users_count: z.number(),
  total_monthly_cost: z.number(),
  created_at: z.date().nullable(),
  updated_at: z.date().nullable(),
  usage_metrics: z.object({
    last_30_days: z.object({
      total_sessions: z.number(),
      avg_session_minutes: z.number(),
    }),
  }),
});

export type GetToolByIdQuery = z.infer<typeof getToolByIdQuerySchema>;

const toolBaseSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().optional(),
  vendor: z.string().min(1).max(100),
  website_url: z.url().optional(),
  category_id: z.coerce.number(),
  monthly_cost: z.coerce.number().nonnegative().multipleOf(0.01),
  owner_department: z.enum(["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations", "Design"]),
});

export const postToolBodySchema = toolBaseSchema;

export const postToolResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  vendor: z.string().nullable(),
  website_url: z.url().nullable(),
  category: z.string().nullable(),
  monthly_cost: z.number(),
  owner_department: z.enum([
    "Engineering",
    "Sales",
    "Marketing",
    "HR",
    "Finance",
    "Operations",
    "Design",
  ]),
  status: z.string(),
  active_users_count: z.number(),
  created_at: z.date().nullable(),
  updated_at: z.date().nullable(),
});

export type PostToolBody = z.infer<typeof postToolBodySchema>;

export const putToolBodySchema = toolBaseSchema.extend({
  status: z.enum(["active", "deprecated", "trial"])
}).partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field must be provided" }
);

export const putToolResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  vendor: z.string().nullable(),
  website_url: z.url(),
  category: z.string().nullable(),
  monthly_cost: z.number(),
  owner_department: z.enum([
    "Engineering",
    "Sales",
    "Marketing",
    "HR",
    "Finance",
    "Operations",
    "Design",
  ]),
  status: z.string(),
  active_users_count: z.number(),
  created_at: z.date(),
  updated_at: z.date(),
});

export type PutToolBody = z.infer<typeof putToolBodySchema>;  
