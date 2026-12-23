// น้องโน้ต — original doodle character for แปะไว้ก่อน
// Each pose is composed from shared parts; `look` changes colors, hairstyle and accessories.
(function () {
  const INK = '#1b1b1b';
  const DEFAULT_LOOK = {
    hair: 'long', hairColor: '#1b1b1b', skin: '#ffffff', shirt: '#ffffff', collar: 'round',
    note: '#FFE98A', glasses: true, blush: true, buttons: false, tie: false, show: true,
  };

  const line = (d, w = 4) =>
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // two-tone hair: 'grad:<top>:<bottom>' fades from roots to tips
  let gradId = 0;
  const hairPaint = (c) => {
    if (!String(c).startsWith('grad:')) return { hc: c, defs: '' };
    const [, top, bottom] = c.split(':');
    const id = 'hairgrad' + (++gradId);
    return {
      hc: `url(#${id})`,
      defs: `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="36" x2="0" y2="140">` +
        `<stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>`,
    };
  };
  Object.assign(hairPaint, { css: (c) => {
    if (!String(c).startsWith('grad:')) return c;
    const [, top, bottom] = c.split(':');
    return `linear-gradient(180deg, ${top} 25%, ${bottom} 75%)`;
  } });

  function parts(L) {
    const { hc, defs } = hairPaint(L.hairColor);
    const outline = L.hairColor.toLowerCase() === INK ? '' : ` stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
    // outfits with sleeves: share of the arm covered, measured from the shoulder
    const sleeveLen = { polo: 34, hood: 80, suit: 80, jacket: 80 }[L.collar];
    const sleeve = (d) => !sleeveLen ? '' : [[INK, 17], [L.shirt, 10]].map(([c, w]) =>
      `<path d="${d}" pathLength="100" stroke-dasharray="${sleeveLen} 200" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    // doodle limb: thick ink outline with skin inside
    const limb = (d, cls = '') =>
      `<g class="${cls}"><path d="${d}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${d}" fill="none" stroke="${L.skin}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${sleeve(d)}</g>`;

    const hairBackShapes = {
      long: 'M100 30 C55 30 48 70 52 110 C54 140 40 160 48 185 C52 200 44 210 50 224 L150 224 C156 207 148 195 152 180 C158 155 146 140 148 110 C152 70 145 30 100 30 Z',
      bob: 'M100 30 C56 30 50 68 53 104 C54 120 56 132 70 134 L130 134 C144 132 146 120 147 104 C150 68 144 30 100 30 Z',
      pony: 'M100 32 C61 32 57 66 61 98 L139 98 C143 66 139 32 100 32 Z',
      sidepart: 'M100 30 C60 30 55 58 60 90 L67 90 L67 70 L133 70 L133 90 L140 90 C145 58 140 30 100 30 Z',
      short: 'M100 31 C60 31 56 60 61 88 L67 88 L67 70 L133 70 L133 88 L139 88 C144 60 140 31 100 31 Z',
      hime: 'M100 30 C55 30 49 70 52 110 C54 150 50 190 52 224 L148 224 C150 190 146 150 148 110 C151 70 145 30 100 30 Z',
    };
    hairBackShapes.twin = hairBackShapes.buns = hairBackShapes.pony;
    const hairFill = `fill="${hc}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
    // men's cuts: ears show, and the hair is one front piece laid over the top of the head
    const mirror = (s) => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
    const front = (d) => `<path d="${d}" ${hairFill}/>`;
    const menHair = {
      // รองทรง: short and neat with a side parting
      fade: () => front('M65 87 C61 74 61 62 64 54 C68 38 82 31 102 31 C122 31 134 40 136 54 C139 62 139 74 135 87 L131.5 87 C131 77 129 70 126 65 C116 61 106 61 97 63 C88 65 80 64 75 62 C71 68 69 77 68.5 87 Z') +
        `<path d="M80 62 Q79 49 87 40" fill="none" stroke="${L.skin}" stroke-width="2.6" stroke-linecap="round"/>`,
      // ปัดข้าง: longer fringe swept across the forehead
      swept: () => front('M64 88 C57 70 58 50 68 40 C78 29 98 26 114 30 C136 35 143 58 136 88 L131.5 88 C131.5 81 129 75 125 71 C108 74 91 68 83 56 C83 64 78 72 71 76 L68.5 88 Z'),
      // แสกกลาง: short curtains, tips flicking out at the temples
      curtain: () => front('M66 82 C64 83 61 83 59 81 C57 58 66 32 100 32 C134 32 143 58 141 81 C139 83 136 83 134 82 C130 79 128 75 127 70 C114 69 104 61 100 47 C96 61 86 69 73 70 C72 75 70 79 66 82 Z'),
      // ตั้ง: brushed up in soft tufts
      spiky: () => front('M65 87 C61 73 61 62 64 54 C61 48 62 41 66 37 C68 39 70 39 72 38 C74 31 80 26 86 24 C87 27 88 28 91 28 C97 22 107 19 115 20 C114 23 115 25 117 26 C125 25 132 28 137 33 C134 36 133 38 134 41 C139 45 141 51 140 57 C138 58 137 60 137 63 C139 71 138 79 135 87 L131.5 87 C131 77 129 70 125 65 L118 60 L110 65 L102 59 L94 65 L86 60 L76 65 C71 70 69 78 68.5 87 Z'),
      // หยิก: small curls following the head, inked as one silhouette
      curls: () => {
        const c = [];
        for (let i = 0; i <= 10; i++) { const t = Math.PI * (1.0 + i / 10); c.push([100 + 33 * Math.cos(t), 62 + 25 * Math.sin(t), 7.5]); }
        for (let i = 0; i <= 5; i++) c.push([77 + i * 9.2, 57 + (i % 2) * 2, 6.5]);
        c.push([66, 69, 6.5], [134, 69, 6.5]);
        const blob = (grow, fill) => `<ellipse cx="100" cy="48" rx="${28 + grow}" ry="${13 + grow}" fill="${fill}"/>` +
          c.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r + grow}" fill="${fill}"/>`).join('');
        return blob(1.7, INK) + blob(-1.7, hc) + line('M74 52 q4 -6 8 0 M88 45 q4 -6 8 0 M105 46 q4 -6 8 0 M118 50 q4 -6 8 0', 2.2);
      },
      // แสกกลางยาว: curtains down to the jaw
      longcurtain: () => front('M66 108 C56 104 54 90 55 76 C56 44 72 28 100 28 C128 28 144 44 145 76 C146 90 144 104 134 108 C135 98 133 88 129 80 C127 76 125 73 122 71 C111 67 103 59 100 46 C97 59 89 67 78 71 C75 73 73 76 71 80 C67 88 65 98 66 108 Z') + (outline ? line('M84 48 Q68 58 64 80 M116 48 Q132 58 136 80', 2.2) : ''),
      // หยักศก: loose waves ending beside the cheeks, shorter than the long curtains
      wavy: () => front('M66 94 C58 90 62 82 58 76 C53 68 60 62 61 54 C66 36 82 27 102 28 C126 28 138 40 140 54 C141 62 147 68 142 76 C138 82 142 90 134 94 C134 86 134 79 130 75 C125 71 126 66 121 63 C110 64 98 58 91 48 C89 57 85 60 80 63 C75 66 76 72 71 76 C67 80 67 87 66 94 Z') + (outline ? line('M99 41 Q110 50 122 50 Q130 52 132 62 M79 46 Q68 54 69 64', 2.2) : ''),
      // สกินเฮด: close to the skull with a squared hairline
      buzz: () => front('M66 82 C62 56 76 39 100 39 C124 39 138 56 134 82 L131.5 82 L129 69 L121 62 Q100 58 79 62 L71 69 L68.5 82 Z'),
    };
    // longer men's cuts also have hair hanging behind the neck (body layer)
    const menBack = {
      longcurtain: front('M62 80 C58 96 60 110 66 120 C74 124 84 122 90 116 L110 116 C116 122 126 124 134 120 C140 110 142 96 138 80 Z'),
      wavy: front('M62 72 C56 80 62 85 59 91 C57 98 62 102 68 101 C75 103 82 102 88 98 L112 98 C118 102 125 103 132 101 C138 102 143 98 141 91 C138 85 144 80 138 72 Z'),
    };
    const men = menHair[L.hair];
    const ears = `<ellipse cx="66" cy="90" rx="5" ry="7" fill="${L.skin}" stroke="${INK}" stroke-width="3.5"/>`;
    const headHair = men || ['short', 'pony', 'twin', 'buns'].includes(L.hair); // short styles tilt with the head
    const tie = (x, y, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.5" transform="rotate(${r} ${x} ${y})" fill="${L.note}" stroke="${INK}" stroke-width="3"/>`;
    // แกละ: two low pigtails hanging past the shoulders (right one is the left one mirrored)
    const pigtail = `<path d="M70 86 C54 88 44 106 46 128 C47 144 42 156 49 168 C60 158 64 144 63 128 C62 112 68 102 76 98 Z" ${hairFill}/>` +
      line('M54 112 Q51 130 54 146', 2.4);
    // ดังโงะ: two round buns on top, the head note sits between them
    const bunBall = (x) => `<circle cx="${x}" cy="42" r="15" ${hairFill}/>` + line(`M${x - 7} 37 Q${x} 32 ${x + 7} 39 M${x - 6} 46 Q${x + 1} 43 ${x + 6} 48`, 2.2);
    const hairBack = men ? mirror(ears) : (L.hair === 'buns' ? bunBall(66) + bunBall(134) : '') +
      (L.hair === 'twin' ? pigtail + `<g transform="translate(200 0) scale(-1 1)">${pigtail}</g>` : '') +
      `<path d="${hairBackShapes[L.hair] || hairBackShapes.long}" fill="${hc}"${outline}/>` +
      (L.hair === 'twin' ? tie(60, 101, 35) + tie(140, 101, -35) : '');
    // ponytail swinging out behind the right side of the head, with a hair tie
    // ponytail hangs behind the shoulders (body layer); the hair tie sits on the head
    const ponyTail = L.hair === 'pony'
      ? `<path d="M124 44 C147 40 160 60 157 86 C155 108 160 126 150 144 C144 130 135 118 137 96 C138 80 134 66 120 58 Z" fill="${hc}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
        line('M146 72 Q150 92 147 112', 2.4)
      : '';
    const bun = L.hair === 'pony'
      ? `<ellipse cx="129" cy="50" rx="6" ry="7.5" transform="rotate(-30 129 50)" fill="${L.note}" stroke="${INK}" stroke-width="3"/>`
      : '';
    const neck = `<rect x="91" y="106" width="18" height="34" fill="${L.skin}"/>` + line('M91 108 L91 140 M109 108 L109 140', 3.5);
    const shirtBase = `<path d="M56 224 C56 172 66 142 86 134 Q100 146 114 134 C134 142 144 172 144 224 Z" fill="${L.shirt}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    const flap = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>` +
      `<path d="${d}" transform="translate(200 0) scale(-1 1)" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
    const collars = {
      round: '',
      // คอปก: pointed shirt collar in the shirt color
      shirt: flap('M86 134 Q93 140 100 140 L85 155 L80 138 Z', L.shirt),
      // คอบัว: rounded white collar
      peter: flap('M86 134 Q93 140 100 140 C100 152 86 158 79 150 C75 145 77 138 86 134 Z', '#fff'),
      // คอวี
      // with a tie, the V shows a white shirt underneath (sweater-vest look)
      v: L.tie
        ? `<path d="M86 134 Q100 140 114 134 L100 162 Z" fill="#fff"/>` + line('M87 135 L100 162 L113 135', 3.5) + line('M86 134 Q93 140 100 140 Q107 140 114 134', 3)
        : `<path d="M86 134 Q100 140 114 134 L100 162 Z" fill="${L.skin}"/>` + line('M87 135 L100 162 L113 135', 3.5) + line('M91 126 L91 141 M109 126 L109 141', 3.5),
    };
    const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`;
    const neckline = line('M86 134 Q100 146 114 134', 3.5);
    const plain = !['polo', 'hood', 'suit', 'jacket'].includes(L.collar); // the rest bring their own fastenings
    Object.assign(collars, {
      // โปโล
      polo: `<path d="M94 141 L106 141 L106 170 L94 170 Z" fill="${L.shirt}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` + dot(100, 152) + dot(100, 162) + collars.shirt,
      // ฮู้ด: hood resting on the shoulders, drawstrings, front pocket
      hood: flap('M86 131 C74 134 68 143 73 151 C81 159 93 160 100 153 L100 142 Q92 141 86 131 Z', L.shirt) +
        line('M93 158 L92 176 M107 158 L108 173', 2.6) +
        `<path d="M81 192 L119 192 L127 214 L73 214 Z" fill="${L.shirt}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
      // สูท: white shirt, lapels, one button, pocket square in the note color
      suit: `<path d="M86 134 Q100 146 114 134 L100 188 Z" fill="#fff"/>` + neckline +
        (L.tie ? `<path d="M96 151 L104 151 L107 172 L100 184 L93 172 Z" fill="${L.note}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M94 143 L106 143 L104 152 L96 152 Z" fill="${L.note}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` : dot(100, 156) + dot(100, 169)) +
        flap('M86 134 L100 143 L91 152 L84 141 Z', '#fff') +
        flap('M85 135 L75 147 L82 154 L77 159 L100 189 Z', L.shirt) + line('M100 189 L100 224', 2.8) + dot(105, 199) +
        `<path d="M117 176 L120 170 L123 175 L127 170 L129 176 Z" fill="${L.note}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
      // แจ็กเก็ต: worn open over a tee
      jacket: `<path d="M86 134 Q100 146 114 134 L111 222 L89 222 Z" fill="${L.shirt.toLowerCase() === '#ffffff' ? '#D9D2C3' : '#fff'}"/>` + neckline +
        line('M88 146 L89 222 M112 146 L111 222', 3.2) + flap('M86 132 L77 138 L80 155 L91 160 L89 144 Z', L.shirt) +
        line('M70 190 L79 200 M130 190 L121 200', 2.8),
    });
    const buttonY = L.collar === 'v' ? [172, 188, 204] : [160, 175, 190, 205];
    const buttons = L.buttons && plain
      ? line(`M100 ${L.collar === 'v' ? 162 : 141} L100 224`, 2.2) +
        buttonY.map((y) => `<circle cx="104.5" cy="${y}" r="2.8" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`).join('')
      : '';
    // เนคไท: knot at the neckline, blade down the chest, in the head-note color
    const tieY = 141;
    const necktie = L.tie && plain
      ? `<path d="M100 ${tieY + 7} L106 ${tieY + 7} L109 ${tieY + 42} L100 ${tieY + 52} L91 ${tieY + 42} L94 ${tieY + 7} Z" fill="${L.note}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="M94 ${tieY} L106 ${tieY} L104 ${tieY + 9} L96 ${tieY + 9} Z" fill="${L.note}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      : '';
    const shirt = shirtBase + buttons + (collars[L.collar] || '') + necktie;
    const face = `<ellipse cx="100" cy="80" rx="33" ry="38" fill="${L.skin}" stroke="${INK}" stroke-width="4"/>`;
    // hair cap: covers the whole top of the face outline so no head line shows through the hair;
    // only the hairline (where hair meets skin) gets an ink line
    const cap = (y, hairline) => {
      const dx = 35.8 * Math.sqrt(1 - Math.pow((y - 80) / 40.8, 2));
      const L1 = (100 - dx).toFixed(1), R1 = (100 + dx).toFixed(1);
      return `<path d="M${L1} ${y} A35.8 40.8 0 ${y > 80 ? 1 : 0} 1 ${R1} ${y} L${hairline} Z" fill="${hc}"/>` +
        (outline ? line('M' + hairline, 3) : '');
    };
    const bangs = men ? men() : L.hair === 'hime'
      // หน้าม้า: straight blunt fringe with side locks framing the cheeks
      ? cap(100, '131.2 100 L127 100 C126 90 125 80 124 71 Q112 75 100 71 Q88 75 76 71 C75 80 74 90 73 100 L68.8 100')
      : L.hair === 'buns'
      ? cap(86, '134 88 C130 68 116 55 100 56 C84 55 70 68 66 88') + line('M100 42 L100 56', 2.6)
      : L.hair === 'short'
      ? cap(76, '134 76 L127 63 L119 70 L112 59 L104 67 L96 57 L88 67 L80 60 L73 70 L65 76')
      : cap(88, '134 90 C128 72 118 60 104 58 C98 68 82 76 66 88');
    const blush = L.blush ? `<ellipse cx="77" cy="103" rx="5.5" ry="3" fill="#ff9fb4" opacity=".85"/><ellipse cx="123" cy="103" rx="5.5" ry="3" fill="#ff9fb4" opacity=".85"/>` : '';
    const glasses = L.glasses
      ? `<circle cx="87" cy="90" r="10" fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="3.5"/>` +
        `<circle cx="113" cy="90" r="10" fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="3.5"/>` +
        line('M97 89 Q100 86 103 89', 3)
      : '';

    // without glasses the eyes get bigger, with a little shine, so the face doesn't look empty
    const bigEye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="5.6" fill="${INK}"/><circle cx="${x + 1.6}" cy="${y - 2}" r="1.7" fill="#fff"/>`;
    const eyes = L.glasses ? {
      dot: `<circle cx="87" cy="91" r="2.6" fill="${INK}"/><circle cx="113" cy="91" r="2.6" fill="${INK}"/>`,
      happy: line('M82.5 93 Q87 86.5 91.5 93', 3) + line('M108.5 93 Q113 86.5 117.5 93', 3),
      closed: line('M82.5 90 Q87 95 91.5 90', 3) + line('M108.5 90 Q113 95 117.5 90', 3),
      down: `<circle cx="86" cy="94" r="2.6" fill="${INK}"/><circle cx="112" cy="94" r="2.6" fill="${INK}"/>`,
    } : {
      dot: bigEye(87, 91) + bigEye(113, 91),
      happy: line('M80.5 94 Q87 84.5 93.5 94', 4) + line('M106.5 94 Q113 84.5 119.5 94', 4),
      closed: line('M80.5 90 Q87 97 93.5 90', 4) + line('M106.5 90 Q113 97 119.5 90', 4),
      down: bigEye(86, 94) + bigEye(112, 94),
    };
    const mouths = {
      smile: line('M95 107 Q100 111 105 107', 3),
      open: `<path d="M93.5 105 Q100 117 106.5 105 Z" fill="${INK}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
      o: `<ellipse cx="100" cy="108" rx="2.6" ry="3" fill="none" stroke="${INK}" stroke-width="2.6"/>`,
      tiny: line('M97.5 108 Q100 109.5 102.5 108', 2.6),
    };
    const lift = L.hair === 'buzz' ? 6 : 0; // the note sits lower on a close crop
    const headNote = () =>
      `<g class="head-note" transform="translate(0 ${lift}) rotate(-9 100 22)"><rect x="84" y="6" width="32" height="28" rx="2" fill="${L.note}" stroke="${INK}" stroke-width="3.5"/>` +
      line('M90 16 L110 16 M90 23 L104 23', 2.4) + `</g>`;

    const head = (eye, mouth, opts = {}) =>
      `<g class="head"${opts.tilt ? ` transform="rotate(${opts.tilt} 100 110)"` : ''}>` +
      (headHair ? hairBack : '') + face + bangs + bun + blush + glasses + eyes[eye] + mouths[mouth] + (opts.noNote ? '' : headNote()) + `</g>`;

    return { limb, head, body: defs + (menBack[L.hair] || '') + ponyTail + (headHair ? '' : hairBack) + neck + shirt };
  }

  const sparkle = (x, y, s = 1) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 Q2 -2 10 0 Q2 2 0 10 Q-2 2 -10 0 Q-2 -2 0 -10 Z" fill="#FFD84D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;

  const poses = {
    idle: ({ limb, head, body }) =>
      body + limb('M66 150 Q57 178 62 206') + limb('M134 150 Q143 178 138 206') + head('dot', 'smile'),

    wave: ({ limb, head, body }) =>
      body + limb('M66 150 Q57 178 62 206') + limb('M134 150 Q156 136 160 104', 'wave-arm') + head('happy', 'open') +
      `<g class="wave-lines">${line('M172 92 l9 -5', 3)}${line('M175 104 l10 0', 3)}</g>`,

    write: ({ limb, head, body }, c) =>
      body +
      `<g transform="rotate(-5 100 186)"><rect x="76" y="166" width="50" height="38" rx="2" fill="${c || '#FFC6D3'}" stroke="${INK}" stroke-width="3.5"/>` +
      line('M84 178 L116 178 M84 188 L108 188', 2.4) + `</g>` +
      limb('M66 150 Q68 182 88 190') +
      `<g class="pencil"><path d="M114 186 L128 156" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M114 186 L128 156" stroke="#FFD84D" stroke-width="4" stroke-linecap="round"/></g>` +
      limb('M134 150 Q138 176 116 184') + head('down', 'tiny'),

    cheer: ({ limb, head, body }) =>
      body + limb('M66 150 Q46 128 44 96') + limb('M134 150 Q154 128 156 96') + head('happy', 'open') +
      sparkle(24, 70, 1.1) + sparkle(178, 62, 0.9) + sparkle(32, 130, 0.7) + sparkle(170, 130, 0.75),

    carry: ({ limb, head, body }, c) =>
      body +
      `<g class="lifted"><rect x="58" y="-8" width="84" height="56" rx="3" fill="${c || '#BDE3FF'}" stroke="${INK}" stroke-width="4" transform="rotate(3 100 20)"/>` +
      line('M72 12 L124 14 M72 26 L112 28', 2.6) + `</g>` +
      limb('M66 150 Q42 112 64 46') + limb('M134 150 Q158 112 136 46') + head('dot', 'o', { noNote: true }),

    sleep: ({ limb, head, body }) =>
      body + limb('M66 150 Q70 186 96 192') + limb('M134 150 Q130 186 104 192') + head('closed', 'o', { tilt: -9 }) +
      `<g class="zzz" font-family="Mali, sans-serif" font-weight="700" fill="${INK}">` +
      `<text x="146" y="54" font-size="22">Z</text><text x="164" y="34" font-size="16">z</text><text x="176" y="18" font-size="12">z</text></g>`,

    drink: ({ limb, head, body }) =>
      body + limb('M66 150 Q57 178 62 206') + limb('M134 150 Q156 148 148 128') +
      `<path d="M137 98 L157 98 L154 130 L140 130 Z" fill="#fff" fill-opacity=".75" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>` +
      `<path d="M138.6 108 L155.4 108 L154 128.6 L141.2 128.6 Z" fill="#9ED4F5"/>` +
      line('M143 113 L143 122', 2.2) +
      head('happy', 'smile'),

    tea: ({ limb, head, body }) =>
      body +
      `<g class="steam">${line('M94 158 q-5 -6 0 -12 q5 -6 0 -12', 3)}${line('M106 160 q-5 -6 0 -12 q5 -6 0 -12', 3)}</g>` +
      `<rect x="86" y="166" width="28" height="28" rx="5" fill="#fff" stroke="${INK}" stroke-width="3.5"/>` +
      `<path d="M114 172 q10 0 10 8 q0 8 -10 8" fill="none" stroke="${INK}" stroke-width="3.5"/>` +
      `<rect x="86" y="172" width="28" height="7" fill="#C9F0C2"/>` +
      limb('M66 150 Q68 182 88 182') + limb('M134 150 Q132 182 112 184') + head('happy', 'smile'),
  };

  window.Character = {
    DEFAULT_LOOK,
    render(pose, color, look) {
      const L = { ...DEFAULT_LOOK, ...(look || {}) };
      const fn = poses[pose] || poses.idle;
      return `<svg viewBox="0 -16 200 240" xmlns="http://www.w3.org/2000/svg" class="pose-${pose}" aria-hidden="true">${fn(parts(L), color)}</svg>`;
    },
    // head-and-shoulders preview, used for the hairstyle picker
    thumb(look) {
      const L = { ...DEFAULT_LOOK, ...(look || {}) };
      return `<svg viewBox="46 -12 108 136" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${poses.idle(parts(L))}</svg>`;
    },
    // chest preview, used for the collar picker
    thumbTop(look) {
      const L = { ...DEFAULT_LOOK, ...(look || {}), hair: 'short', buttons: false, tie: false };
      return `<svg viewBox="58 112 84 105" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${poses.idle(parts(L))}</svg>`;
    },
    poses: Object.keys(poses),
    swatch: hairPaint.css,
  };
})();
