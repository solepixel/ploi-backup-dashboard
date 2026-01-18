<script lang="ts">
  import { Card } from 'flowbite-svelte';
  import { Chart } from 'chart.js/auto';
  import { onMount, onDestroy } from 'svelte';
  import { backups } from '../stores/backups';
  import type { Backup } from '../api';

  let canvasElement: HTMLCanvasElement;
  let chart: Chart | null = null;

  function formatTime(date: string | null): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  $: {
    if (canvasElement && $backups.length > 0) {
      updateChart();
    }
  }

  function updateChart() {
    if (!canvasElement) return;

    const backupData = $backups.slice(0, 20); // Limit to 20 for readability

    const ctx = canvasElement.getContext('2d');
    if (!ctx) return;

    if (chart) {
      chart.destroy();
    }

    // Prepare data for timeline
    const labels = backupData.map((b: Backup) => b.site.root_domain);
    const lastBackupTimes = backupData.map((b: Backup) => {
      if (!b.last_backup_at) return null;
      return new Date(b.last_backup_at).getTime();
    });
    const nextBackupTimes = backupData.map((b: Backup) => {
      if (!b.next_backup_at) return null;
      return new Date(b.next_backup_at).getTime();
    });

    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const weekAhead = now + 7 * 24 * 60 * 60 * 1000;

    chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Last Backup',
            data: lastBackupTimes.map((t: number | null) => t ? (t - weekAgo) / (1000 * 60 * 60) : null),
            backgroundColor: 'rgba(59, 130, 246, 0.5)',
            borderColor: 'rgba(59, 130, 246, 1)',
            borderWidth: 1,
          },
          {
            label: 'Next Backup',
            data: nextBackupTimes.map((t: number | null) => t ? (t - weekAgo) / (1000 * 60 * 60) : null),
            backgroundColor: 'rgba(34, 197, 94, 0.5)',
            borderColor: 'rgba(34, 197, 94, 1)',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Backup Timeline (Past 7 Days / Next 7 Days)',
          },
          legend: {
            display: true,
          },
        },
        scales: {
          x: {
            stacked: false,
          },
          y: {
            type: 'linear',
            title: {
              display: true,
              text: 'Hours from 7 days ago',
            },
          },
        },
      },
    });
  }

  onMount(() => {
    if (canvasElement && $backups.length > 0) {
      updateChart();
    }
  });

  onDestroy(() => {
    if (chart) {
      chart.destroy();
    }
  });
</script>

<Card>
  <div class="p-4">
    <h3 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Backup Schedule Timeline</h3>
    <div class="relative h-64">
      <canvas bind:this={canvasElement}></canvas>
    </div>
  </div>
</Card>
