import type { Project } from '$lib/models/types';
import { resolveRoomGeometry } from '$lib/utils/roomDetection';
import { roomHoles } from '$lib/utils/roomNesting';
import { interiorRoomArea } from '$lib/utils/interiorArea';
export const toPing = (m2: number) => m2 * 0.3025;
export const areaLabel = (m2: number | null) =>
  m2 === null ? '無法計算' : `${m2.toFixed(2)} m² · ${toPing(m2).toFixed(2)} 坪`;
/** Preserve unknown geometry instead of reporting a misleading partial net area. */
export function projectAreas(project: Project) {
  return project.floors.flatMap((floor) => {
    const geometry = resolveRoomGeometry(floor);
    const holes = roomHoles(geometry.map((g) => g.polygon));
    return geometry
      .filter((g) => !g.room.floorOpening)
      .map((g) => {
        const index = geometry.indexOf(g);
        return {
          floorId: floor.id,
          id: g.room.id,
          name: g.room.name || '未命名房間',
          category: g.room.roomType ?? 'indoor',
          centerline: g.room.area,
          net: interiorRoomArea(g.polygon, holes[index], floor.walls),
        };
      });
  });
}
export function sumNet(rows: ReturnType<typeof projectAreas>) {
  return rows.some((r) => r.net === null) ? null : rows.reduce((s, r) => s + r.net!, 0);
}
