import { describe, it, expect } from 'vitest';
import { emptyHomeData, validateHomeData, csv, budgetRows, totals } from '../src/lib/home/data';
import { createHomeDemo } from '../src/lib/home/demo';
import { readProject } from '../src/lib/utils/projectValidation';
describe('Home Designer data', () => {
  it('reads unmodified upstream plans and preserves validated extension through JSON', () => {
    const p = createHomeDemo();
    delete p.homeDesigner;
    expect(readProject(p).homeDesigner).toBeUndefined();
    p.homeDesigner = emptyHomeData();
    expect(readProject(JSON.parse(JSON.stringify(p))).homeDesigner).toEqual(p.homeDesigner);
  });
  it('rejects future versions, negative money, unsafe links and duplicate budget IDs', () => {
    expect(() => validateHomeData({ ...emptyHomeData(), version: 2 })).toThrow();
    expect(() => validateHomeData({ ...emptyHomeData(), totalBudget: -1 })).toThrow();
    const r = {
      id: 'a',
      name: 'test',
      category: '家具',
      room: '',
      unitPrice: 100,
      quantity: 1,
      actual: 0,
      vendor: '',
      url: 'javascript:alert(1)',
      note: '',
    };
    expect(() => validateHomeData({ ...emptyHomeData(), budget: [r] })).toThrow();
    r.url = 'http://';
    expect(() => validateHomeData({ ...emptyHomeData(), budget: [r] })).toThrow();
    r.url = '';
    expect(() => validateHomeData({ ...emptyHomeData(), budget: [r, r] })).toThrow();
  });
  it('links furniture estimates once and leaves actual payments explicit', () => {
    const p = createHomeDemo();
    p.homeDesigner = emptyHomeData();
    p.homeDesigner.furniture.sofa = {
      name: '沙發',
      brand: '',
      model: '',
      category: '客廳',
      room: '客廳',
      unitPrice: 12000,
      quantity: 2,
      url: '',
      note: '',
    };
    expect(budgetRows(p)).toHaveLength(1);
    expect(totals(p).estimated).toBe(24000);
    expect(totals(p).actual).toBe(0);
    p.homeDesigner.furniture.sofa.actualPaid = 20000;
    expect(totals(p).actual).toBe(20000);
  });
  it('escapes commas, quotes, newlines and spreadsheet formulas in CSV', () => {
    expect(csv([['=1+1', 'a,b', 'a"b', 'line\nline']])).toBe(
      '\uFEFF"\'=1+1","a,b","a""b","line\nline"',
    );
  });
});
