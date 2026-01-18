<script lang="ts">
  import { Table } from '@flowbite-svelte-plugins/datatable';
  import { Button } from 'flowbite-svelte';
  import { backups } from '../stores/backups';
  import type { Backup } from '../api';
  import EditBackupModal from './EditBackupModal.svelte';
  import type { DataTable } from 'simple-datatables';

  let selectedBackup: Backup | null = null;
  let modalOpen = false;
  let tableInstance: DataTable | null = null;

  function formatDate(date: string | null): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  function handleEdit(backup: Backup) {
    selectedBackup = backup;
    modalOpen = true;
  }

  function handleModalSave() {
    // Refresh data will be handled by parent component
    modalOpen = false;
  }

  // Transform backups for DataTable with backup ID mapping
  const backupIdMap = new Map<number, Backup>();

  $: {
    backupIdMap.clear();
    $backups.forEach((backup: Backup) => {
      backupIdMap.set(backup.id, backup);
    });
  }

  $: tableData = $backups.map((backup: Backup) => [
    backup.site.root_domain,
    formatDate(backup.last_backup_at),
    formatDate(backup.next_backup_at),
    backup.interval_display || String(backup.interval),
    String(backup.keep_backup_amount),
    backup.active === 1 ? 'Active' : 'Inactive',
    `<button class="edit-btn" data-backup-id="${backup.id}">Edit</button>`,
  ]);

  const headers = ['Domain', 'Last Backup', 'Next Backup', 'Frequency', 'Keep', 'Status', 'Actions'];

  function handleInitComplete(dataTable: DataTable) {
    tableInstance = dataTable;

    // Use event delegation on the table container
    const tableContainer = dataTable.table?.parentElement;
    if (tableContainer) {
      tableContainer.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.classList.contains('edit-btn')) {
          const backupId = parseInt(target.getAttribute('data-backup-id') || '0');
          const backup = backupIdMap.get(backupId);
          if (backup) {
            handleEdit(backup);
          }
        }
      });
    }
  }
</script>

<div class="mb-4">
  <Table
    items={tableData}
    headers={headers}
    dataTableOptions={{
      perPageSelect: [25, 50, 100, ['All', -1]],
      perPage: 50,
    }}
    onInitComplete={handleInitComplete}
  />
</div>

<EditBackupModal backup={selectedBackup} bind:open={modalOpen} onSave={handleModalSave} />

<style>
  :global(.edit-btn) {
    @apply px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 cursor-pointer;
  }
</style>
