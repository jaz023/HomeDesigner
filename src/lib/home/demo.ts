import type { Project, Wall, Door, Window, FurnitureItem } from '$lib/models/types';
import { emptyHomeData, furnitureRecord } from './data';
import { pointInPolygon } from '$lib/utils/hitTesting';
import { furnitureName } from '$lib/i18n/furnitureNames';
import { createDefaultProject } from '$lib/stores/project';
import { resolveRoomGeometry, roomCentroid } from '$lib/utils/roomDetection';
export function createHomeDemo(): Project {
  const project = createDefaultProject('木日宅｜三房兩廳・約 25 坪');
  project.description = '可編輯的合成示範住宅。室內淨面積約 25 坪，陽台另計；非權狀坪數。';
  const f = project.floors[0];
  f.name = '一樓';
  const wall = (id: string, x1: number, y1: number, x2: number, y2: number): Wall => ({
    id,
    start: { x: x1, y: y1 },
    end: { x: x2, y: y2 },
    thickness: 12,
    height: 280,
    color: '#f7f5ee',
    interiorColor: '#fffef8',
  });
  f.walls = [
    wall('top', 0, 0, 1000, 0),
    wall('right', 1000, 0, 1000, 900),
    wall('bottom', 1000, 900, 0, 900),
    wall('left', 0, 900, 0, 0),
    wall('bed-divider-a', 340, 0, 340, 330),
    wall('bed-divider-b', 670, 0, 670, 330),
    wall('bed-south', 0, 330, 1000, 330),
    wall('living-east', 500, 330, 500, 900),
    wall('kitchen-west', 750, 330, 750, 900),
    wall('bath-north', 500, 650, 1000, 650),
    wall('bath-divider', 625, 650, 625, 900),
    wall('balcony-left', 0, 900, 0, 1020),
    wall('balcony-south', 0, 1020, 500, 1020),
    wall('balcony-right', 500, 1020, 500, 900),
  ];
  const door = (
    id: string,
    wallId: string,
    position: number,
    type: Door['type'] = 'single',
    width = 85,
  ): Door => ({
    id,
    wallId,
    position,
    type,
    width,
    height: 210,
    swingDirection: 'right',
    flipSide: false,
  });
  f.doors = [
    door('d-main', 'bottom', 0.13),
    door('d-bed1', 'bed-south', 0.2),
    door('d-bed2', 'bed-south', 0.4),
    door('d-bed3', 'bed-south', 0.85),
    door('d-living', 'living-east', 0.28, 'opening', 160),
    door('d-kitchen', 'kitchen-west', 0.25, 'sliding', 100),
    door('d-bath1', 'bath-north', 0.13),
    door('d-bath2', 'bath-north', 0.38),
    door('d-hall', 'bath-north', 0.75, 'opening', 100),
    door('d-balcony', 'bottom', 0.72, 'sliding', 180),
  ];
  const win = (id: string, wallId: string, position: number, width = 130): Window => ({
    id,
    wallId,
    position,
    width,
    height: 120,
    sillHeight: 90,
    type: 'sliding',
  });
  f.windows = [
    win('w1', 'top', 0.17),
    win('w2', 'top', 0.5),
    win('w3', 'top', 0.84),
    win('w4', 'left', 0.35, 180),
    win('w5', 'right', 0.55, 100),
  ];
  const furniture = (
    id: string,
    catalogId: string,
    x: number,
    y: number,
    rotation = 0,
  ): FurnitureItem => ({
    id,
    catalogId,
    position: { x, y },
    rotation,
    scale: { x: 1, y: 1, z: 1 },
    color: '#d7c3a4',
    material: 'wood',
  });
  f.furniture = [
    furniture('sofa', 'sofa', 160, 530),
    furniture('coffee', 'coffee_table', 290, 530, 90),
    furniture('tv', 'tv_stand', 440, 530, 90),
    furniture('bed1', 'bed_queen', 160, 150),
    furniture('bed2', 'bed_twin', 500, 140),
    furniture('bed3', 'bed_twin', 840, 140),
    furniture('wardrobe1', 'wardrobe', 80, 280),
    furniture('desk', 'desk', 570, 270),
    furniture('dining', 'dining_table', 620, 470),
    furniture('chair1', 'dining_chair', 550, 470, 90),
    furniture('chair2', 'dining_chair', 690, 470, 270),
    furniture('counter', 'counter', 890, 390),
    furniture('sink', 'sink_k', 800, 390),
    furniture('fridge', 'fridge', 940, 580),
    furniture('toilet1', 'toilet', 560, 730),
    furniture('toilet2', 'toilet', 690, 730),
    furniture('shower1', 'shower', 560, 850),
    furniture('shower2', 'shower', 690, 850),
    furniture('plant', 'potted_plant', 80, 970),
  ];
  f.rooms = resolveRoomGeometry(f).map(({ room, polygon }) => {
    const c = roomCentroid(polygon);
    const name =
      c.y > 900
        ? '陽台'
        : c.y < 330
          ? c.x < 340
            ? '主臥室'
            : c.x < 670
              ? '次臥室'
              : '書房／客房'
          : c.x < 500
            ? '客廳'
            : c.y < 650
              ? c.x < 750
                ? '餐廳'
                : '廚房'
              : c.x < 625
                ? '浴室一'
                : c.x < 750
                  ? '浴室二'
                  : '玄關';
    return {
      ...room,
      name,
      roomType: name === '陽台' ? 'outdoor' : 'indoor',
      floorTexture: name.startsWith('浴室') ? 'ceramic-white' : 'light-oak',
    };
  });
  project.homeDesigner = emptyHomeData();
  const geometry = resolveRoomGeometry(f);
  for (const item of f.furniture) {
    const room = geometry.find((g) => pointInPolygon(item.position, g.polygon))?.room.name ?? '';
    project.homeDesigner.furniture[item.id] = {
      ...furnitureRecord(project, item),
      name: furnitureName(item.catalogId, 'zh-TW'),
      brand: '自訂／未指定',
      category:
        room === '陽台'
          ? '陽台'
          : item.catalogId === 'fridge'
            ? '家電'
            : furnitureRecord(project, item).category,
      room,
      unitPrice: item.id === 'sofa' ? 18000 : item.id === 'bed1' ? 15000 : 0,
      note: '示範估價，非實際商品報價',
    };
  }

  project.homeDesigner.budget = [
    {
      id: 'demo-floor',
      name: '淺木色地板工程',
      category: '地板工程',
      room: '全室',
      unitPrice: 2500,
      quantity: 83.59,
      actual: 0,
      vendor: '待詢價',
      url: '',
      note: '示範預估，每平方公尺單價',
    },
  ];
  return project;
}
