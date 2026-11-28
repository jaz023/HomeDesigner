<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { get } from 'svelte/store';
  import { modalDialog } from '$lib/utils/modalDialog';
  import { captureMain3DPNG } from '$lib/utils/captureMain3D';
  import { exportAsPNG } from '$lib/utils/export';
  import { exportDesignReport } from './report';
  import { currentProject, viewMode } from '$lib/stores/project';
  import { autoSave } from '$lib/stores/saveStatus';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  async function manage(path: string) {
    if ($currentProject && (await autoSave()))
      await goto(resolve(`${path}?id=${encodeURIComponent($currentProject.id)}` as '/'));
  }
  import { locale } from '$lib/i18n';
  import { projectAreas, sumNet, areaLabel } from './areas';
  let busy = $state(false),
    reportError = $state('');
  const lifetime = new AbortController();
  onDestroy(() => lifetime.abort());
  async function report() {
    if (busy || !$currentProject) return;
    busy = true;
    reportError = '';
    const oldMode = get(viewMode);
    const project = structuredClone(get(currentProject)!);
    try {
      let plan: Blob | undefined;
      await exportAsPNG(null, project, undefined, (blob) => {
        plan = blob;
      });
      if (!plan) throw new Error('請先繪製格局。');
      viewMode.set('3d');
      const preview = await captureMain3DPNG(lifetime.signal);
      if (lifetime.signal.aborted) return;
      await exportDesignReport(project, plan, preview);
    } catch (e) {
      reportError = e instanceof Error ? e.message : String(e);
    } finally {
      if (!lifetime.signal.aborted) viewMode.set(oldMode);
      busy = false;
    }
  }
  let fullScreen = $state(false),
    screenError = $state('');
  onMount(() => {
    const update = () => {
      fullScreen = !!document.fullscreenElement;
    };
    update();
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  });
  async function toggleFullScreen() {
    screenError = '';
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen)
        await document.documentElement.requestFullscreen();
      else screenError = '此瀏覽器不支援全螢幕 API，可使用瀏覽器的全螢幕功能。';
    } catch {
      screenError = '無法切換全螢幕，請使用瀏覽器的全螢幕功能。';
    }
  }
  let rows = $derived($currentProject ? projectAreas($currentProject) : []);
</script>

<div class="home-tools">
  <strong>Home Designer <small>V1.0</small></strong>
  <span>{$locale === 'zh-TW' ? '2D 設計 · 3D 預覽' : 'Design in 2D · Preview in 3D'}</span>
  <span>
    {areaLabel(sumNet(rows.filter((r) => r.category === 'indoor')))} <small>室內淨面積</small>
  </span>
  <button onclick={() => manage('/inventory')}>家具清單</button>
  <button onclick={() => manage('/budget')}>裝潢預算</button>
  <button onclick={toggleFullScreen}>{fullScreen ? '離開全螢幕' : '全螢幕'}</button>
  <button onclick={report} disabled={busy}>設計報告 PDF</button>
  <button onclick={() => viewMode.set($viewMode === '2d' ? '3d' : '2d')}>
    {$viewMode === '2d' ? '3D 預覽' : '2D 編輯'}
  </button>
</div>
{#if busy}<dialog use:modalDialog aria-label="產生設計報告" class="p-8 rounded-xl">
    <p>正在本機準備 2D／3D 設計報告…</p>
    <p>請稍候，住宅資料不會上傳。</p>
  </dialog>{/if}
{#if screenError}<p role="status" class="p-3">{screenError}</p>{/if}
{#if reportError}<p role="alert" class="bg-red-50 text-red-700 p-3">
    報告未完成：{reportError}。請重開 3D 預覽後再試。
  </p>{/if}

<style>
  .home-tools {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
    padding: 0.45rem 1rem;
    background: #e7e9df;
    color: #384737;
    font-size: 0.875rem;
    border-bottom: 1px solid #cfd4c6;
  }
  small {
    opacity: 0.7;
  }
  button {
    margin-left: auto;
    border: 1px solid #8c9b84;
    padding: 0.35rem 0.8rem;
    border-radius: 0.5rem;
    background: #fffdf6;
    color: #384737;
  }
  :global(html.dark) .home-tools {
    background: #30382e;
    color: #edf0e8;
  }
  @media (max-width: 700px) {
    .home-tools span:nth-of-type(2) {
      display: none;
    }
    .home-tools {
      gap: 0.4rem;
    }
  }
</style>
