export interface PloiBackup {
  id: number;
  status: string;
  label: string;
  type: string;
  type_human: string;
  path: string;
  remote_path: string;
  locations: any;
  interval: string | number;
  table_exclusions: any;
  keep_backup_amount: number;
  active: number;
  server_id: number | null;
  site: {
    id: number;
    root_domain: string;
  };
  last_backup_at: string | null;
  created_at: string;
  next_backup_at?: string | null;
}

export interface PloiApiResponse<T> {
  data: T;
  links?: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
  meta?: {
    current_page: number;
    from: number;
    last_page: number;
    links: Array<{
      url: string | null;
      label: string;
      active: boolean;
    }>;
    path: string;
    per_page: number;
    to: number;
    total: number;
  };
}

export interface BackupUpdateData {
  interval?: string | number;
  keep_backup_amount?: number;
  path?: string;
  custom_name?: string;
  deleted_on_fail?: boolean;
  compression?: string;
  excluded?: string[];
}

export interface BackupStats {
  total: number;
  active: number;
  successRate: number;
  failRate: number;
  averageDuration?: number;
  currentlyRunning: number;
}
