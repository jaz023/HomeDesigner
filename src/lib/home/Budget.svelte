<script lang="ts">
  import { currentProject } from '$lib/stores/project';
  import {
    homeData,
    budgetRows,
    totals,
    money,
    budgetCategories,
    validateHomeData,
    furnitureRows,
    type BudgetEntry,
    type HomeData,
  } from './data';
  import { projectAreas } from './areas';
  import { exportBudget } from './data';
  let data = $derived($currentProject ? homeData($currentProject) : null);
  let rows = $derived($currentProject ? budgetRows($currentProject) : []);
  let stats = $derived(
    $currentProject
      ? totals($currentProject)
      : { estimated: 0, actual: 0, remaining: 0, plannedRemaining: 0 },
  );
  let rooms = $derived($currentProject ? projectAreas($currentProject) : []);
  let form = $state<BudgetEntry | null>(null),
    error = $state(''),
    deleting = $state<string | null>(null);
  let categories = $derived(
    budgetCategories.map((category) => ({
      category,
      estimated: rows
        .filter((r) => r.category === category)
        .reduce((s, r) => s + r.unitPrice * r.quantity, 0),
    })),
  );
  let byRoom = $derived(
    [...new Set(rows.map((r) => r.room || '未指定房間'))].map((room) => ({
      room,
      estimated: rows
        .filter((r) => (r.room || '未指定房間') === room)
        .reduce((s, r) => s + r.unitPrice * r.quantity, 0),
      actual: rows
        .filter((r) => (r.room || '未指定房間') === room)
        .reduce((s, r) => s + r.actual, 0),
    })),
  );
  function change(fn: (data: HomeData) => void) {
    try {
      currentProject.update((p) => {
        if (!p) return p;
        const copy = structuredClone(p);
        copy.homeDesigner = structuredClone(homeData(copy));
        fn(copy.homeDesigner);
        validateHomeData(copy.homeDesigner);
        copy.updatedAt = new Date();
        return copy;
      });
      error = '';
      return true;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
      return false;
    }
  }
  function create() {
    form = {
      id: crypto.randomUUID(),
      name: '',
      category: '其他工程',
      room: '',
      unitPrice: 0,
      quantity: 1,
      actual: 0,
      vendor: '',
      url: '',
      note: '',
    };
  }
  function save() {
    if (!form || !form.name.trim()) return;
    const item = { ...form };
    if (
      change((h) => {
        const i = h.budget.findIndex((r) => r.id === item.id);
        if (i < 0) h.budget.push(item);
        else h.budget[i] = item;
      })
    )
      form = null;
  }
  function paid(id: string, actualPaid: number) {
    const r =
      $currentProject &&
      furnitureRows($currentProject).find((r) => `furniture:${r.item.id}` === id);
    if (r)
      change((h) => {
        h.furniture = { ...h.furniture, [r.item.id]: { ...r.record, actualPaid } };
      });
  }
</script>

<div class="hd-section-head">
  <div>
    <h2>裝潢預算管理</h2>
    <p>金額以新臺幣 NT$ 計算；家具清單即時連動預估及實際支出。</p>
  </div>
  <div class="hd-actions">
    <button onclick={create}>新增預算項目</button><button
      onclick={() => $currentProject && exportBudget($currentProject)}
    >
      匯出預算 CSV
    </button>
  </div>
</div>
<label class="hd-card">
  總預算 NT$<input
    aria-label="總預算 NT$"
    type="number"
    min="0"
    max="1000000000000"
    value={data?.totalBudget ?? 0}
    onchange={(e) => change((h) => (h.totalBudget = Number(e.currentTarget.value)))}
  />
