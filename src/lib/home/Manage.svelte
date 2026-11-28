<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { beforeNavigate, goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { currentProject, loadProject } from '$lib/stores/project';
  import { localStore, storageErrorMessage } from '$lib/services/datastore';
  import {
    initAutoSave,
    markClean,
    autoSave,
    manualSave,
    saveState,
    saveError,
  } from '$lib/stores/saveStatus';
  import Inventory from './Inventory.svelte';
  import Budget from './Budget.svelte';
  import { downloadProjectJSON } from '$lib/utils/projectBackup';
  let { mode = 'inventory' }: { mode?: string } = $props();
  let ready = $state(false),
    error = $state('');
  let stop: (() => void) | undefined;
  let alive = true;
  onMount(() => {
    void (async () => {
      try {
        const id = new URL(location.href).searchParams.get('id');
        if (!id) throw new Error('請先開啟住宅專案。');
        const p = await localStore.load(id);
        if (!p) throw new Error('找不到專案。');
        if (!alive) return;
        loadProject(p);
        markClean();
        stop = initAutoSave();
        ready = true;
      } catch (e) {
        error = storageErrorMessage(e);
      }
    })();
  });
  onDestroy(() => {
    alive = false;
    stop?.();
  });
  beforeNavigate(({ cancel }) => {
    if (ready && $saveState !== 'saved') {
      cancel();
      error = '正在儲存變更；請稍後再切換頁面，或按「儲存專案」。';
      void autoSave();
    }
  });
  async function navigate(path: string) {
    if (await autoSave()) await goto(resolve(path as '/'));
  }
</script>

<svelte:window
  onbeforeunload={(e) => {
    if (ready && $saveState !== 'saved') {
      e.preventDefault();
      e.returnValue = '';
    }
  }}
/>
<div class="hd-shell">
  <header class="hd-header">
    <div>
      <a href={resolve('/')}>Home Designer</a>
      <h1>{$currentProject?.name ?? '住宅管理'}</h1>
    </div>
    <div class="hd-actions">
      <button onclick={() => navigate(`/editor?id=${$currentProject?.id}`)}>
        返回 2D／3D 編輯
      </button><button onclick={() => manualSave()}>儲存專案</button><button
        onclick={() => $currentProject && downloadProjectJSON($currentProject)}
      >
        JSON 完整備份
      </button><span role="status">
        {$saveState === 'saved' ? '已儲存' : $saveState === 'saving' ? '儲存中…' : '尚未儲存'}
      </span>
    </div>
  </header>
  {#if error || $saveError}<p class="hd-error" role="alert">{error || $saveError}</p>{/if}
  {#if ready}<nav class="hd-tabs" aria-label="住宅管理">
      <button onclick={() => navigate(`/inventory?id=${$currentProject?.id}`)}>
        家具清單
      </button><button onclick={() => navigate(`/budget?id=${$currentProject?.id}`)}>
        裝潢預算
      </button>
    </nav>
    {#if mode === 'budget'}<Budget />{:else}<Inventory />{/if}{:else}<p>
      {error ? '請由首頁開啟專案後再試。' : '載入中…'}
    </p>{/if}
</div>
