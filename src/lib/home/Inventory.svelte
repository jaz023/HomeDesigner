<script lang="ts">
  import { currentProject } from '$lib/stores/project';
  import type { Project } from '$lib/models/types';
  import {
    furnitureRows,
    furnitureCategories,
    furnitureRecord,
    homeData,
    validateHomeData,
    exportFurniture,
    type FurnitureRecord,
  } from './data';
  import { furnitureCatalog, getFurnitureSize } from '$lib/utils/furnitureCatalog';
  import { locale } from '$lib/i18n';
  import { furnitureName } from '$lib/i18n/furnitureNames';
  let rows = $derived($currentProject ? furnitureRows($currentProject) : []);
  let selected = $state('');
  let error = $state('');
  let form = $state<FurnitureRecord | null>(null);
  let width = $state(100),
    depth = $state(60),
    height = $state(80),
    color = $state('#d7c3a4'),
    material = $state('wood'),
    catalogId = $state('storage');
  let filter = $state('');
  const shown = $derived(rows.filter((r) => !filter || r.record.category === filter));
  function open(id: string) {
    selected = id;
    const r = rows.find((r) => r.item.id === id);
    if (!r) return;
    form = { ...r.record };
    const size = getFurnitureSize(r.item);
    width = size.width;
    depth = size.depth;
    height = size.height;
    color = r.item.color ?? '#d7c3a4';
    material = r.item.material ?? 'wood';
    catalogId = r.item.catalogId;
    error = '';
  }
  function create() {
    selected = '';
    form = {
      name: '自訂家具',
      brand: '',
      model: '',
      category: '收納櫃',
      room: '',
      unitPrice: 0,
      quantity: 1,
      url: '',
      note: '',
    };
    width = 100;
    depth = 60;
    height = 80;
    color = '#d7c3a4';
    material = 'wood';
    catalogId = 'storage';
    error = '';
  }
  function save() {
    try {
      if (
        !form ||
        !form.name.trim() ||
        ![width, depth, height].every((n) => Number.isFinite(n) && n > 0 && n <= 10000)
      )
        throw new Error('請輸入有效名稱與尺寸（0–10000 cm）。');
      const record = { ...form };
      currentProject.update((p) => {
        if (!p) return p;
        const copy = structuredClone(p);
        copy.homeDesigner = structuredClone(homeData(copy));
        const id = selected || crypto.randomUUID();
        copy.homeDesigner.furniture = { ...copy.homeDesigner.furniture, [id]: record };
        validateHomeData(copy.homeDesigner);
        const floor =
          copy.floors.find((f) => f.furniture.some((i) => i.id === id)) ??
          copy.floors.find((f) => f.id === copy.activeFloorId) ??
          copy.floors[0];
        const item = floor.furniture.find((i) => i.id === id);
        const shape = {
          width,
          depth,
          height,
          color,
          material,
          scale: {
            x: Math.sign(item?.scale?.x ?? 1) || 1,
            y: Math.sign(item?.scale?.y ?? 1) || 1,
            z: Math.sign(item?.scale?.z ?? 1) || 1,
          },
        };
        if (item) Object.assign(item, shape);
        else
          floor.furniture.push({
            id,
            catalogId,
            position: { x: 100, y: 100 },
            rotation: 0,
            ...shape,
          });
        copy.updatedAt = new Date();
        return copy;
      });
      form = null;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }
</script>

<div class="hd-section-head">
  <div>
    <h2>{$locale === 'zh-TW' ? '家具資料庫' : 'Furniture inventory'}</h2>
    <p>尺寸為公分；修改會同步至 2D 格局圖與 3D 預覽。自建家具以既有模型為基礎。</p>
  </div>
  <div class="hd-actions">
    <button onclick={create}>新增自訂家具</button><button
      onclick={() => $currentProject && exportFurniture($currentProject)}
    >
      匯出家具 CSV
    </button>
  </div>
</div>
<label>
  分類篩選 <select bind:value={filter}>
    <option value="">全部</option>{#each furnitureCategories as c}<option>{c}</option>{/each}
  </select>
</label>
{#if form}
  <form
    class="hd-card hd-form"
    onsubmit={(e) => {
      e.preventDefault();
      save();
    }}
  >
    <h3>{selected ? '編輯家具' : '新增自訂家具'}</h3>
    {#each [['name', '名稱'], ['brand', '品牌'], ['model', '型號'], ['room', '所屬房間'], ['url', '商品網址'], ['note', '備註']] as [key, label]}
      <label>
        {label}<input
          required={key === 'name'}
          type={key === 'url' ? 'url' : 'text'}
          value={(form as any)[key]}
          oninput={(e) => {
            if (form) (form as any)[key] = e.currentTarget.value;
          }}
        />
      </label>
    {/each}
    <label>
      分類<select bind:value={form.category}>
        {#each furnitureCategories as c}<option>{c}</option>{/each}
      </select>
    </label>
    <label>
      單價 NT$<input
        type="number"
        min="0"
        max="1000000000000"
        step="0.01"
        bind:value={form.unitPrice}
        required
      />
    </label>
    <label>
      數量<input type="number" min="1" max="10000" step="1" bind:value={form.quantity} required />
    </label>
    <label>
      寬度 cm<input type="number" min="0.1" max="10000" step="0.1" bind:value={width} required />
    </label>
    <label>
      深度 cm<input type="number" min="0.1" max="10000" step="0.1" bind:value={depth} required />
    </label>
    <label>
      高度 cm<input type="number" min="0.1" max="10000" step="0.1" bind:value={height} required />
    </label>
    <label>顏色<input type="color" bind:value={color} /></label><label>
      材質<select bind:value={material}>
        {#each ['wood', 'fabric', 'metal', 'plastic', 'glass'] as m}<option>{m}</option>{/each}
      </select>
    </label>
    {#if !selected}<label>
        基礎模型<select bind:value={catalogId}>
          {#each furnitureCatalog.filter((i) => !i.symbol) as item}<option value={item.id}>
              {furnitureName(item.id, $locale)}
            </option>{/each}
        </select>
      </label>{/if}
    <div class="hd-actions">
      <button type="submit">套用家具</button><button type="button" onclick={() => (form = null)}>
        取消
      </button>
    </div>
    {#if error}<p role="alert">{error}</p>{/if}
  </form>
{/if}
<div class="hd-table">
  <table>
    <thead>
      <tr>
        <th>名稱</th><th>分類／房間</th><th>寬 × 深 × 高（cm）</th><th>單價 × 數量</th><th>操作</th>
      </tr>
    </thead><tbody>
      {#each shown as r}<tr>
          <td>
            {r.record.name === r.item.catalogId
              ? furnitureName(r.item.catalogId, $locale)
              : r.record.name}<small>{r.record.brand} {r.record.model}</small>
          </td><td>{r.record.category}<small>{r.record.room || '未指定房間'}</small></td><td>
            {r.size.width} × {r.size.depth} × {r.size.height}
          </td><td>NT$ {r.record.unitPrice.toLocaleString()} × {r.record.quantity}</td><td>
            <button onclick={() => open(r.item.id)} aria-label={`編輯 ${r.record.name}`}>
              編輯
            </button>
          </td>
        </tr>{/each}
    </tbody>
  </table>
  {#if !rows.length}<p>尚無家具。可新增自訂家具，或回到 2D 編輯器放置。</p>{/if}
</div>
<p class="hd-note">
  GLB／GLTF
  可使用編輯器「家具物件」中的上游自訂模型匯入功能；限使用有合法授權的模型。此版本不提供品牌模型下載。
</p>
