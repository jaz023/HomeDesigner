import type { Project, FurnitureItem } from '$lib/models/types';
import { getCatalogItem, getFurnitureSize } from '$lib/utils/furnitureCatalog';
export const furnitureCategories = [
  '客廳',
  '臥室',
  '廚房',
  '餐廳',
  '浴室',
  '書房',
  '玄關',
  '陽台',
  '收納櫃',
  '家電',
] as const;
export const budgetCategories = [
  '設計費',
  '拆除工程',
  '水電工程',
  '泥作工程',
  '木工工程',
  '系統櫃',
  '地板工程',
  '油漆工程',
  '照明設備',
  '冷氣設備',
  '家具',
  '家電',
  '其他工程',
  '預備金',
] as const;
export interface FurnitureRecord {
  actualPaid?: number;
  name: string;
  brand: string;
  model: string;
  category: string;
  room: string;
  unitPrice: number;
  quantity: number;
  url: string;
  note: string;
}
export interface BudgetEntry {
  id: string;
  name: string;
  category: string;
  room: string;
  unitPrice: number;
  quantity: number;
  actual: number;
  vendor: string;
  url: string;
  note: string;
}
export interface HomeData {
  version: 1;
  totalBudget: number;
  furniture: Record<string, FurnitureRecord>;
  budget: BudgetEntry[];
}
export const emptyHomeData = (): HomeData => ({
  version: 1,
  totalBudget: 1500000,
  furniture: {},
  budget: [],
});
export const homeData = (project: Project): HomeData => project.homeDesigner ?? emptyHomeData();
export const money = (n: number) =>
  new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 })
    .format(n)
    .replace('$', 'NT$');
export function furnitureRecord(project: Project, item: FurnitureItem): FurnitureRecord {
  const cat = getCatalogItem(item.catalogId);
  const records = homeData(project).furniture;
  return (
    (Object.hasOwn(records, item.id) ? records[item.id] : undefined) ?? {
      name: cat?.name ?? '自訂家具',
      brand: '',
      model: '',
      category:
        (
          {
            Bedroom: '臥室',
            Kitchen: '廚房',
            Bathroom: '浴室',
            Office: '書房',
            Dining: '餐廳',
            'Living Room': '客廳',
          } as Record<string, string>
        )[cat?.category ?? ''] ?? '收納櫃',
      room: '',
      unitPrice: item.details?.price ?? 0,
      quantity: 1,
      url: '',
      note: item.details?.note ?? '',
    }
  );
}
export function furnitureRows(project: Project) {
  return project.floors.flatMap((floor) =>
    floor.furniture.map((item) => ({
      floorId: floor.id,
      item,
      record: furnitureRecord(project, item),
      size: getFurnitureSize(item),
    })),
  );
}
export function budgetRows(project: Project): BudgetEntry[] {
  const linked = furnitureRows(project)
    .filter((r) => r.record.unitPrice > 0)
    .map((r) => ({
      id: `furniture:${r.item.id}`,
      name: r.record.name,
      category: r.record.category === '家電' ? '家電' : '家具',
      room: r.record.room,
      unitPrice: r.record.unitPrice,
      quantity: r.record.quantity,
      actual: r.record.actualPaid ?? 0,
      vendor: r.record.brand,
      url: r.record.url,
      note: '家具清單連動',
    }));
  return [...homeData(project).budget, ...linked];
}
export function totals(project: Project) {
  const rows = budgetRows(project);
  const estimated = rows.reduce((s, r) => s + r.unitPrice * r.quantity, 0);
  const actual = rows.reduce((s, r) => s + r.actual, 0);
  return {
    estimated,
    actual,
    remaining: homeData(project).totalBudget - actual,
    plannedRemaining: homeData(project).totalBudget - estimated,
  };
}
const isRecord = (v: unknown): v is Record<string, any> =>
  !!v && typeof v === 'object' && !Array.isArray(v);
export function validateHomeData(value: unknown): asserts value is HomeData {
  const fail = () => {
    throw new Error('Home Designer 資料格式無效或版本不支援。');
  };
  const text = (v: unknown) => typeof v === 'string' && v.length <= 10000;
  const number = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1e12;
  const url = (v: unknown) => {
    if (!text(v)) return false;
    if (!v) return true;
    try {
      const u = new URL(String(v));
      return (u.protocol === 'https:' || u.protocol === 'http:') && !!u.hostname;
    } catch {
      return false;
    }
  };
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !number(value.totalBudget) ||
    !isRecord(value.furniture) ||
    !Array.isArray(value.budget) ||
    value.budget.length > 10000 ||
    Object.keys(value.furniture).length > 10000
  )
    fail();
  const h = value as HomeData;
  for (const r of Object.values(h.furniture)) {
    if (
      !isRecord(r) ||
      !['name', 'brand', 'model', 'category', 'room', 'note'].every((k) => text((r as any)[k])) ||
      !number(r.unitPrice) ||
      !number(r.quantity) ||
      r.quantity < 1 ||
      !Number.isInteger(r.quantity) ||
      (r.actualPaid !== undefined && !number(r.actualPaid)) ||
      !url(r.url)
    )
      fail();
  }
  const ids = new Set<string>();
  for (const r of h.budget) {
    if (
      !isRecord(r) ||
      !['id', 'name', 'category', 'room', 'vendor', 'note'].every((k) => text((r as any)[k])) ||
      !r.id ||
      ids.has(r.id) ||
      !number(r.unitPrice) ||
      !number(r.quantity) ||
      r.quantity <= 0 ||
      !number(r.actual) ||
      !url(r.url)
    )
      fail();
    ids.add(r.id);
  }
}
/** Quote every cell; neutralize formula prefixes before spreadsheet applications open CSV. */
export const csv = (rows: unknown[][]) =>
  '\uFEFF' +
  rows
    .map((row) =>
      row
        .map((v) => {
          let s = String(v ?? '');
          if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
          return '"' + s.replace(/"/g, '""') + '"';
        })
        .join(','),
    )
    .join('\r\n');
export function download(content: Blob | string, name: string, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(
    typeof content === 'string' ? new Blob([content], { type }) : content,
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportFurniture(project: Project) {
  download(
    csv([
      [
        '名稱',
        '品牌',
        '型號',
        '分類',
        '房間',
        '寬度 cm',
        '深度 cm',
        '高度 cm',
        '顏色',
        '材質',
        '單價 NT$',
        '數量',
        '商品網址',
        '備註',
      ],
      ...furnitureRows(project).map((r) => [
        r.record.name,
        r.record.brand,
        r.record.model,
        r.record.category,
        r.record.room,
        r.size.width,
        r.size.depth,
        r.size.height,
        r.item.color ?? '',
        r.item.material ?? '',
        r.record.unitPrice,
        r.record.quantity,
        r.record.url,
        r.record.note,
      ]),
    ]),
    `${project.name}-家具.csv`,
    'text/csv;charset=utf-8',
  );
}
export function exportBudget(project: Project) {
  download(
    csv([
      [
        '項目',
        '分類',
        '房間',
        '單價 NT$',
        '數量',
        '預估金額 NT$',
        '實際金額 NT$',
        '廠商',
        '網址',
        '備註',
      ],
      ...budgetRows(project).map((r) => [
        r.name,
        r.category,
        r.room,
        r.unitPrice,
        r.quantity,
        r.unitPrice * r.quantity,
        r.actual,
        r.vendor,
        r.url,
        r.note,
      ]),
    ]),
    `${project.name}-預算.csv`,
    'text/csv;charset=utf-8',
  );
}
