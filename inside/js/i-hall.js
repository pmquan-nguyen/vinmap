// Building I, x 0 to 40: the great hall and the lobby behind it, both floors.
// Placeholder: replaced by the owner of this part.
export const floor1 = {
  rooms: [['', 'lobby', 0, 0, 40, 28, 'Sảnh lớn'], ['', 'corridor', 0, 28, 28, 36, 'Quầy tiếp đón'], ['', 'stairs', 28, 28, 40, 36, 'Cầu thang']],
  walls: [[0, 0, 40, 0], [0, 0, 0, 36], [0, 36, 40, 36], [40, 0, 40, 36, [[14, 3, 'gap'], [31, 2, 'gap']]]],
  sights: [['Sảnh lớn', 1, 4, 14, 30, 14]],
};
export const floor2 = {
  rooms: [['', 'corridor', 0, 0, 40, 36, 'Hành lang tầng 2']],
  walls: [[0, 0, 40, 0], [0, 0, 0, 36], [0, 36, 40, 36], [40, 0, 40, 36]],
  sights: [],
};
