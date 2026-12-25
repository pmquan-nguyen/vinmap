// Sports complex K, part 4: z 0 to 27 on both floors: lobby, gymnasium, fitness room, and the rooms above.
import { SEEN } from './core.js';

export const floor1 = {
  looks: { kgym: { floor: 'paleWood', wall: '#c8a584', ceil: 'white', h: 9, bare: true }, klobby: { floor: 'vinyl', wall: '#f2f2f0', ceil: 'white', h: 3.6 }, kroom: { floor: 'darkvinyl', wall: '#e9e8e4', ceil: 'tiles', h: 3.4 } },
  rooms: [['', 'kgym', 0, 0, 35, 24, 'Nhà thi đấu', SEEN], ['', 'klobby', 0, 24, 45, 27, 'Hành lang'], ['', 'klobby', 35, 0, 45, 27, 'Sảnh thể thao'], ['', 'kroom', 45, 0, 71, 13, 'Phòng gym'], ['', 'stairs', 45, 17, 52, 24, 'Cầu thang'], ['', 'klobby', 45, 13, 52, 27, 'Hành lang sau'], ['', 'kroom', 52, 13, 71, 27, 'Phòng yoga']],
  walls: [[0, 0, 71, 0, [[40, 3, 'out']]], [35, 0, 35, 24, [[14, 1.8, 'glazed', 'Nhà thi đấu']]], [0, 24, 35, 24], [45, 0, 45, 13, [[9, 1.8, 'office', 'Phòng gym']], 'glass'], [45, 17, 45, 24], [45, 17, 52, 17], [45, 24, 52, 24, [[51.1, 1.4, 'gap']]], [45, 13, 71, 13], [52, 13, 52, 27, [[25.6, 1.2, 'wood', 'Phòng yoga']]]],
  sights: [['Nhà thi đấu', 1, 30, 12, 2, 12], ['Sảnh thể thao', 1, 40, 3, 40, 24]],
  detail(f) {},
};
export const floor2 = {
  rooms: [['', 'stairs', 45, 17, 52, 24, 'Cầu thang'], ['', 'kroom', 37, 0, 45, 11, 'Phòng nhạc'], ['', 'kroom', 45, 0, 71, 13, 'Phòng nhảy'], ['', 'kroom', 52, 13, 71, 27, 'Phòng Kendo'], ['', 'klobby', 37, 11, 52, 27, 'Hành lang tầng 2']],
  walls: [[37, 0, 71, 0], [45, 0, 45, 13], [37, 11, 45, 11, [[41, 1.2, 'wood', 'Phòng nhạc']]], [45, 13, 71, 13, [[48.5, 1.6, 'wood', 'Phòng nhảy']]], [45, 17, 45, 24], [45, 17, 52, 17], [45, 24, 52, 24, [[51.1, 1.4, 'gap']]], [52, 13, 52, 27, [[25.6, 1.2, 'wood', 'Phòng Kendo']]]],
  sights: [],
  detail(f) {},
};
