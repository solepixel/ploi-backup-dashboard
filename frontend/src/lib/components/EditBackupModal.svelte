<script lang="ts">
  import { Modal, Button, Input, Select, Label } from 'flowbite-svelte';
  import { updateBackup } from '../api';
  import type { Backup, BackupUpdateData } from '../api';

  export let backup: Backup | null = null;
  export let open = false;
  export let onSave: (() => void) | null = null;

  let interval = '';
  let keepBackupAmount = 6;
  let path = '';
  let customName = '';
  let scheduleOffset = '';
  let saving = false;
  let error: string | null = null;

  $: {
    if (backup) {
      interval = String(backup.interval);
      keepBackupAmount = backup.keep_backup_amount;
      path = backup.path;
      customName = backup.label || '';
      scheduleOffset = '';
      error = null;
    }
  }

  const intervalOptions = [
    { value: '0', label: 'Nightly' },
    { value: '1440', label: 'Daily' },
    { value: '10080', label: 'Weekly' },
    { value: '43200', label: 'Monthly' },
  ];

  async function handleSave() {
    if (!backup) return;

    error = null;
    saving = true;

    try {
      const updateData: BackupUpdateData = {
        interval: interval === '0' ? 0 : parseInt(interval, 10),
        keep_backup_amount: keepBackupAmount,
        path: path || undefined,
        custom_name: customName || undefined,
      };

      await updateBackup(backup.id, updateData);

      if (onSave) {
        onSave();
      }

      open = false;
    } catch (err: any) {
      error = err.message || 'Failed to update backup';
    } finally {
      saving = false;
    }
  }

  function handleClose() {
    open = false;
    error = null;
  }
</script>

{#if backup}
  <Modal bind:open title="Edit Backup Configuration" on:close={handleClose}>
    <div class="space-y-4">
      {#if error}
        <div class="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-red-900/50 dark:text-red-400">
          {error}
        </div>
      {/if}

      <div>
        <Label for="site">Site Domain</Label>
        <Input id="site" value={backup.site.root_domain} disabled />
      </div>

      <div>
        <Label for="interval">Backup Frequency</Label>
        <Select id="interval" bind:value={interval}>
          {#each intervalOptions as option}
            <option value={option.value}>{option.label}</option>
          {/each}
          <option value="">Custom (minutes)</option>
        </Select>
        {#if interval === ''}
          <Input
            type="number"
            placeholder="Enter interval in minutes"
            bind:value={interval}
            class="mt-2"
          />
        {/if}
      </div>

      <div>
        <Label for="keep">Keep Backups</Label>
        <Input
          id="keep"
          type="number"
          bind:value={keepBackupAmount}
          min="1"
          max="100"
        />
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Number of backups to keep before deletion
        </p>
      </div>

      <div>
        <Label for="path">Backup Path</Label>
        <Input id="path" bind:value={path} />
      </div>

      <div>
        <Label for="customName">Custom Label</Label>
        <Input id="customName" bind:value={customName} />
      </div>

      <div>
        <Label for="scheduleOffset">Schedule Offset (Future Enhancement)</Label>
        <Input
          id="scheduleOffset"
          bind:value={scheduleOffset}
          placeholder="e.g., 02:00 (HH:MM)"
          disabled
        />
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Note: Time-of-day scheduling requires API support. For now, use interval-based scheduling.
        </p>
      </div>
    </div>

    <div slot="footer" class="flex justify-end space-x-2">
      <Button color="gray" on:click={handleClose} disabled={saving}>Cancel</Button>
      <Button on:click={handleSave} disabled={saving}>
        {saving ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  </Modal>
{/if}
