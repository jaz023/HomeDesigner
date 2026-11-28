import { describe, it, expect } from 'vitest';
import { createHomeDemo } from '../src/lib/home/demo';
import { projectAreas, sumNet, toPing } from '../src/lib/home/areas';
import { parseLengthInput } from '../src/lib/stores/settings';
import { readProject } from '../src/lib/utils/projectValidation';
describe('Taiwan home geometry', () => {
  it('converts dimensions without changing cm coordinates', () => {
    expect(parseLengthInput('1000 mm', 'metric')).toBe(100);
    expect(parseLengthInput('2.5 m', 'metric')).toBe(250);
    expect(toPing(100)).toBe(30.25);
  });
  it('has editable rooms, two bathrooms and separate balcony net area', () => {
    const p = readProject(createHomeDemo());
    const rows = projectAreas(p);
    expect(rows.filter((r) => r.name.startsWith('浴室'))).toHaveLength(2);
    expect(rows.filter((r) => r.category === 'outdoor')).toHaveLength(1);
    const indoor = sumNet(rows.filter((r) => r.category === 'indoor'))!;
    expect(toPing(indoor)).toBeGreaterThan(24);
    expect(toPing(indoor)).toBeLessThan(26);
    expect(rows.every((r) => r.net !== null && r.net < r.centerline)).toBe(true);
  });
});
