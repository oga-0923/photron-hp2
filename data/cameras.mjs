// 出典: photron.co.jp「ハイスピードカメラ製品比較表」（2026-12-24 閲覧）。fps は最大解像度時の撮影速度
const all = ['motion', 'material', 'cutting', 'weld', 'fluid', 'combustion', 'dic'];
export const cameras = [
  { id: 'polaris', name: 'FASTCAM POLARIS', soon: true, w: 4096, h: 2208, fps: 10000, apps: ['motion', 'fluid', 'combustion', 'dic', 'shock'], url: 'polaris' },
  { id: 'orion', name: 'FASTCAM Orion S40', w: 1280, h: 1024, fps: 31250, apps: all, url: 'fastcam-orion-s' },
  { id: 'novas', name: 'FASTCAM Nova S20', w: 1024, h: 1024, fps: 18750, apps: all, url: 'nova' },
  { id: 'novar', name: 'FASTCAM Nova R', w: 4096, h: 2304, fps: 1250, apps: ['crash'], url: 'novar4k' },
  { id: 'minir', name: 'FASTCAM Mini R5-4K', w: 4096, h: 2304, fps: 1250, apps: ['motion', 'fluid', 'dic', 'bio', 'crash'], url: 'mini-r5' },
  { id: 'miniw', name: 'FASTCAM Mini W5', w: 2048, h: 1152, fps: 5000, apps: ['motion', 'fluid', 'dic', 'bio', 'crash'], url: 'fastcam-mini-w' },
  { id: 'miniax', name: 'FASTCAM Mini AX200', w: 1024, h: 1024, fps: 6400, apps: all, url: 'mini-ax' },
  { id: 'miniux', name: 'FASTCAM Mini UX100', w: 1280, h: 1024, fps: 4000, apps: all.slice(0, 6), url: 'mini-ux' },
  { id: 'mh6', name: 'FASTCAM MH6', w: 1920, h: 1400, fps: 750, apps: ['crash', 'line', 'weld', 'cutting'], url: 'mh6' },
  { id: 'e9', name: 'Pharsighted E9-150S', w: 640, h: 480, fps: 489000, apps: ['shock', 'material', 'fluid', 'weld'], url: 'pharsighted' },
  { id: 'infini', name: 'INFINICAM', w: 1246, h: 1024, fps: 988, apps: ['vision', 'line', 'motion'], url: 'infinicam' },
  { id: 'pdcam', name: 'PhotoCam Detector HR', w: 1920, h: 1080, fps: 100, apps: ['line'], url: 'detector' },
  { id: 'nem', name: 'N-EM', w: 1920, h: 1400, fps: 840, apps: ['air'], url: 'n-em' },
  { id: 'qem', name: 'Q-EM', w: 1696, h: 1710, fps: 500, apps: ['air'], url: 'q-em' },
  { id: 'sem', name: 'S-EM', w: 1280, h: 1024, fps: 500, apps: ['air'], url: 's-em' },
];
// 現象ごとの入力例 [速さ m/s, 撮影幅 mm]。診断を始めるための仮の値で、フォトロン公表値ではない
export const presets = {
  motion: [1, 200], material: [5, 50], cutting: [3, 10], weld: [1, 10], fluid: [10, 50], combustion: [20, 100], dic: [1, 100],
  bio: [5, 1000], crash: [15, 3000], shock: [500, 200], line: [1, 300], vision: [3, 500], air: [20, 5000],
};
// 出典: レンタルページ（税別・1週間・レンズ1本付属）
export const rental = [['FASTCAM Nova S20', 450000], ['FASTCAM Mini AX200', 250000], ['FASTCAM Mini UX100', 180000]];
export const shoot = 136000;
export const offices = [['tokyo', '03-3518-6271'], ['nagoya', '052-232-2149'], ['toyota', '0565-30-0029'], ['osaka', '06-7711-9066'], ['fukuoka', '092-687-5551']];
