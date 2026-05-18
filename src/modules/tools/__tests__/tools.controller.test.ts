import { describe, it, expect, vi, beforeEach } from "vitest";
import { buildApp } from "../../../app.js";

const mockGetAllTools = vi.fn();
const mockGetToolById = vi.fn();

vi.mock("../tools.service.js", () => {
  return {
    ToolsService: vi.fn().mockImplementation(() => ({
      getAllTools: mockGetAllTools,
      getToolById: mockGetToolById,
    })),
  };
});

// Données de test
const mockToolsList = {
  data: [
    {
      id: 1,
      name: "GitHub",
      description: "Version control",
      vendor: "Microsoft",
      website_url: "https://github.com",
      category: "Development",
      monthly_cost: 10,
      owner_department: "Engineering",
      status: "active",
      active_users_count: 5,
      category_id: 1,
      created_at: new Date(),
      updated_at: new Date(),
      categories: {
        id: 1,
        name: "Development",
        description: null,
        color_hex: "#6366f1",
        created_at: new Date(),
      },
    },
  ],
  total: 1,
  filtered: 1,
  filters_applied: {
    search: undefined,
    status: undefined,
    category_id: undefined,
  },
};

const mockToolDetail = {
  id: 1,
  name: "GitHub",
  description: "Version control",
  vendor: "Microsoft",
  website_url: "https://github.com",
  category: "Development",
  monthly_cost: 10,
  owner_department: "Engineering",
  status: "active",
  active_users_count: 5,
  total_monthly_cost: 49.5,
  created_at: new Date(),
  updated_at: new Date(),
  usage_metrics: {
    last_30_days: {
      total_sessions: 10,
      avg_session_minutes: 45,
    },
  },
};

describe("Tools Integration", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp();
    vi.clearAllMocks();
  });

  // ---- GET /api/tools/ -------------------------------------------

  describe("GET /api/tools/", () => {
    it("retourne 200 avec la liste des tools", async () => {
      mockGetAllTools.mockResolvedValue(mockToolsList);

      const response = await app.inject({
        method: "GET",
        url: "/api/tools/?page=1&limit=10&sortBy=name&sortOrder=asc",
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.data).toHaveLength(1);
      expect(body.total).toBe(1);
    });

    it("retourne 200 avec filtre status", async () => {
      mockGetAllTools.mockResolvedValue(mockToolsList);

      const response = await app.inject({
        method: "GET",
        url: "/api/tools/?status=active",
      });

      expect(response.statusCode).toBe(200);
    });

    it("retourne 200 avec filtre search", async () => {
      mockGetAllTools.mockResolvedValue(mockToolsList);

      const response = await app.inject({
        method: "GET",
        url: "/api/tools/?search=github",
      });

      expect(response.statusCode).toBe(200);
    });

    it("retourne 400 si sortOrder est invalide", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/tools/?sortOrder=invalid",
      });

      expect(response.statusCode).toBe(400);
    });

    it("retourne 400 si sortBy est invalide", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/tools/?sortBy=invalid",
      });

      expect(response.statusCode).toBe(400);
    });
  });

  // ---- GET /api/tools/:id -----------------------------------

  describe("GET /api/tools/:id", () => {
    it("retourne 200 avec le détail du tool", async () => {
      mockGetToolById.mockResolvedValue(mockToolDetail);

      const response = await app.inject({
        method: "GET",
        url: "/api/tools/1",
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.id).toBe(1);
      expect(body.name).toBe("GitHub");
      expect(body.usage_metrics).toBeDefined();
    });

    it("retourne 404 si tool inexistant", async () => {
      mockGetToolById.mockResolvedValue(null);

      const response = await app.inject({
        method: "GET",
        url: "/api/tools/999",
      });

      expect(response.statusCode).toBe(404);
    });

    it("retourne 400 si id n'est pas un nombre", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/api/tools/abc",
      });

      expect(response.statusCode).toBe(400);
    });
  });
});