</label>
<div class="hd-metrics">
  {#each [['預計支出', stats.estimated], ['實際支出', stats.actual], ['剩餘預算（依實際）', stats.remaining], ['預計餘額', stats.plannedRemaining]] as [label, value]}<div
      class="hd-card"
    >
      <span>{label}</span><strong>{money(Number(value))}</strong>
    </div>{/each}
</div>
{#if stats.plannedRemaining < 0 || stats.remaining < 0}<p class="hd-error" role="alert">
    超支提醒：{stats.remaining < 0 ? '實際支出' : '預計支出'}已超過總預算，請調整項目或預留預備金。
  </p>{/if}
{#if error}<p role="alert" class="hd-error">{error}</p>{/if}
{#if form}<form
    class="hd-form hd-card"
    onsubmit={(e) => {
      e.preventDefault();
      save();
    }}
  >
    <h3>預算項目</h3>
    {#each [['name', '項目名稱'], ['room', '所屬房間'], ['vendor', '廠商'], ['url', '商品網址'], ['note', '備註']] as [key, label]}<label>
        {label}<input
          list={key === 'room' ? 'budget-rooms' : undefined}
          type={key === 'url' ? 'url' : 'text'}
          required={key === 'name'}
          value={(form as any)[key]}
          oninput={(e) => {
            if (form) (form as any)[key] = e.currentTarget.value;
          }}
        />
      </label>{/each}
    <datalist id="budget-rooms">
      {#each rooms as r}<option value={r.name}></option>{/each}
    </datalist>
    <label>
      分類<select bind:value={form.category}>
        {#each budgetCategories as c}<option>{c}</option>{/each}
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
      數量<input
        type="number"
        min="0.001"
        max="1000000000000"
        step="0.001"
        bind:value={form.quantity}
        required
      />
    </label>
    <label>
      實際金額 NT$<input
        type="number"
        min="0"
        max="1000000000000"
        step="0.01"
        bind:value={form.actual}
        required
      />
    </label>
    <p>預估金額：{money((form.unitPrice || 0) * (form.quantity || 0))}</p>
    <div class="hd-actions">
      <button type="submit">套用預算</button><button type="button" onclick={() => (form = null)}>
        取消
      </button>
    </div>
  </form>{/if}
<div class="hd-table">
  <table>
    <thead>
      <tr>
        <th>項目</th><th>分類／房間</th><th>單價 × 數量</th><th>預估金額</th><th>
          實際金額 NT$
        </th><th>操作</th>
      </tr>
    </thead><tbody>
      {#each rows as r}<tr>
          <td>
            {r.name}<small>
              {r.vendor}{r.id.startsWith('furniture:') ? ' · 家具清單連動' : ''}
            </small>
          </td><td>{r.category}<small>{r.room || '未指定房間'}</small></td><td>
            {money(r.unitPrice)} × {r.quantity}
          </td><td>{money(r.unitPrice * r.quantity)}</td><td>
            {#if r.id.startsWith('furniture:')}<input
                aria-label={`${r.name} 實際支出`}
                type="number"
                min="0"
                step="0.01"
                value={r.actual}
                onchange={(e) => paid(r.id, Number(e.currentTarget.value))}
              />{:else}{money(r.actual)}{/if}
          </td><td>
            {#if !r.id.startsWith('furniture:')}<div class="hd-actions">
                <button onclick={() => (form = { ...r })} aria-label={`編輯 ${r.name}`}>
                  編輯
                </button><button onclick={() => (deleting = r.id)} aria-label={`刪除 ${r.name}`}>
                  刪除
                </button>
              </div>{:else}<small>預估資料請至家具清單編輯</small>{/if}
          </td>
        </tr>{/each}
    </tbody>
  </table>
  {#if !rows.length}<p>尚無預算項目。新增工程項目，或為家具填入單價。</p>{/if}
</div>
{#if deleting}<div class="hd-card" role="alert">
    <p>確定刪除此預算項目？</p>
    <div class="hd-actions">
      <button
        onclick={() => {
          change((h) => (h.budget = h.budget.filter((r) => r.id !== deleting)));
          deleting = null;
        }}
      >
        確定刪除
      </button><button onclick={() => (deleting = null)}>取消</button>
    </div>
  </div>{/if}
<div class="hd-metrics">
  <section class="hd-card">
    <h3>各類別支出比例（依預估）</h3>
    {#each categories.filter((c) => c.estimated > 0) as c}<p>
        {c.category} · {money(c.estimated)} · {stats.estimated
          ? ((100 * c.estimated) / stats.estimated).toFixed(1)
          : 0}%<progress max={stats.estimated || 1} value={c.estimated}></progress>
      </p>{/each}
  </section>
  <section class="hd-card">
    <h3>各房間支出統計</h3>
    {#each byRoom as r}<p>
        {r.room}<small>預估 {money(r.estimated)} · 實際 {money(r.actual)}</small>
      </p>{/each}
  </section>
</div>
