<script lang="ts">
  import { onMount } from 'svelte';
  import { backups, stats, loading, error, currentPage, perPage, totalPages, totalItems } from '../lib/stores/backups';
  import { listBackups, getBackupStats } from '../lib/api';
  import StatsCards from '../lib/components/StatsCards.svelte';
  import BackupChart from '../lib/components/BackupChart.svelte';
  import BackupTable from '../lib/components/BackupTable.svelte';

  let refreshInterval: number | null = null;

  async function loadData() {
    loading.set(true);
    error.set(null);

    try {
      const [backupsResponse, statsData] = await Promise.all([
        listBackups($currentPage, $perPage),
        getBackupStats(),
      ]);

      backups.set(backupsResponse.data);
      stats.set(statsData);

      if (backupsResponse.meta) {
        totalPages.set(backupsResponse.meta.last_page);
        totalItems.set(backupsResponse.meta.total);
      }
    } catch (err: any) {
      error.set(err.message || 'Failed to load backup data');
      console.error('Error loading data:', err);
    } finally {
      loading.set(false);
    }
  }

  function handleRefresh() {
    loadData();
  }

  onMount(() => {
    loadData();

    // Refresh every 60 seconds
    refreshInterval = window.setInterval(() => {
      loadData();
    }, 60000);

    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  });
</script>

<svelte:head>
  <title>Ploi Backup Dashboard</title>
</svelte:head>

<div class="container mx-auto px-4 py-8">
  <div class="mb-6">
    <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
      Ploi Backup Dashboard
    </h1>
    <p class="text-gray-600 dark:text-gray-400">
      Manage and monitor your server backups
    </p>
  </div>

  {#if $error}
    <div class="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-red-900/50 dark:text-red-400">
      Error: {$error}
    </div>
  {/if}

  {#if $loading && $backups.length === 0}
    <div class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  {:else}
    <StatsCards />
    <div class="mb-6">
      <BackupChart />
    </div>
    <div>
      <BackupTable />
    </div>
  {/if}
</div>
