const API_BASE = 'http://localhost:3001/api';

export interface Backup {
  id: number;
  status: string;
  label: string;
  type: string;
  type_human: string;
  path: string;
  interval: string | number;
  keep_backup_amount: number;
  active: number;
  site: {
    id: number;
    root_domain: string;
  };
  last_backup_at: string | null;
  next_backup_at: string | null;
  interval_display?: string;
  stats?: {
    successCount: number;
    failCount: number;
    totalCount: number;
    successRate: number;
    failRate: number;
    averageDuration?: number;
  };
}

export interface BackupStats {
  total: number;
  active: number;
  successRate: number;
  failRate: number;
  averageDuration?: number;
  currentlyRunning: number;
}

export interface BackupUpdateData {
  interval?: string | number;
  keep_backup_amount?: number;
  path?: string;
  custom_name?: string;
}

interface ApiResponse<T> {
  data: T;
  links?: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: response.statusText }));
    throw new Error(error.error || 'API request failed');
  }

  return response.json();
}

export async function listBackups(page: number = 1, perPage: number = 50): Promise<ApiResponse<Backup[]>> {
  return request<ApiResponse<Backup[]>>(`/backups?page=${page}&per_page=${perPage}`);
}

export async function getBackup(id: number): Promise<ApiResponse<Backup>> {
  return request<ApiResponse<Backup>>(`/backups/${id}`);
}

export async function updateBackup(id: number, data: BackupUpdateData): Promise<ApiResponse<Backup>> {
  return request<ApiResponse<Backup>>(`/backups/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function runBackup(id: number): Promise<any> {
  return request(`/backups/${id}/run`, {
    method: 'POST',
  });
}

export async function deleteBackup(id: number): Promise<any> {
  return request(`/backups/${id}`, {
    method: 'DELETE',
  });
}

export async function getBackupStats(): Promise<BackupStats> {
  return request<BackupStats>('/backups/stats');
}
