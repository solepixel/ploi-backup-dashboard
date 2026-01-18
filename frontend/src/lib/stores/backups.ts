import { writable } from 'svelte/store';
import type { Backup, BackupStats } from '../api';

export const backups = writable<Backup[]>([]);
export const stats = writable<BackupStats | null>(null);
export const loading = writable<boolean>(false);
export const error = writable<string | null>(null);
export const currentPage = writable<number>(1);
export const perPage = writable<number>(50);
export const totalPages = writable<number>(1);
export const totalItems = writable<number>(0);
