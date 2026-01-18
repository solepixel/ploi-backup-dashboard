<script lang="ts">
  import { Card } from 'flowbite-svelte';
  import { stats } from '../stores/backups';

  $: currentStats = $stats;
</script>

<div class="grid grid-cols-1 gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-5">
  <Card>
    <div class="flex items-center">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Total Backups</p>
        <p class="text-2xl font-bold text-gray-900 dark:text-white">
          {currentStats?.total ?? 0}
        </p>
      </div>
    </div>
  </Card>

  <Card>
    <div class="flex items-center">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Active</p>
        <p class="text-2xl font-bold text-gray-900 dark:text-white">
          {currentStats?.active ?? 0}
        </p>
      </div>
    </div>
  </Card>

  <Card>
    <div class="flex items-center">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Success Rate</p>
        <p class="text-2xl font-bold text-green-600 dark:text-green-400">
          {currentStats?.successRate ? currentStats.successRate.toFixed(1) : '0'}%
        </p>
      </div>
    </div>
  </Card>

  <Card>
    <div class="flex items-center">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Fail Rate</p>
        <p class="text-2xl font-bold text-red-600 dark:text-red-400">
          {currentStats?.failRate ? currentStats.failRate.toFixed(1) : '0'}%
        </p>
      </div>
    </div>
  </Card>

  <Card>
    <div class="flex items-center">
      <div class="flex-1">
        <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Running</p>
        <p class="text-2xl font-bold text-blue-600 dark:text-blue-400">
          {currentStats?.currentlyRunning ?? 0}
        </p>
      </div>
    </div>
  </Card>
</div>
