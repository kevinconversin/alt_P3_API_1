import { describe, it, expect } from 'vitest';
import { prismaMock } from '../../../__mocks__/database.js';
import { ToolsService } from '../tools.service.js';

const toolsService = new ToolsService();

const mockCategory = {
  id: 1,
  name: 'Development',
  description: null,
  color_hex: '#6366f1',
  created_at: new Date()
};

const mockTool = {
  id: 1,
  name: 'GitHub',
  description: 'Version control',
  vendor: 'Microsoft',
  website_url: 'https://github.com',
  category_id: 1,
  monthly_cost: 10.00,
  active_users_count: 5,
  owner_department: 'Engineering' as const,
  status: 'active' as const,
  created_at: new Date(),
  updated_at: new Date(),
  categories: mockCategory
};

// ---- getAllTools ---------------------------------------------

describe('ToolsService.getAllTools', () => {

  describe('cas nominal', () => {
    it('retourne data, total et filtered', async () => {
      prismaMock.tools.findMany.mockResolvedValue([mockTool]);
      prismaMock.tools.count.mockResolvedValue(1);

      const result = await toolsService.getAllTools({ page: 1, limit: 10 });

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.filtered).toBe(1);
    });

    it('mappe category depuis categories.name', async () => {
      prismaMock.tools.findMany.mockResolvedValue([mockTool]);
      prismaMock.tools.count.mockResolvedValue(1);

      const result = await toolsService.getAllTools({});

      expect(result.data[0].category).toBe('Development');
    });

    it('retourne filters_applied avec les filtres passés', async () => {
      prismaMock.tools.findMany.mockResolvedValue([]);
      prismaMock.tools.count.mockResolvedValue(0);

      const result = await toolsService.getAllTools({ search: 'github', status: 'active' });

      expect(result.filters_applied.search).toBe('github');
      expect(result.filters_applied.status).toBe('active');
    });

    it('applique le filtre status dans le where', async () => {
      prismaMock.tools.findMany.mockResolvedValue([]);
      prismaMock.tools.count.mockResolvedValue(0);

      await toolsService.getAllTools({ status: 'active' });

      expect(prismaMock.tools.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ status: 'active' })
        })
      );
    });

    it('applique le filtre category_id dans le where', async () => {
      prismaMock.tools.findMany.mockResolvedValue([]);
      prismaMock.tools.count.mockResolvedValue(0);

      await toolsService.getAllTools({ category_id: 1 });

      expect(prismaMock.tools.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ category_id: 1 })
        })
      );
    });

    it('applique le filtre search sur name et vendor', async () => {
      prismaMock.tools.findMany.mockResolvedValue([]);
      prismaMock.tools.count.mockResolvedValue(0);

      await toolsService.getAllTools({ search: 'github' });

      expect(prismaMock.tools.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: [
              { name: { contains: 'github' } },
              { vendor: { contains: 'github' } }
            ]
          })
        })
      );
    });

    it('calcule correctement le skip selon la page', async () => {
      prismaMock.tools.findMany.mockResolvedValue([]);
      prismaMock.tools.count.mockResolvedValue(0);

      await toolsService.getAllTools({ page: 3, limit: 10 });

      expect(prismaMock.tools.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20 })
      );
    });

    it('retourne une liste vide si aucun outil', async () => {
      prismaMock.tools.findMany.mockResolvedValue([]);
      prismaMock.tools.count.mockResolvedValue(0);

      const result = await toolsService.getAllTools({});

      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(0);
      expect(result.filtered).toBe(0);
    });
  });
});

// ---- getToolById ---------------------------------------------

describe('ToolsService.getToolById', () => {

  const mockCostTracking = {
    id: 1,
    tool_id: 1,
    month_year: new Date(),
    total_monthly_cost: 49.50,
    active_users_count: 9,
    created_at: new Date()
  };

  const mockUsageLog = {
    id: 1,
    user_id: 1,
    tool_id: 1,
    session_date: new Date(),
    usage_minutes: 45,
    actions_count: 10,
    created_at: new Date()
  };

  const mockToolWithRelations = {
    ...mockTool,
    cost_tracking: [mockCostTracking],
    usage_logs: [mockUsageLog]
  };

  describe('cas nominal', () => {
    it('retourne le tool formaté avec ses métriques', async () => {
      prismaMock.tools.findUnique.mockResolvedValue(mockToolWithRelations as any);

      const result = await toolsService.getToolById(1);

      expect(result).not.toBeNull();
      expect(result!.id).toBe(1);
      expect(result!.name).toBe('GitHub');
      expect(result!.category).toBe('Development');
      expect(result!.monthly_cost).toBe(10);
      expect(result!.total_monthly_cost).toBe(49.5);
    });

    it('calcule correctement total_sessions', async () => {
      prismaMock.tools.findUnique.mockResolvedValue(mockToolWithRelations as any);

      const result = await toolsService.getToolById(1);

      expect(result!.usage_metrics.last_30_days.total_sessions).toBe(1);
    });

    it('calcule correctement avg_session_minutes', async () => {
      const logs = [
        { ...mockUsageLog, usage_minutes: 30 },
        { ...mockUsageLog, usage_minutes: 60 }
      ];
      prismaMock.tools.findUnique.mockResolvedValue({
        ...mockToolWithRelations,
        usage_logs: logs
      } as any);

      const result = await toolsService.getToolById(1);

      expect(result!.usage_metrics.last_30_days.avg_session_minutes).toBe(45);
    });

    it('retourne avg_session_minutes à 0 si aucun log', async () => {
      prismaMock.tools.findUnique.mockResolvedValue({
        ...mockToolWithRelations,
        usage_logs: []
      } as any);

      const result = await toolsService.getToolById(1);

      expect(result!.usage_metrics.last_30_days.avg_session_minutes).toBe(0);
      expect(result!.usage_metrics.last_30_days.total_sessions).toBe(0);
    });

    it('retourne total_monthly_cost à 0 si pas de cost_tracking', async () => {
      prismaMock.tools.findUnique.mockResolvedValue({
        ...mockToolWithRelations,
        cost_tracking: []
      } as any);

      const result = await toolsService.getToolById(1);

      expect(result!.total_monthly_cost).toBe(0);
    });
  });

  describe('cas erreur', () => {
    it('retourne null si tool inexistant', async () => {
      prismaMock.tools.findUnique.mockResolvedValue(null);

      const result = await toolsService.getToolById(999);

      expect(result).toBeNull();
    });
  });
});