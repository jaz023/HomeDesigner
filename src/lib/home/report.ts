import jsPDF from 'jspdf';
import type { Project } from '$lib/models/types';
import { projectAreas, sumNet, areaLabel } from './areas';
import { furnitureRows, budgetRows, homeData, totals, money, download } from './data';
/** Rasterized local system-font pages keep Taiwan Chinese correct without external font requests. */
export async function exportDesignReport(project: Project, plan: Blob, preview: Blob) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('無法建立報告畫布。');
  const c = ctx;
  let y = 0,
    page = 0,
    section = '設計摘要';
  function flush() {
    if (!page) return;
    c.fillStyle = '#7b8477';
    c.font = '18px -apple-system, sans-serif';
    c.fillText(`Home Designer V1.0  |  ${page}`, 70, 1690);
    if (page > 1) pdf.addPage();
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, 210, 297);
  }
  function start(title: string) {
    flush();
    page++;
    section = title;
    c.fillStyle = '#fffef9';
    c.fillRect(0, 0, 1240, 1754);
    c.fillStyle = '#63735c';
    c.font = 'bold 19px -apple-system, sans-serif';
    c.fillText('HOME DESIGNER  /  PERSONAL HOME PLAN', 70, 65);
    c.fillStyle = '#303b2d';
    c.font = 'bold 36px -apple-system, sans-serif';
    c.fillText(title, 70, 128);
    c.strokeStyle = '#cbd2c3';
    c.beginPath();
    c.moveTo(70, 150);
    c.lineTo(1170, 150);
    c.stroke();
    y = 195;
  }
  function line(text: string, size = 23) {
    c.font = `${size}px -apple-system, sans-serif`;
    let current = '';
    const draw = () => {
      if (y > 1600) {
        start(section.replace(/（續）/g, '') + '（續）');
        c.font = `${size}px -apple-system, sans-serif`;
      }
      c.fillStyle = '#303b2d';
      c.fillText(current, 70, y);
      y += size * 1.55;
      current = '';
    };
    for (const char of text) {
      if (char === '\n') {
        draw();
        continue;
      }
      if (c.measureText(current + char).width > 1095 && current) draw();
      current += char;
    }
    draw();
  }
  function gap() {
    y += 20;
  }
  async function picture(blob: Blob, title: string) {
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      start(title);
      const scale = Math.min(1100 / img.width, 1350 / img.height);
      c.drawImage(
        img,
        70 + (1100 - img.width * scale) / 2,
        190,
        img.width * scale,
        img.height * scale,
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  start('住宅設計報告');
  line(project.name, 32);
  line(
    `設計日期：${new Intl.DateTimeFormat('zh-TW', { dateStyle: 'long', timeZone: 'Asia/Taipei' }).format(new Date())}`,
  );
  gap();
  const areas = projectAreas(project);
  line(`室內淨面積：${areaLabel(sumNet(areas.filter((r) => r.category === 'indoor')))}`);
  line(`陽台／室外淨面積：${areaLabel(sumNet(areas.filter((r) => r.category === 'outdoor')))}`);
  line(`全部繪製面積（牆壁中心線）：${areaLabel(areas.reduce((s, r) => s + r.centerline, 0))}`);
  line(
    '以上依繪製幾何計算，不是房屋權狀坪數。房間淨面積扣除牆體，門洞亦依上游規則計入牆體占地。',
    20,
  );
  gap();
  for (const r of areas) {
    line(`${r.name}  |  淨面積 ${areaLabel(r.net)}`);
    line(
      `中心線面積 ${areaLabel(r.centerline)}  /  ${r.category === 'outdoor' ? '陽台／室外' : '室內／其他'}`,
      19,
    );
  }
  gap();
  const s = totals(project);
  line(`總預算 ${money(homeData(project).totalBudget)}`);
  line(`預估 ${money(s.estimated)}  /  實際 ${money(s.actual)}  /  剩餘 ${money(s.remaining)}`);
  await picture(plan, '2D 平面格局圖');
  await picture(preview, '3D 室內預覽');
  start('家具配置清單');
  for (const r of furnitureRows(project)) {
    line(`${r.record.name}  |  ${r.record.category}  |  ${r.record.room || '未指定房間'}`, 26);
    line(
      `${r.size.width} × ${r.size.depth} × ${r.size.height} cm  |  ${money(r.record.unitPrice)} × ${r.record.quantity}`,
    );
    if (r.record.brand || r.record.model) line(`${r.record.brand} ${r.record.model}`, 20);
    if (r.record.note) line(`備註：${r.record.note}`, 20);
    gap();
  }
  start('裝潢預算摘要');
  line(`總預算：${money(homeData(project).totalBudget)}`);
  line(`預計支出：${money(s.estimated)}  |  實際支出：${money(s.actual)}`);
  line(`預計餘額：${money(s.plannedRemaining)}  |  實際餘額：${money(s.remaining)}`);
  if (s.plannedRemaining < 0 || s.remaining < 0) line('超支提醒：支出超過設定預算。');
  gap();
  for (const r of budgetRows(project)) {
    line(`${r.name}  |  ${r.category}  |  ${r.room || '未指定房間'}`, 25);
    line(
      `預估 ${money(r.unitPrice * r.quantity)}  /  實際 ${money(r.actual)}  /  ${r.vendor || '未指定廠商'}`,
    );
    if (r.note) line(r.note, 20);
    gap();
  }
  flush();
  pdf.setProperties({
    title: project.name,
    subject: 'Home Designer design report',
    creator: 'Home Designer local browser',
  });
  download(pdf.output('blob'), `${project.name}-設計報告.pdf`);
}
