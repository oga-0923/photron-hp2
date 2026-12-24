// 写真と映像はすべて株式会社フォトロンの著作物。複製はせず、公式サイトの画像URLと公式YouTubeを参照している。
// 公開前に許諾を得て、受け取ったデータに差し替えること。
const U = 'https://www.photron.co.jp/wp-content/uploads/';
export const photo = {
  polaris: U + '2026/10/polaris_fpmein2.jpg', orion: U + '2025/03/orions_main.jpg', novas: U + '2023/10/FASTCAM-Nova-S_img-1.png', novar: U + '2023/10/FASTCAM-Nova-R5-4K_R3-4K_img.png',
  minir: U + '2023/10/FASTCAM-Mini-R5-4K_img-1.png', miniw: U + '2025/11/Mini_W5_std-.jpg', miniax: U + '2023/10/FASTCAM-Mini-AX_img.png', miniux: U + '2023/10/FASTCAM-Mini-UX_img.png',
  mh6: U + '2023/10/FASTCAM-MH6_MH6-type-LT_img.png', e9: U + '2024/02/Pharsighted_mein.jpg', infini: U + '2023/10/INFINICAM_img.png', pdcam: U + '2024/07/detector_2407_01.png',
  nem: U + '2026/11/n-em_mein.jpg', qem: U + '2026/11/q-em_mein.jpg', sem: U + '2026/11/q-em_mein.jpg', // S-EM は公式一覧でも Q-EM と同じ写真
};
// 公式YouTube「株式会社フォトロン」の動画 [id, 題名]
export const film = {
  motion: ['8_s1ju5v7Ec', '軸受内保持器挙動可視化試験'], material: ['ScT-oZBld5E', 'CFRPのシャルピー衝撃試験'], cutting: ['0jeeqlWidVg', '10,000rpmドリル加工'], weld: ['b1D3-pZN9aU', '溶接ロボットのアーク溶接'],
  fluid: ['WOMZ5OP5Pto', '液滴微粒化'], combustion: ['eedcZK2b81E', 'ジェットエンジン模型燃焼器の火炎'], dic: ['Ub6GEdZ5Cs0', 'ハイスピードひずみ解析（DIC）：フロントガラスのひび割れ試験'], bio: ['CLxes0Og638', '血流の観察'],
  crash: ['UwPWjIwg5Rc', '自動車衝突試験（多視点同期撮影）'], shock: ['VvG4kP10GtU', 'ハイスピードひずみ解析（DIC）：飛行機の貨物室爆発試験'], line: ['d2sJ7svAtIQ', '充填ラインの挙動観察'], vision: ['7ilHWZ0UvDo', 'INFINICAMサンプル：任意パターンをトラッキングしてXY座標値をリアルタイム計算'], air: ['Ywaq1XFTs5I', '自動車及び航空機の衝突試験'],
};
export const hero = [['crash', 'MaD0r4f24bg', '4K撮影：衝突安全性能試験'], ['combustion', 'HHuDUKGS99I', 'エンジンの燃焼実験 第四弾'], ['cutting', ...film.cutting], ['fluid', ...film.fluid]];
export const caseFilm = [film.motion, ['w2nDkol1TtY', '金属3Dプリンタ用粉末のレーザ照射による溶融凝固現象の可視化'], film.crash, ['27fv4VAThig', 'テニスボールが当たった際のX型グロメットの動き']];
