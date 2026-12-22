// data.js: all test content. Every text is [Bahasa Melayu, English]. Edit this file to change what the game teaches.
const DATA = {
  /* 1. RPK: Rutin Pemeriksaan Kenderaan (before getting in). cam = which side of the car, at = hotspot on the car [x, y, z] */
  rpk: { minutes: 7, passPct: 85, items: [
    { cam: 'depan', at: [-.42, 1.12, -2.02], n: ['Cukai jalan', 'Road tax'], say: 'Cukai jalan masih sah tempoh.' },
    { cam: 'depan', at: [.1, 1.22, -1.75], n: ['Cermin hadapan', 'Front windscreen'], say: 'Cermin hadapan tidak retak dan dalam keadaan baik.' },
    { cam: 'depan', at: [.38, .97, -2.12], n: ['Pengelap cermin', 'Wipers'], say: 'Getah pengelap cermin dalam keadaan baik.' },
    { cam: 'depan', at: [.52, .68, -3.02], n: ['Lampu hadapan', 'Headlights'], say: 'Lampu hadapan tidak pecah dan dalam keadaan baik.' },
    { cam: 'depan', at: [-.6, .52, -3.05], n: ['Lampu isyarat hadapan', 'Front indicators'], say: 'Lampu isyarat hadapan tidak pecah dan dalam keadaan baik.' },
    { cam: 'depan', at: [0, .45, -3.12], n: ['Nombor plat hadapan', 'Front number plate'], say: 'Nombor plat hadapan jelas dan tidak pecah.' },
    { cam: 'depan', at: [-.25, .28, -3.1], n: ['Bampar hadapan', 'Front bumper'], say: 'Bampar hadapan kukuh dan dalam keadaan baik.' },
    { cam: 'kiri', at: [-.75, .27, -2.39], n: ['Tayar hadapan', 'Front tyre'], say: 'Bunga tayar masih tebal, angin mencukupi, fizikal tayar baik.' },
    { cam: 'kiri', at: [-.86, 1.0, -1.8], n: ['Cermin sisi', 'Door mirror'], say: 'Cermin sisi kukuh dan tidak retak.' },
    { cam: 'kiri', at: [-.75, 1.12, -.75], n: ['Pintu dan cermin tingkap', 'Doors and windows'], say: 'Pintu dan cermin tingkap boleh dibuka dan ditutup dengan baik.' },
    { cam: 'belakang', at: [0, 1.15, .35], n: ['Cermin belakang', 'Rear windscreen'], say: 'Cermin belakang tidak retak dan dalam keadaan baik.' },
    { cam: 'belakang', at: [.6, .8, .5], n: ['Lampu brek dan isyarat belakang', 'Brake and rear lights'], say: 'Lampu brek dan lampu isyarat belakang dalam keadaan baik.' },
    { cam: 'belakang', at: [0, .62, .52], n: ['Nombor plat belakang', 'Rear number plate'], say: 'Nombor plat belakang jelas dan tidak pecah.' },
    { cam: 'belakang', at: [-.35, .3, .5], n: ['Bampar belakang', 'Rear bumper'], say: 'Bampar belakang kukuh dan dalam keadaan baik.' },
    { cam: 'but', at: [.25, 1.03, .2], n: ['Tayar ganti, jek dan spanar', 'Spare tyre, jack and wrench'], say: 'Tayar ganti, jek dan pembuka nat lengkap serta boleh digunakan.' },
    { cam: 'but', at: [-.3, 1.0, .1], n: ['Segi tiga kecemasan', 'Warning triangle'], say: 'Segi tiga keselamatan ada dan dalam keadaan baik.' },
    { cam: 'enjin', at: [.08, .86, -2.62], n: ['Minyak enjin', 'Engine oil'], say: 'Paras minyak enjin mencukupi, antara tanda F dan L.' },
    { cam: 'enjin', at: [-.05, .83, -2.93], n: ['Air radiator', 'Radiator coolant'], say: 'Air radiator mencukupi. Penutup diperiksa semasa enjin sejuk sahaja.' },
    { cam: 'enjin', at: [-.5, .84, -2.75], n: ['Tangki air simpanan dan pencuci', 'Reserve and washer tank'], say: 'Air tangki simpanan dan air pencuci cermin mencukupi.' },
    { cam: 'enjin', at: [.5, .88, -2.35], n: ['Minyak brek', 'Brake fluid'], say: 'Minyak brek berada antara tanda maksimum dan minimum.' },
    { cam: 'enjin', at: [-.45, .88, -2.4], n: ['Bateri', 'Battery'], say: 'Bateri dan terminal kukuh, bersih dan dalam keadaan baik.' },
    { cam: 'enjin', at: [.36, .9, -2.62], n: ['Tali sawat dan hos', 'Belt and hoses'], say: 'Tali sawat tegang secukupnya, hos tidak bocor atau retak.' }
  ] },
  rpkCams: { depan: ['Depan', 'Front'], kiri: ['Sisi', 'Side'], belakang: ['Belakang', 'Rear'], but: ['But', 'Boot'], enjin: ['Enjin', 'Engine bay'] },

  /* 2. RSM: Rutin Sebelum Memandu (in the seat). act = control the learner must really use; none = tap to confirm */
  rsm: { passPct: 85, items: [
    { id: 'hand', t: ['Pastikan brek tangan ditarik', 'Check the handbrake is up'] },
    { id: 'seat', t: ['Laraskan tempat duduk: jarak, sandaran, kepala', 'Adjust the seat: distance, backrest, headrest'] },
    { id: 'belt', act: 'belt', t: ['Pakai tali pinggang keledar', 'Fasten the seat belt'] },
    { id: 'wheel', t: ['Tangan pada stereng, kedudukan 10 dan 2', 'Hands on the wheel at 10 and 2'] },
    { id: 'mirL', act: 'lookL', t: ['Periksa cermin sisi kiri', 'Check the left mirror'] },
    { id: 'mirC', act: 'lookC', t: ['Periksa cermin pandang belakang', 'Check the centre mirror'] },
    { id: 'mirR', act: 'lookR', t: ['Periksa cermin sisi kanan', 'Check the right mirror'] },
    { id: 'neutral', act: 'neutral', t: ['Pastikan gear bebas (N), atau P untuk auto', 'Gear in neutral, or P for auto'] },
    { id: 'keyOn', act: 'keyOn', t: ['Pusing kunci ke ON, jangan hidupkan enjin lagi', 'Turn the key to ON, do not start yet'] },
    { id: 'lamps', t: ['Lihat lampu amaran: brek tangan, bateri, minyak enjin menyala', 'See the warning lamps lit: handbrake, battery, oil'] },
    { id: 'fuel', t: ['Periksa meter minyak dan suhu', 'Check the fuel and temperature gauges'] },
    { id: 'start', act: 'start', t: ['Tekan klac (atau brek), hidupkan enjin', 'Press the clutch (or brake) and start the engine'] },
    { id: 'lampsOff', t: ['Lampu bateri dan minyak enjin padam', 'Battery and oil lamps have gone out'] },
    { id: 'sigL', act: 'sigL', t: ['Uji isyarat kiri', 'Test the left indicator'] },
    { id: 'sigR', act: 'sigR', t: ['Uji isyarat kanan', 'Test the right indicator'] },
    { id: 'light', act: 'light', t: ['Uji lampu hadapan', 'Test the headlights'] },
    { id: 'haz', act: 'haz', t: ['Uji lampu kecemasan', 'Test the hazard lights'] },
    { id: 'horn', act: 'horn', t: ['Uji hon', 'Test the horn'] },
    { id: 'wiper', act: 'wiper', t: ['Uji pengelap cermin', 'Test the wipers'] },
    { id: 'rev', act: 'rev', t: ['Tekan minyak perlahan, lihat meter rpm naik', 'Press the accelerator gently, watch the rpm rise'] }
  ] },

  /* 3. CITO: before every move-off, turn or lane change */
  cito: [['C', 'Cermin', 'Check all mirrors'], ['I', 'Isyarat', 'Signal'], ['T', 'Toleh', 'Look over your shoulder'], ['O', 'Operasi', 'Move when it is safe']],

  /* 4. Litar elements */
  litar: {
    bukit: { n: ['Bukit', 'Hill'], min: 3, d: ['Berhenti di petak kuning, tarik brek tangan, hon, kemudian naik tanpa mengundur.', 'Stop in the yellow box, handbrake, horn, then climb without rolling back.'],
      steps: [
        [['Gerak perlahan dengan gear 1 dan naik bukit.', 'Move off slowly in first gear and climb.'], ['Gerak perlahan dalam D dan naik bukit.', 'Move off slowly in D and climb.']],
        [['Tiang berada di sisi cermin kanan? Berhenti. Tayar hadapan mesti dalam petak kuning.', 'When the pole lines up with your right mirror, stop. Front tyres must be in the yellow box.']],
        [['Tarik brek tangan (Space), kemudian tekan hon (H).', 'Pull the handbrake (Space), then press the horn (H).']],
        [['Separuh klac (C) sampai kereta bergetar, tambah minyak, lepaskan brek tangan.', 'Half clutch (C) until the car trembles, add a little gas, release the handbrake.'], ['Tekan minyak sedikit, kemudian lepaskan brek tangan.', 'Press the accelerator a little, then release the handbrake.']],
        [['Naik, kemudian turun perlahan dengan brek. Jangan gear bebas.', 'Go over the top and brake gently down. Never in neutral.']]
      ] },
    parking: { n: ['Parking sisi', 'Side parking'], min: 5, d: ['Undur masuk petak kuning, hon, kemudian keluar. Jangan sentuh tiang atau garisan.', 'Reverse into the yellow box, horn, then drive out. Do not touch a pole or line.'],
      steps: [
        [['Maju lurus sehingga belakang kereta melepasi tiang kedua.', 'Drive straight until your rear has passed the second pole.']],
        [['Gear undur (R). Pusing stereng habis ke kiri dan undur perlahan.', 'Reverse gear (R). Full left lock and reverse slowly.']],
        [['Kereta senget lebih kurang 45 darjah? Luruskan stereng, undur sedikit, kemudian habis ke kanan.', 'Car at about 45 degrees? Straighten, reverse a little, then full right lock.']],
        [['Dalam petak: luruskan, berhenti, tarik brek tangan dan hon (H).', 'Inside the box: straighten up, stop, handbrake and horn (H).']],
        [['Isyarat kanan, toleh, dan keluar perlahan. Jaga tiang hadapan.', 'Signal right, look, and pull out slowly. Watch the front pole.']]
      ] },
    tiga: { n: ['Tiga penjuru', 'Three-point turn'], min: 3, d: ['Pusing balik kereta dalam tiga gerakan. Jangan langgar bebendul, jangan mati enjin.', 'Turn the car around in three moves. No kerb contact, no stalling.'],
      steps: [
        [['Maju ke kawasan pusingan. Isyarat kanan dan toleh.', 'Drive into the turning area. Signal right and look.']],
        [['1. Stereng habis ke kanan, maju sehingga hampir bebendul, berhenti.', '1. Full right lock, forward until close to the kerb, stop.']],
        [['2. Gear undur, stereng habis ke kiri, undur, berhenti.', '2. Reverse gear, full left lock, reverse, stop.']],
        [['3. Gear 1, stereng ke kanan, dan keluar melalui jalan masuk.', '3. First gear, steer right, and leave the way you came in.'], ['3. Gear D, stereng ke kanan, dan keluar melalui jalan masuk.', '3. Gear D, steer right, and leave the way you came in.']]
      ] },
    s: { n: ['Selekoh S', 'S-bend'], min: 3, d: ['Ikut lorong S. Tayar tidak boleh menyentuh bebendul.', 'Follow the S lane. No tyre may touch the kerb.'],
      steps: [[['Gear 1, sangat perlahan. Ikut bahagian luar selekoh; tayar belakang memotong ke dalam.', 'First gear, very slow. Keep to the outside of the bend; the rear tyres cut in.'], ['Gear D, kawal dengan brek. Ikut bahagian luar selekoh; tayar belakang memotong ke dalam.', 'In D, control it on the brake. Keep to the outside of the bend; the rear tyres cut in.']]] },
    z: { n: ['Selekoh Z', 'Z-bend'], min: 3, d: ['Dua selekoh 90 darjah. Tayar tidak boleh menyentuh bebendul.', 'Two 90-degree corners. No tyre may touch the kerb.'],
      steps: [[['Rapat ke luar. Bila bucu bebendul di sebelah bahu anda, pusing stereng habis.', 'Stay wide. When the inside corner is level with your shoulder, turn to full lock.']]] }
  },

  /* 5. Road test (Bahagian III) */
  road: { full: 20, pass: 16, faults: {
    belt: { m: 5, t: ['Tidak memakai tali pinggang', 'No seat belt'] },
    signal: { m: 2, t: ['Tidak memberi isyarat yang betul', 'Wrong or missing signal'] },
    mirror: { m: 1, t: ['Tidak periksa cermin atau toleh', 'Did not check mirror or look'] },
    speed: { m: 2, t: ['Melebihi had laju', 'Over the speed limit'] },
    centre: { m: 2, t: ['Melintasi garisan tengah', 'Crossed the centre line'] },
    kerb: { m: 1, t: ['Tayar keluar dari lorong kiri', 'Tyre left the lane on the left'] },
    stall: { m: 1, t: ['Enjin mati', 'Stalled the engine'] },
    cut: { m: 4, t: ['Tidak beri laluan', 'Did not give way'] },
    sigLeft: { m: 1, t: ['Isyarat tidak dimatikan', 'Signal left on'] },
    handOn: { m: 1, t: ['Memandu dengan brek tangan ditarik', 'Drove with the handbrake on'] },
    stopline: { fatal: 1, t: ['Tidak berhenti di tanda BERHENTI', 'Did not stop at a STOP sign'] },
    red: { fatal: 1, t: ['Melanggar lampu merah', 'Ran a red light'] },
    ped: { fatal: 1, t: ['Tidak berhenti untuk pejalan kaki', 'Did not stop for pedestrians'] },
    crash: { fatal: 1, t: ['Berlaku pelanggaran', 'Collision'] },
    off: { fatal: 1, t: ['Kereta keluar dari jalan', 'Left the road'] }
  } },

  /* 6. After driving */
  after: [
    { id: 'stop', act: 'stopped', t: ['Berhenti di bahu kiri, tekan brek kaki', 'Stop at the left edge, foot brake down'] },
    { id: 'hand', act: 'handOn', t: ['Tarik brek tangan', 'Pull the handbrake'] },
    { id: 'neu', act: 'neutral', t: ['Gear bebas (N), atau P untuk auto', 'Neutral, or P for auto'] },
    { id: 'sig', act: 'sigOff', t: ['Matikan isyarat, lampu dan pengelap cermin', 'Signals, lights and wipers off'] },
    { id: 'off', act: 'engineOff', t: ['Matikan enjin', 'Switch off the engine'] },
    { id: 'g1', act: 'parkGear', t: ['Masuk gear 1 supaya kereta tidak bergerak (auto kekal P)', 'Leave it in first so the car cannot roll (auto stays in P)'] },
    { id: 'belt', act: 'beltOff', t: ['Buka tali pinggang', 'Unfasten the seat belt'] },
    { id: 'look', act: 'lookR', t: ['Lihat cermin kanan dan toleh sebelum buka pintu', 'Check the right mirror and look before opening the door'] }
  ],

  /* 7. Reference shown in the handbook */
  book: {
    during: [
      ['Periksa cermin setiap 5 hingga 8 saat dan sebelum setiap brek atau selekoh.', 'Check mirrors every 5 to 8 seconds, and before every brake or turn.'],
      ['Jarak 2 saat dari kereta hadapan, 4 saat ketika hujan.', 'Keep 2 seconds behind the car in front, 4 seconds in rain.'],
      ['Tanda BERHENTI: berhenti sepenuhnya, walaupun jalan kosong.', 'STOP sign: come to a full stop, even on an empty road.'],
      ['Bulatan: beri laluan kepada kenderaan dari kanan yang sudah berada dalam bulatan.', 'Roundabout: give way to vehicles already in it, coming from your right.'],
      ['Garisan berkembar: jangan memotong atau melintas.', 'Double line: do not overtake or cross.'],
      ['Turun bukit: kekal dalam gear, jangan gear bebas.', 'Downhill: stay in gear, never coast in neutral.']
    ],
car: [['Panjang', 'Length', '3.640 m'], ['Lebar', 'Width', '1.620 m'], ['Tinggi', 'Height', '1.510 m'], ['Jarak roda', 'Wheelbase', '2.455 m'], ['Jejari pusingan', 'Turning radius', '4.5 m'], ['Berat', 'Kerb weight', '820 to 850 kg'], ['Kuasa', 'Power', '67 hp, 6000 rpm'], ['Tork', 'Torque', '91 Nm, 4400 rpm'], ['Tayar', 'Tyres', '175/65 R14'], ['Tangki', 'Fuel tank', '33 L']],
    limits: [['Kawasan sekolah', 'School zone', '30'], ['Bandar', 'Town', '50'], ['Jalan persekutuan', 'Federal road', '90'], ['Lebuh raya', 'Expressway', '110']],
    sources: [
      ['Video 1: Latihan Litar, Kereta Manual, 5 Elemen (Daus Driving Instructor)', 'https://youtu.be/FIcyt5AuVRk'],
      ['Video 2: RPK, Rutin Pemeriksaan Kenderaan (Daus Driving Instructor)', 'https://youtu.be/jc5UuRXOpms'],
      ['Video 3: Cara Mudah Belajar Memandu, Kereta Manual (Daus Driving Instructor)', 'https://youtu.be/qF0bcto1GHo'],
      ['RPK: 22 marks, pass 18.7', 'https://driveinmalaysia.com/blog/2021/routine-vehicle-inspection/'],
      ['RSM: 18 marks, pass 15.3', 'https://driveinmalaysia.com/blog/2021/routine-before-driving/'],
      ['Litar time limits and stalling rules', 'https://femlifirst.blogspot.com/2017/09/ujian-dalam-litar-mendakimenurun-bukit_30.html'],
      ['Hill: front wheel must be over half inside the yellow line', 'https://travellertothenext.blogspot.com/2014/06/'],
      ['Road test: pass mark 16/20, seat belt 5 marks', 'https://driving-school.com.my/?p=1675'],
      ['Speed limits, junctions, roundabouts (KPP01)', 'https://kpped.com/kpp01/?lang=en'],
      ['Perodua Axia dimensions, weight, tyres', 'https://paultan.org/research/perodua/axia/mk1-facelift/standard-g-1.0-mt-2017/'],
      ['Axia power and torque', 'https://www.carbase.my/perodua/axia/mk1-facelift/standard-e-1.0-mt-2017'],
      ['Axia turning radius', 'https://zigwheels.my/new-cars/perodua/axia-2017-2018/1-0l-standard-g-mt'],
      ['Four-speed auto ratios, from the Viva brochure', 'https://www.scribd.com/doc/246566355/Viva-Brochure']
    ],
    estimates: [
      ['Ukuran petak, lorong dan bukit ialah anggaran; setiap institut berbeza sedikit.', 'Box, lane and hill sizes are estimates; each institute differs a little.'],
      ['Markah setiap kesalahan jalan raya ialah reka bentuk permainan, kecuali tali pinggang (5) dan markah lulus (16/20).', 'Marks per road fault are game design, except seat belt (5) and the pass mark (16/20).'],
      ['Nisbah gear manual ialah anggaran; nisbah auto diambil daripada Perodua Viva 1.0.', 'Manual gear ratios are estimates; the auto ratios are from the Perodua Viva 1.0.'],
      ['Rupa kereta direka sendiri mengikut ukuran Axia, bukan model rasmi Perodua.', 'The car is our own design at Axia size, not an official Perodua model.'],
      ['Sumber tidak sepakat sama ada mati enjin di bukit terus gagal. Di sini ia direkod, tetapi tidak menggagalkan. Ikut arahan pegawai JPJ.', 'Sources disagree on whether stalling on the hill is a fail. Here it is recorded but not a fail. Follow your JPJ officer.'],
      ['Maksud penuh C.I.T.O. ialah tafsiran biasa; sahkan dengan cikgu anda.', 'The C.I.T.O. wording is a common reading; confirm it with your instructor.']
    ]
  }
};
if (typeof module != 'undefined') module.exports = DATA;
