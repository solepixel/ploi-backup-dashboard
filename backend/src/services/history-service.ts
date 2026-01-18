// Simple in-memory history service for tracking backup runs
// Can be extended to use SQLite or JSON file storage later

interface BackupHistoryEntry {
  backupId: number;
  timestamp: Date;
  durationMs?: number;
  status: 'success' | 'fail' | 'running';
}

class HistoryService {
  private history: Map<number, BackupHistoryEntry[]> = new Map();

  recordBackupRun(backupId: number, status: 'success' | 'fail' | 'running', durationMs?: number): void {
    if (!this.history.has(backupId)) {
      this.history.set(backupId, []);
    }

    const entries = this.history.get(backupId)!;
    entries.push({
      backupId,
      timestamp: new Date(),
      durationMs,
      status,
    });

    // Keep only last 100 entries per backup
    if (entries.length > 100) {
      entries.shift();
    }
  }

  getBackupHistory(backupId: number): BackupHistoryEntry[] {
    return this.history.get(backupId) || [];
  }

  getBackupStats(backupId: number): {
    successCount: number;
    failCount: number;
    totalCount: number;
    successRate: number;
    failRate: number;
    averageDuration?: number;
  } {
    const entries = this.getBackupHistory(backupId);

    const successCount = entries.filter(e => e.status === 'success').length;
    const failCount = entries.filter(e => e.status === 'fail').length;
    const totalCount = entries.length;

    const successRate = totalCount > 0 ? (successCount / totalCount) * 100 : 0;
    const failRate = totalCount > 0 ? (failCount / totalCount) * 100 : 0;

    const durations = entries.filter(e => e.durationMs).map(e => e.durationMs!);
    const averageDuration = durations.length > 0
      ? durations.reduce((a, b) => a + b, 0) / durations.length
      : undefined;

    return {
      successCount,
      failCount,
      totalCount,
      successRate,
      failRate,
      averageDuration,
    };
  }
}

export default new HistoryService();
