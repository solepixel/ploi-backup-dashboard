import { Router, Request, Response } from 'express';
import ploiApi from '../services/ploi-api';
import historyService from '../services/history-service';
import { BackupStats, PloiBackup } from '../types';

const router = Router();

// Helper function to calculate next backup time
function calculateNextBackup(backup: PloiBackup): string | null {
  if (backup.next_backup_at) {
    return backup.next_backup_at;
  }

  if (!backup.last_backup_at) {
    return null;
  }

  const lastBackup = new Date(backup.last_backup_at);
  const interval = typeof backup.interval === 'string'
    ? parseInt(backup.interval, 10)
    : backup.interval;

  if (isNaN(interval) || interval === 0) {
    return null;
  }

  const nextBackup = new Date(lastBackup.getTime() + interval * 60 * 1000);
  return nextBackup.toISOString();
}

// Helper function to format interval
function formatInterval(interval: string | number): string {
  const intervalNum = typeof interval === 'string' ? parseInt(interval, 10) : interval;

  if (intervalNum === 0) return 'Nightly';
  if (intervalNum === 1440) return 'Daily';
  if (intervalNum === 10080) return 'Weekly';
  if (intervalNum === 43200) return 'Monthly';

  if (intervalNum < 60) return `Every ${intervalNum} minutes`;
  if (intervalNum < 1440) return `Every ${Math.floor(intervalNum / 60)} hours`;

  return `Every ${Math.floor(intervalNum / 1440)} days`;
}

// GET /api/backups - List all backups
router.get('/', async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const perPage = parseInt(req.query.per_page as string) || 50;

    const response = await ploiApi.listBackups(page, perPage);

    // Enrich backups with calculated fields
    const enrichedBackups = response.data.map(backup => ({
      ...backup,
      next_backup_at: calculateNextBackup(backup),
      interval_display: formatInterval(backup.interval),
      stats: historyService.getBackupStats(backup.id),
    }));

    res.json({
      ...response,
      data: enrichedBackups,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/backups/stats - Aggregated stats
router.get('/stats', async (req: Request, res: Response) => {
  try {
    const response = await ploiApi.listBackups(1, 1000); // Get all for stats
    const backups = response.data;

    let totalSuccess = 0;
    let totalFail = 0;
    let totalRuns = 0;
    const activeCount = backups.filter(b => b.active === 1).length;

    backups.forEach(backup => {
      const stats = historyService.getBackupStats(backup.id);
      totalSuccess += stats.successCount;
      totalFail += stats.failCount;
      totalRuns += stats.totalCount;
    });

    const stats: BackupStats = {
      total: backups.length,
      active: activeCount,
      successRate: totalRuns > 0 ? (totalSuccess / totalRuns) * 100 : 0,
      failRate: totalRuns > 0 ? (totalFail / totalRuns) * 100 : 0,
      currentlyRunning: 0, // Would need to track running state separately
    };

    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/backups/:id - Get single backup
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const response = await ploiApi.getBackup(id);

    const backup = response.data;
    const enrichedBackup = {
      ...backup,
      next_backup_at: calculateNextBackup(backup),
      interval_display: formatInterval(backup.interval),
      stats: historyService.getBackupStats(backup.id),
    };

    res.json({
      ...response,
      data: enrichedBackup,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/backups/:id - Update backup
router.patch('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const updateData = req.body;

    const response = await ploiApi.updateBackup(id, updateData);

    const backup = response.data;
    const enrichedBackup = {
      ...backup,
      next_backup_at: calculateNextBackup(backup),
      interval_display: formatInterval(backup.interval),
      stats: historyService.getBackupStats(backup.id),
    };

    res.json({
      ...response,
      data: enrichedBackup,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/backups/:id/run - Run backup
router.post('/:id/run', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);

    // Record that backup started
    historyService.recordBackupRun(id, 'running');

    const response = await ploiApi.runBackup(id);

    // In a real implementation, you'd poll for completion
    // For now, we'll assume success after a delay
    setTimeout(() => {
      historyService.recordBackupRun(id, 'success');
    }, 5000);

    res.json(response);
  } catch (error: any) {
    const id = parseInt(req.params.id);
    historyService.recordBackupRun(id, 'fail');
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/backups/:id - Delete backup
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const response = await ploiApi.deleteBackup(id);
    res.json(response);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
