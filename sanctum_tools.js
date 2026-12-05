(function() {
    const _origAlert = window.alert;
    window.alert = function(msg) {
        if (String(msg || '').includes('launch parameters')) return;
        return _origAlert ? _origAlert.apply(this, arguments) : undefined;
    };

    const PLANETS_BY_DAY = [
        { name: 'Солнце ☉', color: '#ffe066', mantra: 'Свет, воля и внутреннее сияние' },
        { name: 'Луна ☽', color: '#c4b5fd', mantra: 'Интуиция, покой и глубина' },
        { name: 'Марс ♂', color: '#f87171', mantra: 'Решимость, защита и действие' },
        { name: 'Меркурий ☿', color: '#38bdf8', mantra: 'Ясный разум, слово и удача в делах' },
        { name: 'Юпитер ♃', color: '#fbbf24', mantra: 'Изобилие, рост и покровительство' },
        { name: 'Венера ♀', color: '#f472b6', mantra: 'Гармония, любовь и притяжение' },
        { name: 'Сатурн ♄', color: '#94a3b8', mantra: 'Фундамент, границы и мудрость' }
    ];

    const INTENT_LABELS = {
        protect: 'ОБЕРЕГ ЗАЩИТЫ',
        wealth: 'КЛЮЧ ДОСТАТКА',
        love: 'ПЕЧАТЬ ЛЮБВИ',
        clarity: 'ЗНАК ЯСНОСТИ',
        luck: 'ВЕКТОР УДАЧИ',
        calm: 'ПЕЧАТЬ ПОКОЯ',
        energy: 'ИМПУЛЬС СИЛЫ',
        intuition: 'ЗОВ ИНТУИЦИИ'
    };

    const GOALS_BY_PRESET = {
        self: [
            ['protect', '🛡️ Защита'], ['wealth', '💰 Достаток'], ['love', '💞 Любовь'],
            ['clarity', '🧠 Ясность'], ['luck', '🍀 Удача'], ['calm', '🧘 Спокойствие'],
            ['energy', '🔥 Энергия'], ['intuition', '🌙 Интуиция']
        ],
        pair: [
            ['love', '💞 Любовь и страсть'], ['protect', '🛡️ Защита союза'],
            ['calm', '🧘 Гармония и покой'], ['wealth', '💰 Общий достаток']
        ],
        home: [
            ['protect', '🛡️ Защита дома'], ['wealth', '💰 Достаток и уют'],
            ['calm', '🧘 Покой и гармония'], ['energy', '🔥 Тёплая энергия']
        ],
        road: [
            ['protect', '🛡️ Безопасный путь'], ['luck', '🍀 Зелёный свет'],
            ['clarity', '🧠 Ясность за рулём']
        ],
        work: [
            ['wealth', '💰 Прибыль и рост'], ['luck', '🍀 Удача в сделках'],
            ['clarity', '🧠 Верные решения'], ['protect', '🛡️ Защита бизнеса'],
            ['energy', '🔥 Прорыв и энергия']
        ],
        shield: [
            ['protect', '🛡️ Щит от негатива'], ['calm', '🧘 Защита от стресса'],
            ['clarity', '🧠 Чистый фокус']
        ],
        pet: [
            ['protect', '🛡️ Защита и здоровье'], ['calm', '🧘 Спокойствие'],
            ['luck', '🍀 Долгих лет и удачи']
        ]
    };


    const SEPHIROT_NODES = [
        [0, -0.84], [0.46, -0.56], [-0.46, -0.56],
        [0.46, -0.14], [-0.46, -0.14], [0, 0.04],
        [0.46, 0.34], [-0.46, 0.34], [0, 0.56], [0, 0.86]
    ];
    const SEPHIROT_ALL_PATHS = [
        [0,1],[0,2],[0,5],[1,2],[1,3],[1,5],[2,4],[2,5],
        [3,4],[3,5],[3,6],[4,5],[4,7],[5,6],[5,7],[5,8],
        [6,7],[6,8],[6,9],[7,8],[7,9],[8,9]
    ];

    function reduceArcana22(n) {
        let v = Math.abs(Math.round(Number(n) || 0));
        while (v > 22) v = String(v).split('').reduce((a, b) => a + Number(b), 0);
        return v === 0 ? 22 : v;
    }

    function computeFallbackPlanetsLon(birthDate) {
        const d = new Date((birthDate || '1993-05-15') + 'T12:00:00Z');
        const days = (isNaN(d.getTime()) ? 0 : (d.getTime() - 946728000000) / 86400000);
        return {
            Sun: (280.46 + 0.9856474 * days) % 360,
            Moon: (218.32 + 13.176396 * days) % 360,
            Mercury: (252.25 + 4.0923344 * days) % 360,
            Venus: (181.98 + 1.6021302 * days) % 360,
            Mars: (355.45 + 0.5240208 * days) % 360,
            Jupiter: (34.40 + 0.0830853 * days) % 360,
            Saturn: (49.94 + 0.0334442 * days) % 360
        };
    }



    function openModal(titleText, buildFn) {
        const sheet = document.getElementById('magic-bottom-sheet');
        const title = document.getElementById('sheet-title');
        const body = document.getElementById('sheet-text');
        if (!sheet || !title || !body) return;
        title.textContent = titleText;
        body.textContent = '';
        buildFn(body);
        sheet.classList.add('active');
        sheet.style.display = 'flex';
        sheet.style.zIndex = '100070';
    }

    function hashSeed(s) {
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return Math.abs(h >>> 0);
    }

    function extractSigilConsonants(rawName) {
        const clean = (rawName || 'ASTRAL').toUpperCase().replace(/[^A-ZА-ЯЁ]/g, '');
        const vowels = new Set('AEIOUYАЕЁИОУЫЭЮЯЬЪ'.split(''));
        const seen = new Set();
        const out = [];
        for (const ch of clean) {
            if (!vowels.has(ch) && !seen.has(ch)) {
                seen.add(ch);
                out.push(ch);
            }
        }
        return out.length >= 3 ? out : (clean.split('').slice(0, 6));
    }

        // Каноническая таблица Пифагора (1..9) и настоящие Магические Квадраты Агриппы (3×3 .. 9×9)
    const PYTHAGORAS_MAP = {
        A:1,J:1,S:1, А:1,И:1,С:1,Ъ:1,
        B:2,K:2,T:2, Б:2,Й:2,Т:2,Ы:2,
        C:3,L:3,U:3, В:3,К:3,У:3,Ь:3,
        D:4,M:4,V:4, Г:4,Л:4,Ф:4,Э:4,
        E:5,N:5,W:5, Д:5,М:5,Х:5,Ю:5,
        F:6,O:6,X:6, Е:6,Ё:6,Н:6,Ц:6,Я:6,
        G:7,P:7,Y:7, Ж:7,О:7,Ч:7,
        H:8,Q:8,Z:8, З:8,П:8,Ш:8,
        I:9,R:9,     Р:9,Щ:9
    };

    function buildAgrippaSquare(n) {
        // Классическая Камея Сатурна 3×3 и Юпитера 4×4 Агриппы + каноничный сиамский/двойной метод для 5..9
        if (n === 3) return [[4,9,2],[3,5,7],[8,1,6]];
        if (n === 4) return [[4,14,15,1],[9,7,6,12],[5,11,10,8],[16,2,3,13]];
        const grid = Array.from({ length: n }, () => Array(n).fill(0));
        if (n % 2 === 1) {
            let r = 0, c = Math.floor(n / 2);
            for (let num = 1; num <= n * n; num++) {
                grid[r][c] = num;
                const nr = (r - 1 + n) % n, nc = (c + 1) % n;
                if (grid[nr][nc] !== 0) r = (r + 1) % n;
                else { r = nr; c = nc; }
            }
            return grid;
        }
        // Двойной чётный (8×8 Меркурия)
        let num = 1;
        for (let r = 0; r < n; r++) {
            for (let c = 0; c < n; c++) {
                const inCorner = (r % 4 === c % 4) || ((r % 4) + (c % 4) === 3);
                grid[r][c] = inCorner ? (n * n + 1 - num) : num;
                num++;
            }
        }
        return grid;
    }

    function computeMasterPoints(name, birthDate, method, cx, cy, R_IN, kameaSize, planetsLon) {
        const letters = extractSigilConsonants(name);
        const cleanDigits = (birthDate || '1993-05-15').replace(/\D/g, '').split('').map(Number);
        const pts = [];
        const extra = {};

        const rawNums = letters.map(ch => PYTHAGORAS_MAP[ch] || ((ch.charCodeAt(0) % 9) + 1));
        cleanDigits.forEach(d => { if (d > 0 && rawNums.length < 8) rawNums.push(d); });
        while (rawNums.length < 6) rawNums.push(((rawNums.length * 3) % 9) + 1);

        const seq = [];
        rawNums.forEach(v => { if (seq[seq.length - 1] !== v) seq.push(v); });

        if (method === 'kamea') {
            const size = Math.max(3, Math.min(9, Number(kameaSize) || 6));
            const square = buildAgrippaSquare(size);
            const maxVal = size * size;
            const step = (R_IN * 1.16) / (size - 1);
            const startX = cx - (R_IN * 1.16) / 2;
            const startY = cy - (R_IN * 1.16) / 2;

            seq.forEach((v, idx) => {
                const targetNum = ((v - 1) * Math.floor(maxVal / 9) + (idx * 3) + 1) % maxVal || maxVal;
                let foundR = 0, foundC = 0;
                for (let r = 0; r < size; r++) {
                    for (let c = 0; c < size; c++) {
                        if (square[r][c] === targetNum) { foundR = r; foundC = c; }
                    }
                }
                pts.push({ x: startX + foundC * step, y: startY + foundR * step });
            });
        } else if (method === 'natalstar') {
            const lons = (planetsLon && Object.keys(planetsLon).length >= 5) ? planetsLon : computeFallbackPlanetsLon(birthDate);
            const order = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
            const degs = [];
            order.forEach(pk => {
                const deg = ((Number(lons[pk]) || 0) + 360) % 360;
                const radAng = ((180 - deg) * Math.PI) / 180;
                const rOrb = R_IN * 0.80;
                pts.push({ x: cx + Math.cos(radAng) * rOrb, y: cy + Math.sin(radAng) * rOrb, deg });
                degs.push(deg);
            });
            const links = [];
            for (let i = 0; i < pts.length; i++) {
                for (let j = i + 1; j < pts.length; j++) {
                    const diff = Math.abs(((degs[i] - degs[j] + 180 + 360) % 360) - 180);
                    if (diff <= 10 || Math.abs(diff - 60) <= 7 || Math.abs(diff - 90) <= 7 || Math.abs(diff - 120) <= 8 || Math.abs(diff - 180) <= 8) {
                        links.push([i, j]);
                    }
                }
            }
            if (links.length < 3) {
                for (let i = 0; i < pts.length; i++) links.push([i, (i + 2) % pts.length]);
            }
            extra.aspectLinks = links;
        } else if (method === 'arcana') {
            const parts = (birthDate || '1993-05-15').split('-').map(Number);
            const y = parts[0] || 1993, m = parts[1] || 5, d = parts[2] || 15;
            const a = reduceArcana22(d);
            const b = reduceArcana22(m);
            const c = reduceArcana22(String(y).split('').reduce((s, x) => s + Number(x), 0));
            const e = reduceArcana22(a + b + c);
            const center = reduceArcana22(a + b + c + e);
            const tl = reduceArcana22(a + b);
            const tr = reduceArcana22(b + c);
            const br = reduceArcana22(c + e);
            const bl = reduceArcana22(e + a);
            const octAngles = [Math.PI, -Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25, 0, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75];
            octAngles.forEach(ang => {
                pts.push({ x: cx + Math.cos(ang) * (R_IN * 0.84), y: cy + Math.sin(ang) * (R_IN * 0.84) });
            });
            extra.arcanaCore = [a, b, c, e, center, tl, tr, br, bl];
        } else if (method === 'sephirot') {
            const allPts = SEPHIROT_NODES.map(([nx, ny]) => ({ x: cx + nx * R_IN, y: cy + ny * R_IN }));
            const activeSet = new Set();
            seq.forEach((v, idx) => activeSet.add((v + idx) % 10));
            activeSet.add(0); activeSet.add(5); activeSet.add(9);
            const orderedIdx = Array.from(activeSet).sort((a, b) => a - b);
            orderedIdx.forEach(i => pts.push(allPts[i]));
            extra.allSephirot = allPts;
        } else {
            seq.forEach((v, idx) => {
                const ring = idx % 3;
                const rad = ring === 0 ? R_IN * 0.84 : (ring === 1 ? R_IN * 0.58 : R_IN * 0.34);
                const ang = (((v * 2 + idx) % 22) / 22) * Math.PI * 2 - Math.PI / 2;
                pts.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad });
            });
        }
        return { pts, letters, extra };
    }

        function render3DTalismanCanvas(canvas, opts) {
        const W = canvas.width = 1080;
        const H = canvas.height = 1920;
        const cx = 540, cy = 885;
        const ctx = canvas.getContext('2d');

        const mode = opts.mode || 'express';
        const style = opts.style || 'sigil';
        const method = opts.method || 'rosecross';
        const isNeon = opts.finish === 'neon';
        const rawName = (opts.name || 'Путник').trim();
        const goal = opts.goal || 'protect';
        const birthDate = opts.birthDate || '1993-05-15';
        const dayInfo = opts.dayInfo || PLANETS_BY_DAY[0];
        const todayIso = new Date().toISOString().split('T')[0];

        const seedStr = mode === 'master'
            ? ('MASTER_' + rawName.toLowerCase() + '_' + birthDate + '_' + method)
            : ('EXP_' + rawName.toLowerCase() + '_' + goal + '_' + style + '_' + todayIso);

        let hash = hashSeed(seedStr);
        const nextRand = () => {
            hash = (Math.imul(hash, 1664525) + 1013904223) >>> 0;
            return hash / 4294967296;
        };

        const METALS = {
            gold:    { core: '#fffbeb', gold: '#f5d061', mid: '#c59633', bronze: '#6b440c', disc1: '#523c16', disc2: '#1f1507', gem1: '#e879f9', gem2: '#7e22ce', gem3: '#3b0764', glow: '#a855f7' },
            silver:  { core: '#ffffff', gold: '#f1f5f9', mid: '#94a3b8', bronze: '#334155', disc1: '#334155', disc2: '#0f172a', gem1: '#7dd3fc', gem2: '#0284c7', gem3: '#082f49', glow: '#38bdf8' },
            emerald: { core: '#ecfdf5', gold: '#6ee7b7', mid: '#10b981', bronze: '#064e3b', disc1: '#184536', disc2: '#061a14', gem1: '#fde047', gem2: '#d97706', gem3: '#451a03', glow: '#10b981' },
            ruby:    { core: '#fff1f2', gold: '#fda4af', mid: '#e11d48', bronze: '#881337', disc1: '#4a1625', disc2: '#17060b', gem1: '#fef08a', gem2: '#ea580c', gem3: '#431407', glow: '#e11d48' },
            amethyst:{ core: '#faf5ff', gold: '#e9d5ff', mid: '#a855f7', bronze: '#581c87', disc1: '#371a57', disc2: '#11071f', gem1: '#67e8f9', gem2: '#0891b2', gem3: '#164e63', glow: '#9333ea' }
        };
        const pal = METALS[opts.metal] || METALS.gold;

        ctx.clearRect(0, 0, W, H);
        if (opts.bgImg) {
            ctx.save();
            ctx.filter = 'brightness(0.86) contrast(1.06)';
            const scale = Math.max(W / opts.bgImg.width, H / opts.bgImg.height);
            const w = opts.bgImg.width * scale, h = opts.bgImg.height * scale;
            ctx.drawImage(opts.bgImg, (W - w) / 2, (H - h) / 2, w, h);
            ctx.restore();
            const over = ctx.createRadialGradient(cx, cy, 240, cx, cy, 980);
            over.addColorStop(0, 'rgba(9, 7, 16, 0.14)');
            over.addColorStop(1, 'rgba(5, 4, 10, 0.52)');
            ctx.fillStyle = over;
            ctx.fillRect(0, 0, W, H);
        } else {
            const grad = ctx.createRadialGradient(cx, cy, 60, cx, cy, 980);
            grad.addColorStop(0, '#251747');
            grad.addColorStop(0.55, '#0d091f');
            grad.addColorStop(1, '#040308');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            for (let i = 0; i < 160; i++) {
                ctx.fillStyle = i % 3 === 0 ? pal.gold : 'rgba(255,255,255,0.6)';
                ctx.globalAlpha = 0.2 + nextRand() * 0.65;
                ctx.beginPath();
                ctx.arc(nextRand() * W, nextRand() * H, 1 + nextRand() * 2.2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        const R_OUT = 420, R_GROOVE = 352, R_IN = 324;
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.filter = 'blur(28px)';
        ctx.beginPath();
        ctx.arc(cx + 12, cy + 28, R_OUT + 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.save();
        if (isNeon) {
            const discGrad = ctx.createRadialGradient(cx - 90, cy - 110, 40, cx, cy, R_OUT);
            discGrad.addColorStop(0, 'rgba(36, 26, 62, 0.94)');
            discGrad.addColorStop(1, 'rgba(8, 6, 16, 0.98)');
            ctx.fillStyle = discGrad;
            ctx.beginPath(); ctx.arc(cx, cy, R_OUT, 0, Math.PI * 2); ctx.fill();
            for (let z = 5; z >= 0; z--) {
                ctx.strokeStyle = z > 2 ? pal.bronze : (z === 0 ? pal.core : pal.gold);
                ctx.lineWidth = z === 0 ? 3 : 5;
                ctx.beginPath(); ctx.arc(cx + z * 0.7, cy + z, R_OUT, 0, Math.PI * 2); ctx.stroke();
            }
        } else {
            const outerMetal = ctx.createLinearGradient(cx - R_OUT, cy - R_OUT, cx + R_OUT, cy + R_OUT);
            outerMetal.addColorStop(0, pal.core);
            outerMetal.addColorStop(0.3, pal.gold);
            outerMetal.addColorStop(0.7, pal.mid);
            outerMetal.addColorStop(1, pal.bronze);
            ctx.fillStyle = outerMetal;
            ctx.beginPath(); ctx.arc(cx, cy, R_OUT, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = pal.bronze; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(cx, cy, R_OUT - 3, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = pal.core; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, cy, R_OUT - 8, 0, Math.PI * 2); ctx.stroke();
        }
        for (let t = 0; t < 144; t++) {
            const a = (Math.PI * 2 * t) / 144;
            const len = t % 12 === 0 ? 18 : (t % 3 === 0 ? 11 : 6);
            ctx.strokeStyle = isNeon ? pal.gold : (t % 12 === 0 ? pal.bronze : 'rgba(20,12,4,0.55)');
            ctx.globalAlpha = isNeon ? 0.65 : 1;
            ctx.lineWidth = t % 12 === 0 ? 2.5 : 1.3;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * (R_GROOVE + 4), cy + Math.sin(a) * (R_GROOVE + 4));
            ctx.lineTo(cx + Math.cos(a) * (R_GROOVE + 4 + len), cy + Math.sin(a) * (R_GROOVE + 4 + len));
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        const GLYPHS = (mode === 'express' && style === 'runes')
            ? 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'.split('')
            : ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','☉','☽','☿','♀','♂','♃','♄','♅','♆','♇','☊','☋'];
        ctx.font = 'bold 24px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let g = 0; g < 24; g++) {
            const ga = (Math.PI * 2 * g) / 24 - Math.PI / 2;
            const gr = (R_OUT + R_GROOVE) * 0.5 + 4;
            const gx = cx + Math.cos(ga) * gr;
            const gy = cy + Math.sin(ga) * gr;
            ctx.save();
            ctx.translate(gx, gy);
            ctx.rotate(ga + Math.PI / 2);
            if (isNeon) {
                ctx.fillStyle = pal.gold;
                ctx.fillText(GLYPHS[g % GLYPHS.length], 0, 0);
            } else {
                ctx.fillStyle = pal.bronze;
                ctx.fillText(GLYPHS[g % GLYPHS.length], 1, 1.5);
                ctx.fillStyle = '#1a1005';
                ctx.fillText(GLYPHS[g % GLYPHS.length], 0, 0);
            }
            ctx.restore();
        }
        ctx.restore();

        ctx.save();
        if (isNeon) {
            ctx.strokeStyle = pal.gold; ctx.lineWidth = 2; ctx.globalAlpha = 0.7;
            ctx.beginPath(); ctx.arc(cx, cy, R_GROOVE, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy, R_IN, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = pal.glow; ctx.globalAlpha = 0.22;
            const petals = (mode === 'express' && style === 'mandala') ? 12 : 6;
            for (let p = 0; p < petals; p++) {
                const pa = (Math.PI * 2 * p) / petals;
                ctx.beginPath();
                ctx.arc(cx + Math.cos(pa) * (R_IN * 0.45), cy + Math.sin(pa) * (R_IN * 0.45), R_IN * 0.45, 0, Math.PI * 2);
                ctx.stroke();
            }
        } else {
            ctx.fillStyle = '#07050c';
            ctx.beginPath(); ctx.arc(cx, cy, R_GROOVE, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = pal.gold; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(cx, cy, R_IN + 4, 0, Math.PI * 2); ctx.stroke();

            const innerDisc = ctx.createRadialGradient(cx - 70, cy - 80, 20, cx, cy, R_IN);
            innerDisc.addColorStop(0, pal.mid);
            innerDisc.addColorStop(0.55, pal.disc1);
            innerDisc.addColorStop(1, pal.disc2);
            ctx.fillStyle = innerDisc;
            ctx.beginPath(); ctx.arc(cx, cy, R_IN, 0, Math.PI * 2); ctx.fill();
            ctx.clip();

            ctx.strokeStyle = 'rgba(0, 0, 0, 0.34)';
            ctx.lineWidth = 1.4;
            for (let r = 45; r < R_IN; r += 11) {
                ctx.beginPath();
                for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.08) {
                    const wave = Math.sin(a * 24 + r * 0.15) * 4.5;
                    const px = cx + Math.cos(a) * (r + wave);
                    const py = cy + Math.sin(a) * (r + wave);
                    if (a === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();
            }
        }
        ctx.restore();

        let points = [];
        let formulaLetters = [];
        let masterExtra = {};
        if (mode === 'master') {
            const res = computeMasterPoints(rawName, birthDate, method, cx, cy, R_IN * 0.86, opts.kameaSize, opts.planetsLon);
            points = res.pts;
            formulaLetters = res.letters;
            masterExtra = res.extra || {};
        } else if (style === 'compass') {
            for (let i = 0; i < 8; i++) {
                const ang = (Math.PI * 2 * i) / 8 - Math.PI / 2;
                const rad = (i % 2 === 0 ? 0.84 : 0.72) * R_IN;
                points.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad });
            }
        } else if (style === 'crystal') {
            for (let i = 0; i < 8; i++) {
                const ang = (Math.PI * 2 * i) / 8 - Math.PI / 2;
                points.push({ x: cx + Math.cos(ang) * (R_IN * 0.84), y: cy + Math.sin(ang) * (R_IN * 0.84) });
            }
            for (let i = 0; i < 4; i++) {
                const ang = (Math.PI * 2 * i) / 4 - Math.PI / 4;
                points.push({ x: cx + Math.cos(ang) * (R_IN * (0.36 + nextRand() * 0.14)), y: cy + Math.sin(ang) * (R_IN * (0.36 + nextRand() * 0.14)) });
            }
        } else if (style === 'lunar') {
            for (let i = 0; i < 8; i++) {
                const ang = (Math.PI * 2 * i) / 8 - Math.PI / 2;
                points.push({ x: cx + Math.cos(ang) * (R_IN * 0.76), y: cy + Math.sin(ang) * (R_IN * 0.76) });
            }
        } else if (style === 'solar') {
            for (let i = 0; i < 12; i++) {
                const ang = (Math.PI * 2 * i) / 12 - Math.PI / 2;
                const rad = (i % 2 === 0 ? 0.86 : 0.62) * R_IN;
                points.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad });
            }
        } else {
            const count = style === 'mandala' ? 12 : 8;
            for (let i = 0; i < count; i++) {
                const ang = (Math.PI * 2 * i) / count - Math.PI / 2 + (style === 'glyph' ? 0 : (nextRand() - 0.5) * 0.35);
                const rad = style === 'glyph' ? (R_IN * 0.78) : (i % 2 === 0 ? R_IN * 0.80 : R_IN * (0.46 + nextRand() * 0.22));
                points.push({ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad });
            }
        }


        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const drawWovenPath = (pathFn) => {
            if (isNeon) {
                ctx.shadowColor = pal.glow; ctx.shadowBlur = 30;
                ctx.strokeStyle = pal.glow; ctx.lineWidth = 13;
                pathFn(0, 0); ctx.stroke();
                ctx.shadowColor = pal.gold; ctx.shadowBlur = 14;
                ctx.strokeStyle = pal.gold; ctx.lineWidth = 6;
                pathFn(0, 0); ctx.stroke();
                ctx.shadowBlur = 0;
                ctx.strokeStyle = pal.core; ctx.lineWidth = 2.2;
                pathFn(0, 0); ctx.stroke();
            } else {
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.82)'; ctx.lineWidth = 18;
                pathFn(3, 5); ctx.stroke();
                ctx.strokeStyle = pal.bronze; ctx.lineWidth = 14;
                pathFn(0, 0); ctx.stroke();
                ctx.strokeStyle = pal.gold; ctx.lineWidth = 9;
                pathFn(-0.5, -0.5); ctx.stroke();
                ctx.strokeStyle = pal.bronze; ctx.lineWidth = 2.2;
                pathFn(0, 0); ctx.stroke();
                ctx.strokeStyle = pal.core; ctx.lineWidth = 1.4;
                pathFn(-1.5, -1.5); ctx.stroke();
            }
        };

        if (mode === 'master' && method === 'kamea') {
            const sq = R_IN * 1.05;
            const kSize = Math.max(3, Math.min(9, Number(opts.kameaSize) || 6));
            const st = sq / (kSize - 1);
            ctx.strokeStyle = 'rgba(255, 224, 102, 0.28)';
            ctx.lineWidth = 1.8;
            for (let i = 0; i < kSize; i++) {
                ctx.beginPath(); ctx.moveTo(cx - sq / 2 + i * st, cy - sq / 2); ctx.lineTo(cx - sq / 2 + i * st, cy + sq / 2); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(cx - sq / 2, cy - sq / 2 + i * st); ctx.lineTo(cx + sq / 2, cy - sq / 2 + i * st); ctx.stroke();
            }
        } else if (mode === 'master' && method === 'sephirot' && masterExtra.allSephirot) {
            ctx.strokeStyle = 'rgba(255, 224, 102, 0.22)';
            ctx.lineWidth = 1.6;
            SEPHIROT_ALL_PATHS.forEach(([i1, i2]) => {
                ctx.beginPath();
                ctx.moveTo(masterExtra.allSephirot[i1].x, masterExtra.allSephirot[i1].y);
                ctx.lineTo(masterExtra.allSephirot[i2].x, masterExtra.allSephirot[i2].y);
                ctx.stroke();
            });
        } else if (!isNeon) {

            drawWovenPath((dx, dy) => {
                ctx.beginPath();
                for (let k = 0; k < 4; k++) {
                    const rot = (Math.PI * k) / 4;
                    ctx.save();
                    ctx.translate(cx + dx, cy + dy);
                    ctx.rotate(rot);
                    ctx.ellipse(0, 0, R_IN * 0.84, R_IN * 0.42, 0, 0, Math.PI * 2);
                    ctx.restore();
                }
            });
        }

        drawWovenPath((dx, dy) => {
            ctx.beginPath();
            if (mode === 'express' && style === 'runes') {
                ctx.moveTo(cx + dx, cy - R_IN * 0.82 + dy);
                ctx.lineTo(cx + dx, cy + R_IN * 0.82 + dy);
                points.forEach((pt, idx) => {
                    const yOff = cy - R_IN * 0.52 + (idx / points.length) * (R_IN * 1.04);
                    ctx.moveTo(cx + dx, yOff + dy);
                    ctx.lineTo(pt.x + dx, pt.y + dy);
                });
            } else if (mode === 'express' && style === 'compass') {
                points.forEach((pt, i) => {
                    const ang = (Math.PI * 2 * i) / 8 - Math.PI / 2;
                    const len = Math.hypot(pt.x - cx, pt.y - cy);
                    const ux = Math.cos(ang), uy = Math.sin(ang);
                    const px = -uy, py = ux;
                    ctx.moveTo(cx + dx, cy + dy);
                    ctx.lineTo(pt.x + dx, pt.y + dy);

                    const tier1 = len * 0.48;
                    const w1 = 22 + (i % 2) * 10;
                    ctx.moveTo(cx + ux * tier1 - px * w1 + dx, cy + uy * tier1 - py * w1 + dy);
                    ctx.lineTo(cx + ux * (tier1 + 22) + dx, cy + uy * (tier1 + 22) + dy);
                    ctx.lineTo(cx + ux * tier1 + px * w1 + dx, cy + uy * tier1 + py * w1 + dy);

                    const tier2 = len * 0.76;
                    const w2 = 30 - (i % 3) * 5;
                    ctx.moveTo(cx + ux * tier2 - px * w2 + dx, cy + uy * tier2 - py * w2 + dy);
                    ctx.lineTo(cx + ux * (tier2 + 26) + dx, cy + uy * (tier2 + 26) + dy);
                    ctx.lineTo(cx + ux * tier2 + px * w2 + dx, cy + uy * tier2 + py * w2 + dy);

                    if (i % 2 === 0) {
                        const tipBase = len * 0.90;
                        ctx.moveTo(cx + ux * tipBase - px * 16 + dx, cy + uy * tipBase - py * 16 + dy);
                        ctx.lineTo(pt.x + dx, pt.y + dy);
                        ctx.lineTo(cx + ux * tipBase + px * 16 + dx, cy + uy * tipBase + py * 16 + dy);
                    }
                });
                        } else if (mode === 'express' && style === 'crystal') {
                [0, 2, 4, 6, 0].forEach((idx, k) => {
                    if (k === 0) ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                    else ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                });
                [1, 3, 5, 7, 1].forEach((idx, k) => {
                    if (k === 0) ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                    else ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                });
                [8, 9, 10, 11, 8].forEach((idx, k) => {
                    if (k === 0) ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                    else ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                });
                for (let k = 0; k < 4; k++) {
                    ctx.moveTo(points[8 + k].x + dx, points[8 + k].y + dy);
                    ctx.lineTo(points[k * 2 + 1].x + dx, points[k * 2 + 1].y + dy);
                }
            } else if (mode === 'express' && style === 'lunar') {
                ctx.arc(cx + dx, cy + dy, R_IN * 0.44, 0, Math.PI * 2);
                let idx = Math.floor(nextRand() * 8);
                ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                for (let s = 0; s < 8; s++) {
                    idx = (idx + 3) % 8;
                    ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                }
                ctx.closePath();
            } else if (mode === 'express' && style === 'solar') {
                points.forEach((pt, i) => {
                    ctx.moveTo(cx + dx, cy + dy);
                    ctx.lineTo(pt.x + dx, pt.y + dy);
                    const nxt = points[(i + 1) % 12];
                    ctx.moveTo(pt.x + dx, pt.y + dy);
                    ctx.lineTo(nxt.x + dx, nxt.y + dy);
                });
            } else if (mode === 'master' && method === 'natalstar') {
                (masterExtra.aspectLinks || []).forEach(([i1, i2]) => {
                    ctx.moveTo(points[i1].x + dx, points[i1].y + dy);
                    ctx.lineTo(points[i2].x + dx, points[i2].y + dy);
                });
            } else if (mode === 'master' && method === 'arcana') {
                [0, 2, 4, 6, 0].forEach((idx, k) => {
                    if (k === 0) ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                    else ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                });
                [1, 3, 5, 7, 1].forEach((idx, k) => {
                    if (k === 0) ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                    else ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                });
                ctx.moveTo(points[0].x + dx, points[0].y + dy); ctx.lineTo(points[4].x + dx, points[4].y + dy);
                ctx.moveTo(points[2].x + dx, points[2].y + dy); ctx.lineTo(points[6].x + dx, points[6].y + dy);
            } else if (mode === 'master') {
                points.forEach((pt, idx) => {
                    if (idx === 0) ctx.moveTo(pt.x + dx, pt.y + dy);
                    else ctx.lineTo(pt.x + dx, pt.y + dy);
                });
           
            } else {
                let idx = Math.floor(nextRand() * points.length);
                ctx.moveTo(points[idx].x + dx, points[idx].y + dy);
                for (let s = 0; s < (style === 'mandala' ? points.length : 8); s++) {
                    idx = style === 'mandala' ? ((idx + 5) % points.length) : ((idx + 2 + Math.floor(nextRand() * 3)) % points.length);
                    ctx.lineTo(points[idx].x + dx, points[idx].y + dy);
                }
                if (style === 'mandala') ctx.closePath();
            }
        });
        ctx.restore();


        if (!isNeon) {
            [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(ang => {
                const mx = cx + Math.cos(ang) * (R_IN * 0.72);
                const my = cy + Math.sin(ang) * (R_IN * 0.72);
                ctx.save();
                ctx.translate(mx, my);
                ctx.rotate(ang + Math.PI * 0.5);
                ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
                ctx.fillStyle = pal.gold;
                ctx.strokeStyle = pal.bronze; ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(0, 0, 26, 0.25 * Math.PI, 1.75 * Math.PI, false);
                ctx.arc(10, 0, 21, 1.65 * Math.PI, 0.35 * Math.PI, true);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                ctx.restore();
            });
        }

        points.forEach((pt, idx) => {
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 8;
            ctx.fillStyle = pal.gold;
            ctx.beginPath(); ctx.arc(pt.x, pt.y, idx === 0 ? 13 : 10, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = pal.bronze; ctx.lineWidth = 2; ctx.stroke();
            ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 10;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, idx === 0 ? 7.5 : 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });

        if (!isNeon) {
            const R_GEM = 76;
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
            ctx.fillStyle = pal.gold;
            ctx.beginPath(); ctx.arc(cx, cy, R_GEM + 10, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = pal.bronze; ctx.lineWidth = 3; ctx.stroke();

            const gemGrad = ctx.createRadialGradient(cx - 22, cy - 24, 8, cx, cy, R_GEM);
            gemGrad.addColorStop(0, pal.gem1);
            gemGrad.addColorStop(0.55, pal.gem2);
            gemGrad.addColorStop(1, pal.gem3);
            ctx.fillStyle = gemGrad;
            ctx.beginPath(); ctx.arc(cx, cy, R_GEM, 0, Math.PI * 2); ctx.fill();

            ctx.clip();
            for (let f = 0; f < 12; f++) {
                const a1 = (Math.PI * 2 * f) / 12;
                const a2 = (Math.PI * 2 * (f + 1)) / 12;
                ctx.fillStyle = f % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.22)';
                ctx.beginPath();
                ctx.moveTo(cx + Math.cos(a1) * (R_GEM * 0.52), cy + Math.sin(a1) * (R_GEM * 0.52));
                ctx.lineTo(cx + Math.cos(a1) * R_GEM, cy + Math.sin(a1) * R_GEM);
                ctx.lineTo(cx + Math.cos(a2) * R_GEM, cy + Math.sin(a2) * R_GEM);
                ctx.lineTo(cx + Math.cos(a2) * (R_GEM * 0.52), cy + Math.sin(a2) * (R_GEM * 0.52));
                ctx.closePath();
                ctx.fill();
            }
            ctx.fillStyle = 'rgba(255,255,255,0.55)';
            ctx.beginPath();
            ctx.ellipse(cx - 24, cy - 26, 20, 10, -Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        const displayName = rawName.toUpperCase();
        const isPairInput = /[&+]/.test(rawName);
        const intentTitle = isPairInput ? 'ПЕЧАТЬ СОЮЗА' : (INTENT_LABELS[goal] || 'ЛИЧНЫЙ ОБЕРЕГ');
        const subBadge = mode === 'master'
            ? ('ВЕЧНАЯ СИГИЛА ЛИЧНОСТИ • ' + birthDate.split('-').reverse().join('.'))
            : (intentTitle + ' • ' + dayInfo.name.toUpperCase());


        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.gold;
        ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 14;
        ctx.font = 'bold 42px Georgia, serif';
        ctx.fillText('✦ ' + displayName + ' ✦', cx, 1415);

        ctx.fillStyle = pal.core;
        ctx.font = 'bold 23px Georgia, serif';
        ctx.fillText(subBadge, cx, 1463);

        let bottomSub = '«' + dayInfo.mantra + '»';
        if (mode === 'master') {
            if (method === 'arcana' && masterExtra.arcanaCore) {
                bottomSub = 'Арканы Судьбы: ' + masterExtra.arcanaCore.slice(0, 5).join(' · ');
            } else if (method === 'natalstar') {
                bottomSub = 'Карта неба рождения • ' + formulaLetters.join(' · ');
            } else {
                bottomSub = 'Код согласных: ' + formulaLetters.join(' · ');
            }
        }
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'italic 24px Georgia, serif';
        ctx.fillText(bottomSub, cx, 1511);


        ctx.fillStyle = 'rgba(226, 194, 117, 0.72)';
        ctx.font = '22px sans-serif';
        ctx.fillText('Книга Теней и Звёзд • @yznaigoroskop_bot', cx, 1565);
        ctx.restore();

        return { formulaLetters };
    }


        
    window.openSigilGeneratorTool = function(initialMode) {
        const oldStudio = document.getElementById('fullscreen-sigil-studio');
        if (oldStudio) oldStudio.remove();

        const p = JSON.parse(localStorage.getItem('astro_user_profile') || 'null');
        const defaultName = p?.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник';
        const defaultDate = p?.date || '1993-05-15';
        const dayInfo = PLANETS_BY_DAY.at(new Date().getDay());

        const state = {
            mode: initialMode || 'express',
            style: 'sigil',
            method: 'rosecross',
            metal: 'gold',
            finish: 'neon',
            name: defaultName,
            goal: 'protect',
            birthDate: defaultDate,
            kameaSize: 6,
            planetLabel: '',
            bgImg: null
        };


        const studio = document.createElement('div');
        studio.id = 'fullscreen-sigil-studio';
        studio.style.cssText = 'position:fixed;inset:0;z-index:100060;background:radial-gradient(circle at top,#1a1333 0%,#07050e 75%);display:flex;flex-direction:column;overflow-y:auto;padding:12px 14px 24px 14px;box-sizing:border-box;';

        studio.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;white-space:nowrap;flex-shrink:0;">
                <button type="button" id="sigil-studio-close" style="padding:7px 12px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(226,194,117,0.35);color:#ffe066;font-size:12.5px;font-weight:bold;cursor:pointer;">← Назад</button>
                <span style="color:#ffe066;font-family:'Philosopher',serif;font-size:15px;font-weight:bold;">🧿 Мастерская Сигил</span>
                <button type="button" id="sigil-studio-help" style="padding:6px 10px;border-radius:10px;background:rgba(167,139,250,0.14);border:1px solid rgba(167,139,250,0.45);color:#e9d5ff;font-size:11.5px;font-weight:bold;cursor:pointer;">📖 Справочник</button>

            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(13,10,20,0.85);padding:4px;border-radius:12px;border:1px solid rgba(226,194,117,0.28);margin-bottom:10px;">
                <button type="button" data-smode="express" style="padding:8px 6px;border-radius:9px;border:none;background:linear-gradient(135deg,#e2c275,#b89343);color:#090710;font-weight:bold;font-size:12px;cursor:pointer;">⚡ Талисман Дня</button>
<button type="button" data-smode="master" style="padding:8px 6px;border-radius:9px;border:none;background:transparent;color:#cbd5e1;font-weight:bold;font-size:12px;cursor:pointer;">👑 Код Судьбы</button>

            </div>
            <div style="display:flex;justify-content:center;align-items:center;gap:12px;margin:4px 0 10px 0;">
                <div id="studio-bgs-left" style="display:flex;flex-direction:column;gap:12px;"></div>
                <canvas id="studio-sigil-canvas" style="width:214px;height:380px;border-radius:20px;border:1.5px solid #e2c275;box-shadow:0 16px 40px rgba(0,0,0,0.85),0 0 24px rgba(168,85,247,0.28);background:#06050c;flex-shrink:0;"></canvas>
                <div id="studio-bgs-right" style="display:flex;flex-direction:column;gap:12px;"></div>
            </div>

            <div id="studio-formula-hint" style="text-align:center;color:#a78bfa;font-size:11.5px;margin-bottom:8px;"></div>
            <div style="display:flex;flex-direction:column;gap:8px;max-width:420px;width:100%;margin:0 auto;">
                <div style="display:flex;gap:8px;">
                    <input id="studio-name-inp" type="text" value="${defaultName.replace(/"/g, '&quot;')}" placeholder="Имя или слово силы..." style="flex:1.2;height:38px;padding:0 12px;background:#0d0a14;color:#ffe066;border:1px solid rgba(226,194,117,0.4);border-radius:11px;font-size:13px;">
                    <select id="studio-goal-sel" style="flex:1;height:38px;padding:0 8px;background:#0d0a14;color:#fff;border:1px solid rgba(226,194,117,0.4);border-radius:11px;font-size:12.5px;">
                        <option value="protect">🛡️ Защита</option>
                        <option value="wealth">💰 Достаток</option>
                        <option value="love">💞 Любовь</option>
                        <option value="clarity">🧠 Ясность</option>
                        <option value="luck">🍀 Удача</option>
                        <option value="calm">🧘 Спокойствие</option>
                        <option value="energy">🔥 Энергия</option>
                        <option value="intuition">🌙 Интуиция</option>
                    </select>
                    <input id="studio-date-inp" type="date" value="${defaultDate}" style="display:none;flex:1;height:38px;padding:0 8px;background:#0d0a14;color:#fff;border:1px solid rgba(226,194,117,0.4);border-radius:11px;font-size:12.5px;">
                </div>
                <div id="studio-express-row2" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                    <select id="studio-preset-sel" style="width:100%;height:38px;padding:0 8px;background:#0d0a14;color:#e2c275;border:1px solid rgba(226,194,117,0.4);border-radius:11px;font-size:12.5px;">
                        <option data-ptype="self" value="${defaultName.replace(/"/g, '&quot;')}">👤 Моё имя</option>
                        <option data-ptype="pair" value="${defaultName.replace(/"/g, '&quot;')} &amp; ">💞 Для пары</option>
                        <option data-ptype="home" value="Мой дом">🏠 Мой дом</option>
                        <option data-ptype="road" value="Авто и путь">🚗 Авто / Путь</option>
                        <option data-ptype="work" value="Моё дело">💼 Моё дело</option>
                        <option data-ptype="shield" value="Цифровой щит">📱 Цифровой щит</option>
                        <option data-ptype="pet" value="Мой питомец">🐾 Мой питомец</option>
                    </select>

                    <select id="studio-style-sel" style="width:100%;height:38px;padding:0 8px;background:#0d0a14;color:#ffe066;border:1px solid rgba(226,194,117,0.4);border-radius:11px;font-size:12.5px;">
                        <option value="sigil">🧿 Сигила</option>
                        <option value="runes">ᚠ Руны</option>
                        <option value="compass">🧭 Вегвизир</option>
                        <option value="crystal">💎 Кристалл</option>
                        <option value="mandala">🌸 Мандала</option>
                        <option value="lunar">🌙 Лунные фазы</option>
                        <option value="solar">🌞 Солярный диск</option>
                        <option value="glyph">🪐 Глиф</option>
                    </select>
                </div>
                <div id="studio-master-methods" style="display:none;width:100%;">
                    <select id="studio-method-sel" style="width:100%;height:38px;padding:0 10px;background:#0d0a14;color:#ffe066;border:1px solid rgba(226,194,117,0.4);border-radius:11px;font-size:12.5px;">
                        <option value="rosecross">🌹 Роза и Крест (22 лепестка)</option>
                        <option value="kamea">🔢 Магический Квадрат Агриппы</option>
                        <option value="natalstar">🌌 Натальная Звезда Аспектов (swisseph)</option>
                        <option value="arcana">🃏 Октаграмма Арканов (Матрица Судьбы)</option>
                        <option value="sephirot">🌳 Древо Сефирот (10 сфер и 22 пути)</option>
                    </select>
                </div>

                <div style="display:flex;gap:8px;">
                    <input type="file" id="studio-bg-file" accept="image/*" style="display:none;">
                    <button type="button" id="studio-bg-btn" style="flex:1;padding:8px;border-radius:10px;background:rgba(167,139,250,0.14);border:1px solid rgba(167,139,250,0.4);color:#c4b5fd;font-size:12px;cursor:pointer;">🖼️ Свой фон (фото из галереи)</button>
                    <button type="button" id="studio-bg-reset" style="display:none;padding:8px 12px;border-radius:10px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;font-size:12px;cursor:pointer;">✖ Космос</button>
                </div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:2px;">
                    <button type="button" id="studio-send-btn" class="main-gold-btn" style="padding:11px 6px;border-radius:12px;font-size:12.5px;">📲 Себе в чат</button>
                    <button type="button" id="studio-share-friend-btn" style="padding:11px 6px;border-radius:12px;border:1px solid #ffe066;background:linear-gradient(135deg,rgba(168,85,247,0.28),rgba(226,194,117,0.22));color:#ffe066;font-weight:bold;font-size:12.5px;cursor:pointer;">🎁 Отправить другу</button>
</div>

            </div>
        `;
        document.body.appendChild(studio);

        const cv = document.getElementById('studio-sigil-canvas');
        const hintEl = document.getElementById('studio-formula-hint');
        const nameInp = document.getElementById('studio-name-inp');
        const goalSel = document.getElementById('studio-goal-sel');
        const dateInp = document.getElementById('studio-date-inp');
        const expRow2 = document.getElementById('studio-express-row2');
        const presetSel = document.getElementById('studio-preset-sel');
        const styleSel = document.getElementById('studio-style-sel');
        const mstBox = document.getElementById('studio-master-methods');
        const methodSel = document.getElementById('studio-method-sel');

        let lastKeyQuery = '';
        async function refreshStudio() {
            state.name = nameInp.value; state.goal = goalSel.value; state.birthDate = dateInp.value;

            if (state.mode === 'master') {
                const qKey = 'v2_' + state.birthDate + '|' + (p?.time || '12:00') + '|' + (p?.lat || 55.7558) + '|' + (p?.lon || 37.6173);
                if (qKey !== lastKeyQuery) {
                    lastKeyQuery = qKey;
                    const cached = sessionStorage.getItem('natal_sigil_' + qKey);
                    if (cached) {
                        const ans = JSON.parse(cached);
                        state.kameaSize = ans.kamea_size || 6;
                        state.planetLabel = ans.planet_label || '';
                        state.planetsLon = ans.planets_lon || null;
                    } else {
                        try {
                            const r = await fetch('/api/v1/oracle/natal-sigil-key', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    date: state.birthDate,
                                    time: p?.time || '12:00',
                                    lat: parseFloat(p?.lat) || 55.7558,
                                    lon: parseFloat(p?.lon) || 37.6173
                                })
                            });
                            const ans = await r.json();
                            if (ans.status === 'ok') {
                                sessionStorage.setItem('natal_sigil_' + qKey, JSON.stringify(ans));
                                state.kameaSize = ans.kamea_size || 6;
                                state.planetLabel = ans.planet_label || '';
                                state.planetsLon = ans.planets_lon || null;
                            }
                        } catch (e) {}
                    }
                }
            }

            const info = render3DTalismanCanvas(cv, { ...state, dayInfo });
            if (methodSel) {
                const kameaOpt = methodSel.querySelector('option[value="kamea"]');
                if (kameaOpt) kameaOpt.textContent = `🔢 Магический Квадрат Агриппы (${state.kameaSize}×${state.kameaSize})`;
            }
            const planetTxt = state.planetLabel ? ` • Камея: ${state.planetLabel} (${state.kameaSize}×${state.kameaSize})` : '';
            hintEl.textContent = state.mode === 'master'
                ? ('🏛️ Вечная формула: ' + info.formulaLetters.join(' → ') + planetTxt)
                : ('⚡ Управитель суток: ' + dayInfo.name + ' • Обновляется ежедневно');
            const miniCv = document.getElementById('bento-mini-sigil');
            if (miniCv) render3DTalismanCanvas(miniCv, { mode: 'express', style: 'sigil', finish: 'neon', name: state.name, goal: 'protect', dayInfo });
        }

        function syncGoalsForPreset(ptype) {
            const list = GOALS_BY_PRESET[ptype] || GOALS_BY_PRESET.self;
            const prevVal = goalSel.value;
            goalSel.innerHTML = list.map(([val, lbl]) => `<option value="${val}">${lbl}</option>`).join('');
            goalSel.value = list.some(([v]) => v === prevVal) ? prevVal : list[0][0];
        }

        if (presetSel) {
            presetSel.onchange = () => {
                const opt = presetSel.options[presetSel.selectedIndex];
                syncGoalsForPreset(opt?.dataset?.ptype || 'self');
                nameInp.value = presetSel.value;
                giftRecipientName = '';
                shareFriendBtn.textContent = '🎁 Отправить другу';
                refreshStudio();
                if (presetSel.value.endsWith('& ')) nameInp.focus();
            };
        }

        if (styleSel) {
            styleSel.onchange = () => {
                state.style = styleSel.value;
                refreshStudio();
            };
        }
        if (methodSel) {
            methodSel.onchange = () => {
                state.method = methodSel.value;
                refreshStudio();
            };
        }

        function setStudioMode(m) {
            state.mode = m;
            studio.querySelectorAll('[data-smode]').forEach(b => {
                const act = b.dataset.smode === m;
                b.style.background = act ? 'linear-gradient(135deg,#e2c275,#b89343)' : 'transparent';
                b.style.color = act ? '#090710' : '#cbd5e1';
            });
            goalSel.style.display = m === 'express' ? 'block' : 'none';
            dateInp.style.display = m === 'master' ? 'block' : 'none';
            if (expRow2) expRow2.style.display = m === 'express' ? 'grid' : 'none';
            mstBox.style.display = m === 'master' ? 'block' : 'none';
            refreshStudio();
        }

        studio.querySelectorAll('[data-smode]').forEach(b => b.onclick = () => setStudioMode(b.dataset.smode));


        nameInp.oninput = () => {
            giftRecipientName = '';
            shareFriendBtn.textContent = '🎁 Отправить другу';
            refreshStudio();
        };
        goalSel.onchange = refreshStudio;
        dateInp.onchange = refreshStudio;


        const fileInp = document.getElementById('studio-bg-file');
        const bgReset = document.getElementById('studio-bg-reset');
        const bgBtn = document.getElementById('studio-bg-btn');
        bgBtn.onclick = () => fileInp.click();
        bgReset.onclick = () => { state.bgImg = null; fileInp.value = ''; bgReset.style.display = 'none'; setActivePresetThumb('cosmos'); bgBtn.textContent = '🖼️ Свой фон (фото из галереи)'; refreshStudio(); };
        fileInp.onchange = (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => { state.bgImg = img; bgReset.style.display = 'block'; setActivePresetThumb(''); bgBtn.textContent = '✅ Свой фон загружен'; refreshStudio(); };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        };
        const SIDE_PRESETS = [
            { id: 'cosmos', url: '', thumb: 'radial-gradient(circle,#2e1065,#06050c)', icon: '🌌' },
            { id: 'bg1', url: 'bg/bg1.jpg?v=1' },
            { id: 'bg2', url: 'bg/bg2.jpg?v=1' },
            { id: 'bg3', url: 'bg/bg3.jpg?v=1' },
            { id: 'bg4', url: 'bg/bg4.jpg?v=1' },
            { id: 'bg5', url: 'bg/bg5.jpg?v=1' },
            { id: 'bg6', url: 'bg/bg6.jpg?v=1' },
            { id: 'bg7', url: 'bg/bg7.jpg?v=1' }
        ];

        function setActivePresetThumb(activeId) {
            document.querySelectorAll('.sigil-side-bg-btn').forEach(btn => {
                const isAct = btn.dataset.bgid === activeId;
                btn.style.border = isAct ? '2px solid #ffe066' : '1px solid rgba(255,255,255,0.22)';
                btn.style.boxShadow = isAct ? '0 0 14px rgba(255,224,102,0.55)' : 'none';
                btn.style.transform = isAct ? 'scale(1.08)' : 'scale(1)';
                const badge = btn.querySelector('.sigil-bg-check');
                if (badge) badge.style.display = isAct ? 'flex' : 'none';
            });
        }

        const leftCol = document.getElementById('studio-bgs-left');
        const rightCol = document.getElementById('studio-bgs-right');
        leftCol.style.gap = '14px';
        rightCol.style.gap = '6px';

        // СПРАВА: вертикальный ряд из 6 фонов (44×44 px, чтобы все 6 аккуратно влезли по высоте холста)
        SIDE_PRESETS.forEach(pr => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'sigil-side-bg-btn';
            btn.dataset.bgid = pr.id;
            btn.style.cssText = 'position:relative;width:38px;height:38px;border-radius:11px;padding:0;cursor:pointer;transition:all 0.2s ease;background-size:cover;background-position:center;display:flex;align-items:center;justify-content:center;font-size:17px;' +
                (pr.url ? `background-image:url('${pr.url}');` : `background:${pr.thumb};`);
            if (pr.icon) btn.textContent = pr.icon;

            const check = document.createElement('span');
            check.className = 'sigil-bg-check';
            check.textContent = '✓';
            check.style.cssText = 'position:absolute;top:-5px;right:-5px;width:16px;height:16px;border-radius:50%;background:#ffe066;color:#090710;font-size:10px;font-weight:bold;display:none;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.8);';
            btn.appendChild(check);

            btn.onclick = () => {
                setActivePresetThumb(pr.id);
                if (!pr.url) {
                    state.bgImg = null;
                    fileInp.value = '';
                    bgReset.style.display = 'none';
                    bgBtn.textContent = '🖼️ Свой фон (фото из галереи)';
                    refreshStudio();
                    return;
                }
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    state.bgImg = img;
                    bgReset.style.display = 'block';
                    bgBtn.textContent = '🖼️ Свой фон (фото из галереи)';
                    refreshStudio();
                };
                img.src = pr.url;
            };

            rightCol.appendChild(btn);
        });
        setActivePresetThumb('cosmos');

        // СЛЕВА: вертикальный ряд из 5 драгоценных металлов
        const METAL_BTNS = [
            { id: 'gold',     title: 'Золото',   grad: 'linear-gradient(135deg,#ffe066,#b45309)' },
            { id: 'silver',   title: 'Платина',  grad: 'linear-gradient(135deg,#f8fafc,#64748b)' },
            { id: 'emerald',  title: 'Изумруд',  grad: 'linear-gradient(135deg,#6ee7b7,#047857)' },
            { id: 'ruby',     title: 'Рубин',    grad: 'linear-gradient(135deg,#fda4af,#be123c)' },
            { id: 'amethyst', title: 'Аметист',  grad: 'linear-gradient(135deg,#d8b4fe,#6b21a8)' }
        ];

        function setActiveMetal(mid) {
            state.metal = mid;
            document.querySelectorAll('.sigil-metal-btn').forEach(b => {
                const act = b.dataset.mid === mid;
                b.style.transform = act ? 'scale(1.16)' : 'scale(1)';
                b.style.boxShadow = act ? '0 0 14px #ffe066' : '0 2px 6px rgba(0,0,0,0.6)';
                b.style.border = act ? '2px solid #ffffff' : '1.5px solid rgba(255,255,255,0.28)';
            });
            refreshStudio();
        }

        METAL_BTNS.forEach(m => {
            const mb = document.createElement('button');
            mb.type = 'button';
            mb.className = 'sigil-metal-btn';
            mb.dataset.mid = m.id;
            mb.title = m.title;
            mb.style.cssText = `width:34px;height:34px;border-radius:50%;padding:0;cursor:pointer;background:${m.grad};transition:all 0.2s ease;`;
            mb.onclick = () => setActiveMetal(m.id);
            leftCol.appendChild(mb);
        });
        setActiveMetal('gold');
        const finDivider = document.createElement('div');
        finDivider.style.cssText = 'width:24px;height:1px;background:rgba(226,194,117,0.3);margin:2px auto;';
        leftCol.appendChild(finDivider);

        const FINISH_BTNS = [
            { id: 'jewelry', icon: '👑', title: 'Ювелирная чеканка' },
            { id: 'neon',    icon: '✨', title: 'Неоновый эфир' }
        ];

        function setActiveFinish(fid) {
            state.finish = fid;
            document.querySelectorAll('.sigil-finish-btn').forEach(b => {
                const act = b.dataset.fid === fid;
                b.style.border = act ? '2px solid #ffe066' : '1px solid rgba(255,255,255,0.22)';
                b.style.background = act ? 'rgba(226,194,117,0.25)' : '#0d0a14';
                b.style.boxShadow = act ? '0 0 12px rgba(255,224,102,0.5)' : 'none';
                b.style.transform = act ? 'scale(1.12)' : 'scale(1)';
            });
            refreshStudio();
        }

        FINISH_BTNS.forEach(f => {
            const fb = document.createElement('button');
            fb.type = 'button';
            fb.className = 'sigil-finish-btn';
            fb.dataset.fid = f.id;
            fb.title = f.title;
            fb.textContent = f.icon;
            fb.style.cssText = 'width:34px;height:34px;border-radius:10px;padding:0;cursor:pointer;font-size:16px;display:flex;align-items:center;justify-content:center;transition:all 0.2s ease;';
            fb.onclick = () => setActiveFinish(f.id);
            leftCol.appendChild(fb);
        });
        setActiveFinish('neon');




     
        
        document.getElementById('sigil-studio-close').onclick = () => studio.remove();
        document.getElementById('sigil-studio-help').onclick = () => {
            openModal('📖 Как устроен твой Талисман', (b) => {
                b.innerHTML = [
                    '<div style="display:flex;flex-direction:column;gap:12px;font-size:13px;line-height:1.55;color:#cbd5e1;text-align:left;">',
                    '  <div style="background:rgba(226,194,117,0.08);border:1px solid rgba(226,194,117,0.3);border-radius:12px;padding:10px 12px;">',
                    '    <div style="color:#ffe066;font-weight:bold;margin-bottom:4px;">🧿 Зачем нужна Сигила на заставке?</div>',
                    '    Это не случайный красивый узор, а твой личный символ-оберег, собранный из букв имени, чисел рождения и твоей цели. Когда ставишь его на экран блокировки, каждый взгляд на телефон мягко возвращает фокус на твоё желание.',
                    '  </div>',
                    '  <div style="background:rgba(167,139,250,0.08);border:1px solid rgba(167,139,250,0.3);border-radius:12px;padding:10px 12px;">',
                    '    <div style="color:#c4b5fd;font-weight:bold;margin-bottom:4px;">⚡ Два режима на выбор</div>',
                    '    • <b>Талисман Дня</b> — делается под конкретную задачу прямо сейчас: для себя, для пары (<i>Имя &amp; Имя</i>), защиты дома, авто, дела или питомца.<br>',
                    '    • <b>Код Судьбы</b> — твоя постоянная личная печать на всю жизнь. Она строится по неизменным согласным имени и точной дате рождения.',
                    '  </div>',
                    '  <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:10px 12px;">',
                    '    <div style="color:#ffe066;font-weight:bold;margin-bottom:4px;">✨ Рисунки и расчёты простыми словами</div>',
                    '    • <b>Сигила, Руны и Глиф</b> — строгие графические знаки и рунические формулы под твою цель.<br>',
                    '    • <b>Вегвизир и Кристалл</b> — древний скандинавский компас (чтобы не сбиться с пути) и 8-лучевой кристалл баланса.<br>',
                    '    • <b>Мандала, Луна и Соляр</b> — мягкие узоры гармонии, лунных фаз и солнечной энергии.<br>',
                    '    • <b>5 систем в Коде Судьбы</b> — перевод имени и даты в узор через древнюю «Розу и Крест», числовые квадраты Агриппы, карту твоих планет при рождении, арканы Матрицы Судьбы или 10 сфер Древа Жизни.',
                    '  </div>',
                    '</div>'
                ].join('');
            });
        };



        const sendBtn = document.getElementById('studio-send-btn');
        sendBtn.onclick = async () => {
            const userId = window.getGrimoireUserId ? window.getGrimoireUserId() : 0;
            const dataUrl = cv.toDataURL('image/jpeg', 0.92);
            if (userId > 0) {
                sendBtn.disabled = true; sendBtn.textContent = '⏳ Отправляем обои в Telegram...';
                try {
                    const res = await fetch('/api/v1/oracle/send-sigil', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ user_id: userId, image_data: dataUrl })
                    });
                    const ans = await res.json();
                    if (ans.status === 'ok') {
                        sendBtn.textContent = '✅ Обои отправлены в чат бота!';
                        alert('🧿 Персональные обои 1080×1920 отправлены вам в личный чат с ботом без сжатия!');
                        setTimeout(() => { sendBtn.disabled = false; sendBtn.textContent = '📲 Отправить обои в чат бота (1080×1920)'; }, 3000);
                        return;
                    }
                } catch (e) {}
                sendBtn.disabled = false; sendBtn.textContent = '📲 Отправить обои в чат бота (1080×1920)';
            }
            const link = document.createElement('a');
            link.download = 'talisman_' + new Date().toISOString().split('T')[0] + '.jpg';
            link.href = dataUrl; link.click();
        };

        let giftRecipientName = '';

        async function executeFriendShare() {
            const userId = window.getGrimoireUserId ? window.getGrimoireUserId() : 0;
            const dataUrl = cv.toDataURL('image/jpeg', 0.90);
            if (!userId || !window.Telegram?.WebApp?.shareMessage) {
                alert('⚠️ Отправка по контактам доступна в обновлённой версии Telegram.');
                return;
            }
            shareFriendBtn.disabled = true;
            shareFriendBtn.textContent = '⏳ Готовим подарок...';
            try {
                const res = await fetch('/api/v1/oracle/prepare-share-sigil', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        user_id: userId,
                        image_data: dataUrl,
                        target_name: nameInp.value.trim()
                    })
                });
                const ans = await res.json();
                if (ans.status === 'ok' && ans.prepared_id) {
                    giftRecipientName = '';
                    window.Telegram.WebApp.shareMessage(ans.prepared_id, (sent) => {
                        if (sent) alert('🎁 Талисман успешно отправлен другу!');
                    });
                } else {
                    alert('❌ Не удалось подготовить отправку.');
                }
            } catch (e) {
                alert('❌ Ошибка сети при подготовке подарка.');
            }
            shareFriendBtn.disabled = false;
            shareFriendBtn.textContent = '🎁 Отправить другу';

        }

        const shareFriendBtn = document.getElementById('studio-share-friend-btn');
        shareFriendBtn.onclick = () => {
            // Если имя друга уже введено и настроено — сразу открываем выбор контакта!
            if (giftRecipientName && nameInp.value.trim() === giftRecipientName) {
                executeFriendShare();
                return;
            }

            const curName = nameInp.value.trim() || defaultName;
            openModal('🎁 Талисман в подарок другу', (b) => {
                b.innerHTML = [
                    '<div style="display:flex;flex-direction:column;gap:10px;text-align:left;">',
                    '  <p style="margin:0;color:#cbd5e1;font-size:13px;line-height:1.45;">Введи имя близкого человека — ты сможешь подобрать ему свой металл, фон и стиль перед отправкой:</p>',
                    '  <input id="gift-friend-name-inp" type="text" placeholder="Имя друга, подруги или партнёра..." style="width:100%;height:40px;padding:0 12px;border-radius:11px;background:#0d0a14;color:#ffe066;border:1px solid #e2c275;font-size:13.5px;box-sizing:border-box;">',
                    '  <button type="button" id="gift-friend-apply-btn" class="main-gold-btn" style="width:100%;padding:11px;border-radius:11px;font-size:13px;">✨ Настроить талисман для него</button>',
                    '  <button type="button" id="gift-current-go-btn" style="width:100%;padding:8px;border-radius:10px;background:transparent;border:1px solid rgba(255,255,255,0.15);color:#94a3b8;font-size:12px;cursor:pointer;">Отправить сразу («' + curName.replace(/</g, '&lt;') + '») →</button>',
                    '</div>'
                ].join('');

                const gInp = document.getElementById('gift-friend-name-inp');
                setTimeout(() => gInp.focus(), 100);

                document.getElementById('gift-friend-apply-btn').onclick = async () => {
                    const fName = gInp.value.trim();
                    if (!fName) { gInp.style.borderColor = '#ef4444'; return; }
                    giftRecipientName = fName;
                    nameInp.value = fName;
                    shareFriendBtn.textContent = '🚀 Отправить: ' + fName;
                    await refreshStudio();
                    const sheet = document.getElementById('magic-bottom-sheet');
                    if (sheet) { sheet.classList.remove('active'); sheet.style.display = 'none'; }
                };

                document.getElementById('gift-current-go-btn').onclick = async () => {
                    const sheet = document.getElementById('magic-bottom-sheet');
                    if (sheet) { sheet.classList.remove('active'); sheet.style.display = 'none'; }
                    await executeFriendShare();
                };
            });
        };


        

        setStudioMode(state.mode);
    };

    function mountMyDayBentoSigil() {
        const core = document.getElementById('my-day-core');
        if (!core || document.getElementById('bento-sigil-card')) return;

        const p = JSON.parse(localStorage.getItem('astro_user_profile') || 'null');
        const uName = p?.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник';
        const dayInfo = PLANETS_BY_DAY.at(new Date().getDay());

        const sigilCard = document.createElement('div');
        sigilCard.id = 'bento-sigil-card';
        sigilCard.className = 'astro-fx-tile';
        sigilCard.style.cssText = 'background:linear-gradient(155deg,rgba(28,20,48,0.95),rgba(11,8,20,0.98));border:1px solid rgba(226,194,117,0.45);border-radius:16px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;cursor:pointer;text-align:center;';
                sigilCard.innerHTML = '<span style="color:#ffe066;font-family:\'Philosopher\',serif;font-size:12px;font-weight:bold;">🧿 Талисман Дня</span><canvas id="bento-mini-sigil" style="width:74px;height:132px;border-radius:10px;border:1px solid rgba(226,194,117,0.55);margin:6px 0;box-shadow:0 4px 14px rgba(0,0,0,0.7);"></canvas><span style="color:#a78bfa;font-size:10.5px;font-weight:bold;">Создать обои →</span>';

        sigilCard.onclick = () => window.openSigilGeneratorTool('express');

        const twoColGrid = Array.from(core.querySelectorAll('div')).find(d => d.children.length === 2 && getComputedStyle(d).display === 'grid' && d.offsetHeight > 110 && d.offsetHeight < 240);
        if (twoColGrid) {
            const leftStack = document.createElement('div');
            leftStack.style.cssText = 'display:flex;flex-direction:column;gap:8px;justify-content:space-between;';
            Array.from(twoColGrid.children).forEach(card => { card.style.minHeight = '76px'; card.style.padding = '8px 10px'; leftStack.appendChild(card); });
            twoColGrid.style.gridTemplateColumns = '1.25fr 0.85fr';
            twoColGrid.style.gap = '10px';
            twoColGrid.append(leftStack, sigilCard);
        } else {
            sigilCard.style.flexDirection = 'row'; sigilCard.style.padding = '12px 14px'; sigilCard.style.marginTop = '10px'; sigilCard.style.textAlign = 'left';
            sigilCard.innerHTML = `<div style="flex:1;padding-right:10px;"><div style="color:#ffe066;font-family:'Philosopher',serif;font-size:14.5px;font-weight:bold;">🧿 Твой Талисман Дня готов</div><div style="color:#cbd5e1;font-size:11.5px;margin-top:4px;line-height:1.35;">Создай персональные обои 1080×1920 на имя <b>${uName}</b> прямо сейчас</div><div style="color:#a78bfa;font-size:11.5px;font-weight:bold;margin-top:6px;">Открыть Мастерскую →</div></div><canvas id="bento-mini-sigil" style="width:68px;height:120px;border-radius:10px;border:1px solid #e2c275;flex-shrink:0;"></canvas>`;

            core.appendChild(sigilCard);
        }

        const miniCv = document.getElementById('bento-mini-sigil');
        if (miniCv) render3DTalismanCanvas(miniCv, { mode: 'express', style: 'sigil', finish: 'neon', name: uName, goal: 'protect', dayInfo });
    }

    setInterval(mountMyDayBentoSigil, 800);
    const startParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param || new URLSearchParams(window.location.search).get('startapp');
    if (startParam === 'sigil') setTimeout(() => window.openSigilGeneratorTool('express'), 450);

    window.openSarosWheelTool = function() {
        openModal('🌀 Колесо Сароса (Циклы 18.6 лет)', (body) => {
            const p = JSON.parse(localStorage.getItem('astro_user_profile') || 'null');
            const wrap = document.createElement('div');
            wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px;';
            const desc = document.createElement('p');
            desc.style.cssText = 'color:#cbd5e1;font-size:13px;margin:0;';
            desc.textContent = 'Драконический цикл Лунных Узлов (18.61 года) отмечает главные кармические повороты, смены пути и судьбоносные встречи.';
            const dInp = document.createElement('input');
            dInp.type = 'date'; dInp.value = p?.date || '1993-05-15';
            dInp.style.cssText = 'width:100%;height:40px;padding:0 12px;background:#0d0a14;color:#fff;border:1px solid rgba(226,194,117,0.35);border-radius:12px;';
            const listBox = document.createElement('div');
            listBox.style.cssText = 'display:flex;flex-direction:column;gap:8px;';
            const milestones = [
                { mult: 1, age: '9.3 года', title: 'Первая Противофаза Узлов', note: 'Первое пробуждение характера и выход из детского сценария.' },
                { mult: 2, age: '18.6 лет', title: '1-е Возвращение Узлов (Сарос)', note: 'Первый взрослый выбор пути, проверка самостоятельности.' },
                { mult: 3, age: '27.9 лет', title: 'Вторая Противофаза Узлов', note: 'Переоценка ценностей перед кризисом 30 лет, смена ориентиров.' },
                { mult: 4, age: '37.2 лет', title: '2-е Возвращение Узлов (Сарос)', note: 'Большой кармический экзамен зрелости и выход на истинное призвание.' },
                { mult: 5, age: '46.5 лет', title: 'Третья Противофаза Узлов', note: 'Обновление миссии, передача опыта и глубокая внутренняя свобода.' },
                { mult: 6, age: '55.8 лет', title: '3-е Возвращение Узлов (Сарос)', note: 'Пик мудрости, сбор плодов прожитых циклов и духовное наставничество.' },
                { mult: 7, age: '65.1 лет', title: 'Четвёртая Противофаза Узлов', note: 'Гармонизация прошлого и нового жизненного этапа.' }
            ];
            const renderCycles = () => {
                listBox.textContent = '';
                const bDate = new Date(dInp.value || '1993-05-15');
                if (isNaN(bDate.getTime())) return;
                const HALF_SAROS_DAYS = 3398.9, now = new Date();
                milestones.forEach(m => {
                    const targetDate = new Date(bDate.getTime() + m.mult * HALF_SAROS_DAYS * 86400000);
                    const diffDays = Math.round((targetDate - now) / 86400000);
                    const isNear = Math.abs(diffDays) <= 365, isPast = diffDays < 0;
                    const card = document.createElement('div');
                    card.style.cssText = 'background:rgba(13,10,20,0.8);border:1px solid ' + (isNear ? '#ffe066' : 'rgba(167,139,250,0.22)') + ';border-radius:12px;padding:10px 12px;';
                    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><span style="color:${isNear ? '#ffe066' : '#e2c275'};font-weight:bold;font-size:13px;">${isNear ? '🔥 ' : ''}${m.age} • ${targetDate.toLocaleDateString('ru-RU')}</span><span style="font-size:11px;color:${isNear ? '#10b981' : '#94a3b8'};font-weight:bold;">${isNear ? 'Активное окно!' : (isPast ? 'Пройдено' : 'Через ' + Math.round(diffDays / 365.25) + ' л.')}</span></div><div style="color:#f3e8ff;font-size:12.5px;font-weight:bold;margin-bottom:2px;">${m.title}</div><div style="color:#94a3b8;font-size:11.5px;line-height:1.35;">${m.note}</div>`;
                    listBox.appendChild(card);
                });
            };
            dInp.addEventListener('change', renderCycles); renderCycles();
            wrap.append(desc, dInp, listBox); body.appendChild(wrap);
        });
    };

    function mountHomeScreenShortcutBtn() {
        const prof = document.getElementById('screen-profile') || document.getElementById('profile-screen');
        if (!prof || document.getElementById('install-homescreen-btn')) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'install-homescreen-btn';
        btn.style.cssText = 'width:100%;margin-top:12px;padding:12px 14px;border-radius:14px;border:1px solid rgba(226,194,117,0.42);background:linear-gradient(135deg,rgba(226,194,117,0.14),rgba(167,139,250,0.14));color:#ffe066;font-size:13px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;';
        btn.textContent = '📲 Вынести иконку на экран телефона';

        const tg = window.Telegram?.WebApp;
        if (tg && typeof tg.checkHomeScreenStatus === 'function') {
            tg.checkHomeScreenStatus((status) => {
                if (status === 'added') {
                    btn.textContent = '✅ Книга Теней установлена на экран';
                    btn.style.color = '#6ee7b7';
                    btn.style.borderColor = 'rgba(110,231,183,0.4)';
                }
            });
        }

        btn.onclick = () => {
            if (tg && typeof tg.addToHomeScreen === 'function') {
                tg.addToHomeScreen();
            } else {
                alert('📲 Чтобы вынести иконку на рабочий стол, нажми на три точки (⋮) в правом верхнем углу и выбери «Добавить на экран „Домой“».');
            }
        };

        const container = prof.querySelector('.profile-tiles-grid, .bento-grid, div') || prof;
        container.parentNode === prof ? prof.appendChild(btn) : container.appendChild(btn);
    }

    setInterval(mountHomeScreenShortcutBtn, 1000);
})();

