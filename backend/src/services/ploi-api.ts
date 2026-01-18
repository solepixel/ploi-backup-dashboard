import config from '../config/config';
import { PloiBackup, PloiApiResponse, BackupUpdateData } from '../types';

const PLOI_API_BASE = 'https://ploi.io/api';

class PloiApiClient {
  private baseUrl: string;
  private apiToken: string;

  constructor() {
    this.baseUrl = PLOI_API_BASE;
    this.apiToken = config.ploiApiToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ploi API error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  async listBackups(page: number = 1, perPage: number = 50): Promise<PloiApiResponse<PloiBackup[]>> {
    return this.request<PloiApiResponse<PloiBackup[]>>(
      `/backups/file?page=${page}&per_page=${perPage}`
    );
  }

  async getBackup(id: number): Promise<PloiApiResponse<PloiBackup>> {
    return this.request<PloiApiResponse<PloiBackup>>(
      `/backups/file/${id}`
    );
  }

  async updateBackup(id: number, data: BackupUpdateData): Promise<PloiApiResponse<PloiBackup>> {
    return this.request<PloiApiResponse<PloiBackup>>(
      `/backups/file/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
      }
    );
  }

  async runBackup(id: number): Promise<any> {
    return this.request<any>(
      `/backups/file/${id}/run`,
      {
        method: 'POST',
      }
    );
  }

  async deleteBackup(id: number): Promise<any> {
    return this.request<any>(
      `/backups/file/${id}`,
      {
        method: 'DELETE',
      }
    );
  }
}

export default new PloiApiClient();
