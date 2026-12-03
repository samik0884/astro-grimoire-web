(function () {
    function isAstroFxOff() {
        return localStorage.getItem('astro_fx_off') === '1';
    }

        // 1. CSS: Мягкое лавандовое свечение под карточками в покое + золотая вспышка при касании
    var st = document.createElement('style');
    st.textContent = [
        '@keyframes astroGemPulse{0%,100%{transform:scale(1) rotate(0deg);filter:drop-shadow(0 0 4px #38BDF8)}50%{transform:scale(1.22) rotate(14deg);filter:drop-shadow(0 0 10px #ffe066)}}',
        '.astro-gem-spin{display:inline-block;animation:astroGemPulse 3s ease-in-out infinite}',
        'body:not([data-astro-fx="off"]) .astro-fx-tile{position:relative!important;overflow:hidden!important;box-shadow:0 3px 8px rgba(0,0,0,0.45),inset 0 0 16px rgba(139,92,246,0.16)!important;transition:box-shadow 0.22s ease,border-color 0.22s ease!important}',
        'body:not([data-astro-fx="off"]) .astro-fx-tile:hover,body:not([data-astro-fx="off"]) .astro-fx-tile:active{border-color:rgba(255,224,102,0.8)!important;box-shadow:0 8px 28px rgba(255,224,102,0.42),0 0 16px rgba(226,194,117,0.35),inset 0 1px 0 rgba(255,255,255,0.35)!important}',
        'body[data-astro-fx="off"] #astroSkyCanvas{display:none!important}',
        'body[data-astro-fx="off"] .astro-fx-tile{transform:none!important;box-shadow:none!important}'
    ].join('');
    document.head.appendChild(st);


        // 2. Деликатное, еле заметное облачко звёздной пыли вместо громкого салюта
    window.launchAstroStarburst = function (cx, cy) {
        if (isAstroFxOff()) return;
        var cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100020';
        cv.width = window.innerWidth;
        cv.height = window.innerHeight;
        document.body.appendChild(cv);

        var ctx = cv.getContext('2d');
        var ox = cx || cv.width * 0.5;
        var oy = cy || cv.height * 0.45;
        var colors = ['#ffe066', '#a78bfa', '#e2c275'];
        var parts = [];
        for (var i = 0; i < 18; i++) {
            parts.push({
                x: ox + (Math.random() - 0.5) * 46,
                y: oy + (Math.random() - 0.5) * 32,
                vx: (Math.random() - 0.5) * 0.7,
                vy: -0.4 - Math.random() * 0.8,
                c: colors[i % colors.length],
                r: 1.1 + Math.random() * 1.1,
                life: 45 + Math.random() * 20,
                maxLife: 65
            });
        }
        function tick() {
            ctx.clearRect(0, 0, cv.width, cv.height);
            var alive = false;
            parts.forEach(function (p) {
                if (p.life <= 0) return;
                alive = true;
                p.x += p.vx;
                p.y += p.vy;
                p.life--;
                ctx.save();
                ctx.globalAlpha = Math.max(0, (p.life / p.maxLife) * 0.45);
                ctx.fillStyle = p.c;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });
            if (alive) requestAnimationFrame(tick);
            else cv.remove();
        }
        requestAnimationFrame(tick);
    };


    // 3. Фонтан сияющих кристаллов при пополнении 💎 (Canvas 60 FPS)
    window.launchGemFountain = function () {
        if (isAstroFxOff()) return;
        var cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100020';
        cv.width = window.innerWidth;
        cv.height = window.innerHeight;
        document.body.appendChild(cv);

        var ctx = cv.getContext('2d');
        var gems = [];
        for (var i = 0; i < 28; i++) {
            gems.push({
                x: cv.width * 0.5 + (Math.random() - 0.5) * 110,
                y: cv.height * 0.45,
                vx: (Math.random() - 0.5) * 7,
                vy: -5.5 - Math.random() * 6.5,
                s: 8 + Math.random() * 6,
                rot: Math.random() * Math.PI,
                life: 65 + Math.random() * 20
            });
        }
        function tickGems() {
            ctx.clearRect(0, 0, cv.width, cv.height);
            var alive = false;
            gems.forEach(function (g) {
                if (g.life <= 0) return;
                alive = true;
                g.x += g.vx; g.y += g.vy; g.vy += 0.28; g.rot += 0.12; g.life--;
                ctx.save();
                ctx.globalAlpha = Math.max(0, g.life / 70);
                ctx.translate(g.x, g.y);
                ctx.rotate(Math.sin(g.rot) * 0.45);
                ctx.beginPath();
                ctx.moveTo(0, -g.s);
                ctx.lineTo(g.s * 0.85, 0);
                ctx.lineTo(0, g.s);
                ctx.lineTo(-g.s * 0.85, 0);
                ctx.closePath();
                ctx.fillStyle = '#38BDF8';
                ctx.fill();
                ctx.lineWidth = 1.5;
                ctx.strokeStyle = '#FFE066';
                ctx.stroke();
                ctx.restore();
            });
            if (alive) requestAnimationFrame(tickGems);
            else cv.remove();
        }
        requestAnimationFrame(tickGems);
    };
    // 4. Мерцающее звёздное небо + падающие звёзды на фоне
    function initAstroSky() {
        if (document.getElementById('astroSkyCanvas')) return;
        var cv = document.createElement('canvas');
        cv.id = 'astroSkyCanvas';
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.7';
        document.body.insertBefore(cv, document.body.firstChild);

        var ctx = cv.getContext('2d');
        function resize() { cv.width = window.innerWidth; cv.height = window.innerHeight; }
        resize();
        window.addEventListener('resize', resize);

        var stars = [];
        for (var i = 0; i < 90; i++) {
            stars.push({
                x: Math.random() * cv.width,
                y: Math.random() * cv.height,
                r: 0.8 + Math.random() * 1.7,
                phase: Math.random() * Math.PI * 2,
                spd: 0.02 + Math.random() * 0.03,
                c: i % 4 === 0 ? '#a78bfa' : '#ffe066'
            });
        }
        var meteor = null;

        function loopSky() {
            if (!document.hidden && !isAstroFxOff()) {
                ctx.clearRect(0, 0, cv.width, cv.height);
                stars.forEach(function (s) {
                    s.phase += s.spd;
                    ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(s.phase));
                    ctx.beginPath();
                    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                    ctx.fillStyle = s.c;
                    ctx.fill();
                });

                if (!meteor && Math.random() < 0.015) {
                    meteor = {
                        x: Math.random() * cv.width * 0.75,
                        y: Math.random() * cv.height * 0.35,
                        vx: 6 + Math.random() * 4,
                        vy: 3.5 + Math.random() * 2.5,
                        life: 32
                    };
                }
                if (meteor) {
                    ctx.save();
                    ctx.globalAlpha = meteor.life / 32;
                    var grad = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 6, meteor.y - meteor.vy * 6);
                    grad.addColorStop(0, '#ffe066');
                    grad.addColorStop(1, 'transparent');
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(meteor.x, meteor.y);
                    ctx.lineTo(meteor.x - meteor.vx * 6, meteor.y - meteor.vy * 6);
                    ctx.stroke();
                    ctx.restore();
                    meteor.x += meteor.vx; meteor.y += meteor.vy; meteor.life--;
                    if (meteor.life <= 0) meteor = null;
                }
            }
            requestAnimationFrame(loopSky);
        }
        requestAnimationFrame(loopSky);
    }

    // 5. Подсветка карточек, 3D-кристалл у баланса #top-crystals-badge и тумблер в Профиле
    var lastCrystals = null;
    function syncAstroEffects() {
        document.body.dataset.astroFx = isAstroFxOff() ? 'off' : 'on';

        // Помечаем плитки и карточки для лунного блика и 3D-наклона
        var selectors = '.sub-tab-btn, .zodiac-card, .packet-btn-card, .grimoire-card, #my-day-core > div, [data-prof-tab], #order-altar-widget';
        document.querySelectorAll(selectors).forEach(function (el) {
            el.classList.add('astro-fx-tile');
        });

        // Живой кристалл в #top-crystals-badge (из profile_tiles.js)
        var badge = document.getElementById('top-crystals-badge');
        if (badge) {
            var num = parseInt((badge.textContent || '').replace(/\D/g, ''), 10);
            if (!isNaN(num)) {
                if (lastCrystals !== null && num > lastCrystals) {
                    window.launchGemFountain();
                }
                lastCrystals = num;
            }
            if (!badge.querySelector('.astro-gem-spin') && badge.innerHTML.indexOf('💎') !== -1) {
                badge.innerHTML = badge.innerHTML.replace('💎', '<span class="astro-gem-spin">💎</span>');
            }
        }

        // Тумблер «✨ Магия и звёзды» в разделе Профиль (под Алтарём Посвящения)
        var altar = document.getElementById('order-altar-widget');
        if (altar && altar.parentElement && !document.getElementById('astroMagicToggleBtn')) {
            var btn = document.createElement('button');
            btn.id = 'astroMagicToggleBtn';
            btn.type = 'button';
            btn.style.cssText = 'width:100%;margin-top:12px;padding:11px 14px;border-radius:14px;border:1px solid rgba(226,194,117,0.35);background:rgba(22,18,36,0.9);color:#ffe066;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px';
            function refreshToggle() {
                var off = isAstroFxOff();
                btn.textContent = off ? '🌑 Магия и звёзды: ВЫКЛ' : '✨ Магия и звёзды: ВКЛ';
                btn.style.color = off ? '#94a3b8' : '#ffe066';
            }
            btn.onclick = function () {
                var nextOff = !isAstroFxOff();
                localStorage.setItem('astro_fx_off', nextOff ? '1' : '0');
                refreshToggle();
                if (!nextOff) window.launchAstroStarburst();
            };
            refreshToggle();
            altar.parentElement.insertBefore(btn, altar.nextSibling);
        }
    }

    

    // Звёздный салют при открытии Книги Теней и запуске расчётов
    var origOpenGrimoire = window.openGrimoire;
    if (typeof origOpenGrimoire === 'function') {
        window.openGrimoire = function () {
            window.launchAstroStarburst();
            return origOpenGrimoire.apply(this, arguments);
        };
    }

    document.addEventListener('click', function (e) {
        if (isAstroFxOff()) return;
        var btn = e.target.closest('.main-gold-btn, .cover-center-block-map, .cover-bottom-block');
        if (btn) {
            window.launchAstroStarburst(e.clientX, e.clientY);
        }
    });

    setInterval(syncAstroEffects, 800);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAstroSky);
    else initAstroSky();
})();
// === Графический пакет v2 для «Книги Теней и Звёзд» (5 независимых модулей) ===
(function () {
    function isOff() {
        return localStorage.getItem('astro_fx_off') === '1';
    }

    // Общие CSS-стили для фишек 2, 3, 4 и 5
    var st = document.createElement('style');
    st.textContent = [
        // [ФИШКА 2] Плавное проявление чернил внутри открытого свитка
        '@keyframes astroInkReveal{0%{opacity:0;filter:blur(4px);transform:translateY(6px)}100%{opacity:1;filter:blur(0);transform:translateY(0)}}',
        'body:not([data-astro-fx="off"]) #magic-bottom-sheet.active #sheet-text{animation:astroInkReveal 0.65s ease-out}',

        // [ФИШКА 3] Тёплое «дыхание свечи» по рамке древнего свитка
        '@keyframes astroCandleGlow{0%,100%{box-shadow:0 25px 60px rgba(0,0,0,0.95),inset 0 0 24px rgba(226,194,117,0.14)}50%{box-shadow:0 25px 60px rgba(0,0,0,0.95),0 0 26px rgba(226,194,117,0.28),inset 0 0 38px rgba(255,224,102,0.24)}}',
        'body:not([data-astro-fx="off"]) #magic-bottom-sheet.active .ancient-scroll-body{animation:astroCandleGlow 5.5s ease-in-out infinite}',

        // [ФИШКА 4] Золотая волна-кольцо при нажатии на кнопки
        '@keyframes astroRippleWave{0%{transform:translate(-50%,-50%) scale(0.2);opacity:0.75}100%{transform:translate(-50%,-50%) scale(2.8);opacity:0}}',
        '.astro-ripple-ring{position:fixed;width:44px;height:44px;border-radius:50%;border:2px solid #ffe066;box-shadow:0 0 12px rgba(255,224,102,0.6);pointer-events:none;z-index:100025;animation:astroRippleWave 0.6s ease-out forwards}',

        // [ФИШКА 5] Светящаяся золотая печать на активной вкладке нижнего меню
        'body:not([data-astro-fx="off"]) .bottom-nav .nav-btn.active{position:relative!important}',
        'body:not([data-astro-fx="off"]) .bottom-nav .nav-btn.active::before{content:"";position:absolute;top:-1px;left:22%;right:22%;height:2.5px;border-radius:0 0 4px 4px;background:linear-gradient(90deg,transparent,#ffe066,transparent);box-shadow:0 2px 10px rgba(255,224,102,0.85)}',
        'body[data-astro-fx="off"] #astroMoonPhaseBadge{display:none!important}'
    ].join('');
    document.head.appendChild(st);

    // [ФИШКА 1] Живая фаза Луны на сегодня в верхней шапке (#global-status-bar)
    function getMoonPhaseInfo() {
        var synodic = 29.53058867;
        var knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
        var days = (Date.now() - knownNewMoon) / 86400000;
        var age = ((days % synodic) + synodic) % synodic;
        var idx = Math.floor((age / synodic) * 8) % 8;
        var phases = [
            { ico: '🌑', name: 'Новолуние', tip: 'Время загадывать намерения и закладывать новые циклы.' },
            { ico: '🌒', name: 'Растущий серп', tip: 'Энергия прибывает — хороший момент для первых шагов.' },
            { ico: '🌓', name: 'Первая четверть', tip: 'Время решительных действий и преодоления сомнений.' },
            { ico: '🌔', name: 'Растущая Луна', tip: 'Сила накапливается — усиливайте начатые проекты.' },
            { ico: '🌕', name: 'Полнолуние', tip: 'Пик лунной энергии, интуиции и ясности знаков.' },
            { ico: '🌖', name: 'Убывающая Луна', tip: 'Время подводить итоги и делиться мудростью.' },
            { ico: '🌗', name: 'Последняя четверть', tip: 'Пора отпустить лишнее и завершить старые дела.' },
            { ico: '🌘', name: 'Бальзамическая Луна', tip: 'Тишина перед новым циклом — время отдыха и созерцания.' }
        ];
        var p = phases[idx];
        p.dayNum = Math.floor(age) + 1;
        return p;
    }

    function mountMoonBadge() {
        var bar = document.getElementById('global-status-bar');
        if (!bar || document.getElementById('astroMoonPhaseBadge')) return;

        var el = document.createElement('span');
        el.id = 'astroMoonPhaseBadge';
        el.style.cssText = 'margin-right:auto;background:rgba(167,139,250,0.12);border:1px solid rgba(167,139,250,0.32);color:#e9d5ff;font-size:11.5px;padding:4px 10px;border-radius:20px;display:inline-flex;align-items:center;gap:5px;cursor:pointer';
        el.innerHTML = '<span>🌙</span><span>Луна...</span>';
        bar.insertBefore(el, bar.firstChild);

        var prof = JSON.parse(localStorage.getItem('astro_user_profile') || localStorage.getItem('grimoire_user_profile') || '{}');
        var now = new Date();
        var todayStr = now.toISOString().split('T')[0];
        var cacheKey = 'astro_exact_lunar_' + todayStr;

        function applyLunarText(rawHtml) {
            var plain = rawHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            var mDay = plain.match(/(\d{1,2})\s*(?:-?[йм]?\s*)?лунн(?:ый|ого)\s*д(?:ень|ня)/i);
            var dayLabel = mDay ? (mDay[1] + ' л.д.') : 'Лунный день';
            var ico = '🌔';
            if (/новолун/i.test(plain)) ico = '🌑';
            else if (/полнолун/i.test(plain)) ico = '🌕';
            else if (/убывающ/i.test(plain)) ico = '🌖';
            else if (/растущ/i.test(plain)) ico = '🌒';

            el.innerHTML = '<span>' + ico + '</span><span>' + dayLabel + '</span>';
            el.onclick = function (e) {
                e.stopPropagation();
                var overlay = document.getElementById('magic-bottom-sheet');
                var titleEl = document.getElementById('sheet-title');
                var textEl = document.getElementById('sheet-text');
                if (overlay && titleEl && textEl) {
                    titleEl.innerHTML = '<span style="color:#a78bfa;font-size:14px;font-weight:bold;text-transform:uppercase;">✦ Сакральный Манускрипт Луны ✦</span>';
                    textEl.innerHTML = '<div style="padding:10px;font-size:15px;line-height:1.6;">' + rawHtml + '</div>';
                    overlay.classList.add('active');
                }
            };
        }

        var cached = sessionStorage.getItem(cacheKey);
        if (cached) {
            applyLunarText(cached);
            return;
        }

        fetch('/api/v1/horoscope', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sign: 'aries',
                period: 'lunar_day',
                gender: prof.gender || 'woman',
                date: todayStr,
                client_time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
                tz_offset: -now.getTimezoneOffset() / 60,
                lat: parseFloat(prof.lat) || 55.7558,
                lon: parseFloat(prof.lon) || 37.6173
            })
        })
        .then(function (r) { return r.json(); })
        .then(function (res) {
            var html = (res && res.data && res.data.forecast) || (res && res.forecast) || '';
            if (html) {
                sessionStorage.setItem(cacheKey, html);
                applyLunarText(html);
            }
        })
        .catch(function () {});
    }


    // [ФИШКА 4] Запуск золотой волны-кольца при клике на золотые кнопки и плитки
    document.addEventListener('pointerdown', function (e) {
        if (isOff()) return;
        var btn = e.target.closest('.main-gold-btn, .sub-tab-btn, .zodiac-card, .packet-btn-card, [data-prof-tab]');
        if (!btn) return;
        var ring = document.createElement('div');
        ring.className = 'astro-ripple-ring';
        ring.style.left = e.clientX + 'px';
        ring.style.top = e.clientY + 'px';
        document.body.appendChild(ring);
        setTimeout(function () { ring.remove(); }, 620);
    }, { passive: true });

    setInterval(mountMoonBadge, 900);
})();
// === Визуальный пакет v3: вращение колец обложки, золотой шлейф, блик рамки свитка и живой огонёк Алтаря ===
(function () {
    function isOff() {
        return localStorage.getItem('astro_fx_off') === '1';
    }

    // 1. CSS: Гипнотическое вращение колец на обложке + отблеск рамки свитка + мерцание свечи на кнопке Алтаря
    var st = document.createElement('style');
    st.textContent = [
        '@keyframes astroWheelRotate{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}',
        'body:not([data-astro-fx="off"]) #cover-transit-svg svg{animation:astroWheelRotate 95s linear infinite;transform-origin:center center}',

        '@keyframes astroScrollRimShine{0%,100%{border-color:#e2c275}50%{border-color:#fff3b0}}',
        'body:not([data-astro-fx="off"]) #magic-bottom-sheet.active .ancient-scroll-body{animation:astroScrollRimShine 4s ease-in-out infinite}',

        '@keyframes astroAltarFlame{0%,100%{box-shadow:0 0 8px rgba(226,194,117,0.35);transform:scale(1)}50%{box-shadow:0 0 20px rgba(255,224,102,0.75);transform:scale(1.012)}}',
        'body:not([data-astro-fx="off"]) .astro-altar-flame-btn{animation:astroAltarFlame 2.4s ease-in-out infinite}'
    ].join('');
    document.head.appendChild(st);

    // 2. Золотая пыльца за пальцем на обложке Книги и в разделе Оракул
    var lastDustTs = 0;
    document.addEventListener('pointermove', function (e) {
        if (isOff()) return;
        var now = Date.now();
        if (now - lastDustTs < 45) return;
        var inZone = e.target.closest('#book-cover, #screen-oracle');
        if (!inZone) return;
        lastDustTs = now;

        var dot = document.createElement('div');
        dot.style.cssText = 'position:fixed;left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:4px;height:4px;border-radius:50%;background:#ffe066;box-shadow:0 0 8px #e2c275;pointer-events:none;z-index:100030;transition:transform 0.65s ease-out,opacity 0.65s ease-out';
        document.body.appendChild(dot);
        requestAnimationFrame(function () {
            dot.style.transform = 'translate(' + ((Math.random() - 0.5) * 18) + 'px,' + (-12 - Math.random() * 14) + 'px) scale(0.2)';
            dot.style.opacity = '0';
        });
        setTimeout(function () { dot.remove(); }, 680);
    }, { passive: true });

    // 3. Подсветка кнопки «Зажечь огонь дня» живым пламенем свечи
    setInterval(function () {
        var altar = document.getElementById('order-altar-widget');
        if (!altar) return;
        altar.querySelectorAll('button').forEach(function (b) {
            if ((b.textContent || '').indexOf('Зажечь огонь') !== -1) {
                b.classList.add('astro-altar-flame-btn');
            } else {
                b.classList.remove('astro-altar-flame-btn');
            }
        });
    }, 900);
})();
// === Плавный автоскролл открытого свитка (#sheet-text) до первого касания пользователя ===
(function () {
    var scrollRaf = null;
    var userTouched = false;
    var lastSheetOpen = false;

    function stopAutoScroll() {
        userTouched = true;
        if (scrollRaf) {
            cancelAnimationFrame(scrollRaf);
            scrollRaf = null;
        }
    }

    function startAutoScroll(el) {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        userTouched = false;
        el.scrollTop = 0;

        setTimeout(function () {
            if (userTouched) return;
            var acc = 0;
            function step() {
                if (userTouched || !document.getElementById('magic-bottom-sheet')?.classList.contains('active')) {
                    scrollRaf = null;
                    return;
                }
                // Если дошли до конца свитка — останавливаемся
                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
                    scrollRaf = null;
                    return;
                }
                // Скорость ~28 пикселей в секунду (комфортно для чтения)
                acc += 0.45;
                if (acc >= 1) {
                    var px = Math.floor(acc);
                    el.scrollTop += px;
                    acc -= px;
                }
                scrollRaf = requestAnimationFrame(step);
            }
            scrollRaf = requestAnimationFrame(step);
        }, 1600);
    }

    // Останавливаем при любом касании пальцем, колесе мыши или перетаскивании скроллбара
    document.addEventListener('DOMContentLoaded', function () {
        var textBox = document.getElementById('sheet-text');
        if (!textBox) return;
        ['touchstart', 'wheel', 'pointerdown', 'mousedown'].forEach(function (evt) {
            textBox.addEventListener(evt, stopAutoScroll, { passive: true });
        });
    });

    // Отслеживаем момент открытия манускрипта (#magic-bottom-sheet.active)
    setInterval(function () {
        var sheet = document.getElementById('magic-bottom-sheet');
        var textBox = document.getElementById('sheet-text');
        if (!sheet || !textBox) return;

        var isOpen = sheet.classList.contains('active');
        if (isOpen && !lastSheetOpen) {
            startAutoScroll(textBox);
        } else if (!isOpen && lastSheetOpen) {
            stopAutoScroll();
        }
        lastSheetOpen = isOpen;
    }, 300);
})();
// === Визуальный апгрейд Рамли v2: полёт золотых песчинок по дуге в «МАТЬ I-IV» + спиральный песчаный вихрь ===
(function () {
    var st = document.createElement('style');
    st.textContent = [
        '@keyframes ramliSandPulse{0%,100%{box-shadow:inset 0 0 24px rgba(226,194,117,0.14),0 0 12px rgba(226,194,117,0.12)}50%{box-shadow:inset 0 0 40px rgba(255,224,102,0.26),0 0 22px rgba(226,194,117,0.24)}}',
        '.ramli-sand-tray{background:radial-gradient(ellipse at center,rgba(78,54,22,0.62) 0%,rgba(18,14,28,0.92) 78%)!important;border:1px solid rgba(226,194,117,0.48)!important;animation:ramliSandPulse 3.5s ease-in-out infinite!important}',
        '.ramli-mother-active{border-color:#ffe066!important;box-shadow:0 0 20px rgba(255,224,102,0.38),inset 0 0 16px rgba(226,194,117,0.22)!important;transition:all 0.25s ease!important}'
    ].join('');
    document.head.appendChild(st);

    function getMotherCards() {
        return Array.from(document.querySelectorAll('div')).filter(function (el) {
            var t = (el.textContent || '').trim();
            return /^МАТЬ\s+(I|II|III|IV)\b/.test(t) && el.offsetHeight > 50 && el.offsetHeight < 180;
        });
    }

    // 1. Полёт светящейся песчинки со шлейфом прямо в целевую коробку «МАТЬ» + вспышка при попадании
    function flySandToMother(startX, startY, targetEl) {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        var cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100050';
        cv.width = window.innerWidth; cv.height = window.innerHeight;
        document.body.appendChild(cv);
        var ctx = cv.getContext('2d');

        var rect = targetEl ? targetEl.getBoundingClientRect() : { left: cv.width * 0.5, top: cv.height * 0.6, width: 0, height: 0 };
        var endX = rect.left + rect.width * 0.5;
        var endY = rect.top + rect.height * 0.5;
        var ctrlX = (startX + endX) * 0.5 + (startX < endX ? -65 : 65);
        var ctrlY = Math.min(startY, endY) - 40;

        // Мелкие искры в точке нажатия + главная песчинка-комета в коробку
        var sparks = [];
        for (var i = 0; i < 16; i++) {
            var a = Math.random() * Math.PI * 2, s = 1.5 + Math.random() * 3.5;
            sparks.push({ x: startX, y: startY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 28 });
        }

        var t = 0, trail = [], hitRing = 0;
        function frame() {
            ctx.clearRect(0, 0, cv.width, cv.height);

            // Искры на кнопке
            sparks.forEach(function (sp) {
                if (sp.life <= 0) return;
                sp.x += sp.vx; sp.y += sp.vy; sp.life--;
                ctx.globalAlpha = sp.life / 28;
                ctx.fillStyle = '#ffe066';
                ctx.beginPath(); ctx.arc(sp.x, sp.y, 2.2, 0, Math.PI * 2); ctx.fill();
            });

            // Полёт песчинки по кривой Безье
            if (t <= 1) {
                var u = 1 - t;
                var px = u * u * startX + 2 * u * t * ctrlX + t * t * endX;
                var py = u * u * startY + 2 * u * t * ctrlY + t * t * endY;
                trail.push({ x: px, y: py });
                if (trail.length > 12) trail.shift();

                trail.forEach(function (pt, idx) {
                    ctx.globalAlpha = (idx + 1) / trail.length;
                    ctx.fillStyle = '#ffe066';
                    ctx.shadowBlur = 10; ctx.shadowColor = '#ffe066';
                    ctx.beginPath(); ctx.arc(pt.x, pt.y, 2 + (idx / trail.length) * 3, 0, Math.PI * 2); ctx.fill();
                });
                t += 0.055;
                if (t > 1) hitRing = 1;
                requestAnimationFrame(frame);
            } else if (hitRing > 0 && hitRing <= 18) {
                // Вспышка при попадании песчинки в коробку «МАТЬ»
                ctx.globalAlpha = 1 - hitRing / 18;
                ctx.strokeStyle = '#ffe066';
                ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.arc(endX, endY, 6 + hitRing * 2.4, 0, Math.PI * 2); ctx.stroke();
                hitRing++;
                requestAnimationFrame(frame);
            } else {
                cv.remove();
            }
        }
        requestAnimationFrame(frame);
    }

    // 2. Спиральный золотой песчаный вихрь при нажатии «Расшифровать Свиток Песков»
    function launchSandVortex(cx, cy) {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        var cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100050';
        cv.width = window.innerWidth; cv.height = window.innerHeight;
        document.body.appendChild(cv);
        var ctx = cv.getContext('2d');

        var ox = cx || cv.width * 0.5, oy = cy || cv.height * 0.55;
        var grains = [];
        for (var i = 0; i < 80; i++) {
            grains.push({
                ang: (Math.PI * 2 * i) / 80 + Math.random() * 0.5,
                rad: 130 + Math.random() * 70,
                vr: 2.2 + Math.random() * 1.4,
                va: 0.11 + Math.random() * 0.05,
                sz: 2 + Math.random() * 2.5,
                c: i % 3 === 0 ? '#ffe066' : (i % 3 === 1 ? '#e2c275' : '#a78bfa')
            });
        }
        var life = 55;
        function spin() {
            ctx.clearRect(0, 0, cv.width, cv.height);
            life--;
            grains.forEach(function (g) {
                g.ang += g.va;
                g.rad = Math.max(4, g.rad - g.vr);
                var x = ox + Math.cos(g.ang) * g.rad;
                var y = oy + Math.sin(g.ang) * (g.rad * 0.72);
                ctx.save();
                ctx.globalAlpha = Math.min(1, life / 25);
                ctx.fillStyle = g.c;
                ctx.shadowBlur = 8; ctx.shadowColor = g.c;
                ctx.beginPath(); ctx.arc(x, y, g.sz, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            });
            if (life > 0) requestAnimationFrame(spin);
            else cv.remove();
        }
        requestAnimationFrame(spin);
    }

    setInterval(function () {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        var sandBtn = Array.from(document.querySelectorAll('button')).find(function (b) {
            return (b.textContent || '').indexOf('Коснуться песка') !== -1 && b.offsetParent !== null;
        });
        if (!sandBtn) return;
        if (sandBtn.parentElement) sandBtn.parentElement.classList.add('ramli-sand-tray');

        var m = (sandBtn.textContent || '').match(/\[(\d+)\s*\/\s*16\]/);
        var clicks = m ? parseInt(m[1], 10) : 0;
        var activeIdx = clicks < 16 ? Math.floor(clicks / 4) : -1;
        getMotherCards().forEach(function (card, idx) {
            card.classList.toggle('ramli-mother-active', idx === activeIdx);
        });
    }, 300);

    document.addEventListener('pointerdown', function (e) {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        var btn = e.target.closest('button');
        if (!btn) return;
        var txt = btn.textContent || '';
        if (txt.indexOf('Коснуться песка') !== -1) {
            var m = txt.match(/\[(\d+)\s*\/\s*16\]/);
            var clicks = m ? parseInt(m[1], 10) : 0;
            var targetCard = getMotherCards()[Math.min(3, Math.floor(clicks / 4))];
            flySandToMother(e.clientX, e.clientY, targetCard);
            try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light'); } catch (err) {}
        } else if (txt.indexOf('Расшифровать Свиток Песков') !== -1) {
            var cards = getMotherCards();
            var centerY = cards.length ? cards[0].getBoundingClientRect().bottom : e.clientY - 120;
            launchSandVortex(window.innerWidth * 0.5, centerY);
        }
    }, { passive: true });
})();
// === Визуальный апгрейд Книги Перемен (Ицзин): 3D-подброс 3 монет + луч энергии в линию гексаграммы ===
(function () {
    var st = document.createElement('style');
    st.textContent = [
        '@keyframes ichingCoinToss1{0%{transform:translateY(0) rotateX(0) scale(1)}45%{transform:translateY(-38px) rotateX(540deg) rotateZ(-18deg) scale(1.22)}80%{transform:translateY(4px) rotateX(720deg) scale(0.95)}100%{transform:translateY(0) rotateX(720deg) scale(1)}}',
        '@keyframes ichingCoinToss2{0%{transform:translateY(0) rotateX(0) scale(1)}50%{transform:translateY(-48px) rotateX(720deg) rotateZ(12deg) scale(1.26)}85%{transform:translateY(3px) rotateX(1080deg) scale(0.95)}100%{transform:translateY(0) rotateX(1080deg) scale(1)}}',
        '@keyframes ichingCoinToss3{0%{transform:translateY(0) rotateX(0) scale(1)}40%{transform:translateY(-34px) rotateX(540deg) rotateZ(22deg) scale(1.2)}80%{transform:translateY(4px) rotateX(720deg) scale(0.95)}100%{transform:translateY(0) rotateX(720deg) scale(1)}}',
        '.iching-toss-0{animation:ichingCoinToss1 0.62s cubic-bezier(0.22,1,0.36,1)}',
        '.iching-toss-1{animation:ichingCoinToss2 0.68s cubic-bezier(0.22,1,0.36,1)}',
        '.iching-toss-2{animation:ichingCoinToss3 0.60s cubic-bezier(0.22,1,0.36,1)}',
        '@keyframes ichingLineIgnite{0%{box-shadow:0 0 24px #ffe066,0 0 40px #a78bfa;filter:brightness(1.8)}100%{box-shadow:0 0 8px rgba(226,194,117,0.35);filter:brightness(1)}}',
        '.iching-line-flash{animation:ichingLineIgnite 0.75s ease-out}'
    ].join('');
    document.head.appendChild(st);

    function shootQiToHexLine(startX, startY, targetLineEl, isFinal6th) {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        var cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100050';
        cv.width = window.innerWidth; cv.height = window.innerHeight;
        document.body.appendChild(cv);
        var ctx = cv.getContext('2d');

        var rect = targetLineEl ? targetLineEl.getBoundingClientRect() : { left: cv.width * 0.5, top: cv.height * 0.65, width: 0, height: 0 };
        var endX = rect.left + rect.width * 0.5;
        var endY = rect.top + rect.height * 0.5;

        // Искры от подброшенных монет
        var sparks = [];
        for (var i = 0; i < 22; i++) {
            var a = Math.random() * Math.PI * 2, s = 1.8 + Math.random() * 4.2;
            sparks.push({ x: startX, y: startY - 35, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, life: 32 });
        }

        var t = 0, trail = [], ignited = false;
        function step() {
            ctx.clearRect(0, 0, cv.width, cv.height);

            sparks.forEach(function (sp) {
                if (sp.life <= 0) return;
                sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.14; sp.life--;
                ctx.globalAlpha = sp.life / 32;
                ctx.fillStyle = '#ffe066';
                ctx.beginPath(); ctx.arc(sp.x, sp.y, 2.2, 0, Math.PI * 2); ctx.fill();
            });

            if (t <= 1) {
                var px = startX + (endX - startX) * t;
                var py = (startY - 25) + (endY - (startY - 25)) * t;
                trail.push({ x: px, y: py });
                if (trail.length > 10) trail.shift();

                trail.forEach(function (pt, idx) {
                    ctx.globalAlpha = (idx + 1) / trail.length;
                    ctx.fillStyle = isFinal6th ? '#a78bfa' : '#ffe066';
                    ctx.shadowBlur = 12; ctx.shadowColor = '#ffe066';
                    ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.5 + (idx / trail.length) * 3.5, 0, Math.PI * 2); ctx.fill();
                });
                t += 0.065;
                requestAnimationFrame(step);
            } else {
                if (!ignited && targetLineEl) {
                    ignited = true;
                    targetLineEl.classList.remove('iching-line-flash');
                    void targetLineEl.offsetWidth;
                    targetLineEl.classList.add('iching-line-flash');
                }
                if (sparks.some(function (s) { return s.life > 0; })) requestAnimationFrame(step);
                else cv.remove();
            }
        }
        requestAnimationFrame(step);
    }

    document.addEventListener('pointerdown', function (e) {
        if (localStorage.getItem('astro_fx_off') === '1') return;
        var btn = e.target.closest('button');
        if (!btn) return;
        var txt = btn.textContent || '';
        if (txt.indexOf('Бросить монеты') === -1) return;

        var m = txt.match(/\[(\d+)\s*\/\s*6\]/);
        var castIdx = m ? parseInt(m[1], 10) : 0; // 0..5

        // 1. Подбрасываем 3 монеты над кнопкой с 3D-кувырком
        var box = btn.parentElement;
        if (box) {
            var coins = Array.from(box.querySelectorAll('img, svg, [class*="coin"], [id*="coin"]')).filter(function (el) {
                return el !== btn && !btn.contains(el) && el.offsetWidth >= 28 && el.offsetWidth <= 95;
            });
            if (coins.length < 3 && box.firstElementChild && box.firstElementChild !== btn) {
                coins = Array.from(box.firstElementChild.children);
            }
            coins.slice(0, 3).forEach(function (c, idx) {
                var cls = 'iching-toss-' + idx;
                c.classList.remove(cls);
                void c.offsetWidth;
                c.classList.add(cls);
            });
        }

        // 2. Ищем 6 слотов гексаграммы (строятся снизу вверх: слот 5 -> слот 0)
        var hexSlots = Array.from(document.querySelectorAll('[id*="iching"] div, [class*="hex"] div, [class*="iching"] div')).filter(function (el) {
            return el.offsetWidth > 160 && el.offsetHeight >= 18 && el.offsetHeight <= 46 && el.parentElement && el.parentElement.children.length === 6;
        });
        var targetSlot = hexSlots.length === 6 ? hexSlots[Math.max(0, 5 - castIdx)] : null;

        var bRect = btn.getBoundingClientRect();
        shootQiToHexLine(bRect.left + bRect.width * 0.5, bRect.top, targetSlot, castIdx === 5);

        // 3. На 6-м броске даём мягкий звёздный салют пробуждения гексаграммы
        if (castIdx === 5 && typeof window.launchAstroStarburst === 'function') {
            setTimeout(function () {
                window.launchAstroStarburst(window.innerWidth * 0.5, bRect.bottom + 90);
            }, 420);
        }
        try { window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium'); } catch (err) {}
    }, { passive: true });
})();

// === Оригинальный пакет v4 (Огонь и дымок / Вихрь / Чайные листья) строго на нижних вкладках ===
(function () {
    function isOff() {
        return localStorage.getItem('astro_fx_off') === '1';
    }

    function launchOracleRitualFx(type, cx, cy) {
        if (isOff()) return;
        var cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100050';
        cv.width = window.innerWidth;
        cv.height = window.innerHeight;
        document.body.appendChild(cv);
        var ctx = cv.getContext('2d');

        var ox = cx || cv.width * 0.5;
        var oy = cy || cv.height * 0.48;
        var parts = [];

        if (type === 'candle') {
            for (var i = 0; i < 34; i++) {
                var isSmoke = i % 3 === 0;
                parts.push({
                    x: ox + (Math.random() - 0.5) * 36,
                    y: oy + (Math.random() - 0.5) * 16,
                    vx: (Math.random() - 0.5) * (isSmoke ? 0.9 : 1.6),
                    vy: isSmoke ? (-1.1 - Math.random() * 1.4) : (-2.2 - Math.random() * 3.0),
                    r: isSmoke ? (5 + Math.random() * 6) : (1.5 + Math.random() * 2.2),
                    c: isSmoke ? 'rgba(203,213,225,0.22)' : (i % 2 === 0 ? '#ffe066' : '#fb923c'),
                    smoke: isSmoke,
                    wobble: Math.random() * Math.PI * 2,
                    life: 55 + Math.random() * 25,
                    maxLife: 80
                });
            }
        } else if (type === 'ball') {
            for (var j = 0; j < 55; j++) {
                parts.push({
                    ang: (Math.PI * 2 * j) / 55 + Math.random() * 0.4,
                    rad: 18 + Math.random() * 75,
                    va: (j % 2 === 0 ? 1 : -1) * (0.06 + Math.random() * 0.05),
                    vr: -0.65,
                    r: 3 + Math.random() * 5,
                    c: j % 3 === 0 ? '#38bdf8' : (j % 3 === 1 ? '#a855f7' : '#ffe066'),
                    life: 52,
                    maxLife: 52
                });
            }
        } else if (type === 'tea') {
            for (var k = 0; k < 28; k++) {
                var isLeaf = k % 3 !== 0;
                parts.push({
                    x: ox + (Math.random() - 0.5) * 54,
                    y: oy + (Math.random() - 0.5) * 14,
                    vx: (Math.random() - 0.5) * 1.2,
                    vy: -1.3 - Math.random() * 1.8,
                    r: isLeaf ? (3.5 + Math.random() * 2.5) : (6 + Math.random() * 6),
                    c: isLeaf ? (k % 2 === 0 ? '#34d399' : '#ffe066') : 'rgba(255,255,255,0.2)',
                    leaf: isLeaf,
                    rot: Math.random() * Math.PI,
                    vrot: (Math.random() - 0.5) * 0.14,
                    wobble: Math.random() * Math.PI * 2,
                    life: 60 + Math.random() * 20,
                    maxLife: 80
                });
            }
        }

        function tick() {
            ctx.clearRect(0, 0, cv.width, cv.height);
            var alive = false;

            parts.forEach(function (p) {
                if (p.life <= 0) return;
                alive = true;
                p.life--;
                var alpha = Math.max(0, p.life / p.maxLife);

                if (type === 'ball') {
                    p.ang += p.va;
                    p.rad = Math.max(3, p.rad + p.vr);
                    var bx = ox + Math.cos(p.ang) * p.rad;
                    var by = oy + Math.sin(p.ang) * p.rad;
                    ctx.save();
                    ctx.globalAlpha = alpha * 0.75;
                    ctx.fillStyle = p.c;
                    ctx.shadowBlur = 12;
                    ctx.shadowColor = p.c;
                    ctx.beginPath();
                    ctx.arc(bx, by, p.r, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                } else {
                    p.wobble += 0.08;
                    p.x += p.vx + Math.sin(p.wobble) * 0.45;
                    p.y += p.vy;
                    ctx.save();
                    ctx.globalAlpha = alpha;
                    if (p.leaf) {
                        p.rot += p.vrot;
                        ctx.translate(p.x, p.y);
                        ctx.rotate(p.rot);
                        ctx.fillStyle = p.c;
                        ctx.beginPath();
                        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.65, 0, 0, Math.PI * 2);
                        ctx.fill();
                    } else {
                        ctx.fillStyle = p.c;
                        if (!p.smoke) {
                            ctx.shadowBlur = 8;
                            ctx.shadowColor = p.c;
                        }
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                }
            });

            if (alive) requestAnimationFrame(tick);
            else cv.remove();
        }
        requestAnimationFrame(tick);
    }

    document.addEventListener('pointerdown', function (e) {
        if (isOff()) return;
        var navBtn = e.target.closest('.bottom-nav .nav-btn');
        if (!navBtn) return;

        var txt = navBtn.textContent || '';
        if (/Профиль/i.test(txt)) {
            launchOracleRitualFx('tea', e.clientX, e.clientY - 10);
        } else {
            launchOracleRitualFx('candle', e.clientX, e.clientY - 15);
        }

    }, { passive: true });
})();
// === Кастомные мистические уведомления (Свиток-модалка с кнопкой закрытия вместо стандартных alert) ===
(function () {
    var st = document.createElement('style');
    st.textContent = [
        '@keyframes astroScrollToastIn{0%{opacity:0;transform:translate(-50%,-18px) scale(0.92)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}',
        '@keyframes astroScrollToastOut{0%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-14px) scale(0.95)}}',
        '.astro-magic-toast{position:fixed;top:64px;left:50%;transform:translateX(-50%);width:min(88vw,360px);padding:16px 18px 14px 18px;border-radius:16px;background:linear-gradient(155deg,rgba(26,20,44,0.98),rgba(12,9,22,0.99));border:1px solid #e2c275;box-shadow:0 16px 40px rgba(0,0,0,0.9),0 0 22px rgba(226,194,117,0.32),inset 0 0 16px rgba(167,139,250,0.18);color:#f3e8ff;font-size:13.5px;line-height:1.5;text-align:center;z-index:100080;backdrop-filter:blur(12px);animation:astroScrollToastIn 0.3s cubic-bezier(0.22,1,0.36,1) forwards}',
        '.astro-magic-toast-head{color:#ffe066;font-family:"Philosopher",serif;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;display:block}',
        '.astro-magic-toast-btn{margin-top:12px;padding:8px 22px;border-radius:10px;border:1px solid #e2c275;background:linear-gradient(135deg,rgba(226,194,117,0.22),rgba(167,139,250,0.16));color:#ffe066;font-family:"Philosopher",serif;font-weight:bold;font-size:13px;cursor:pointer;display:inline-block}'
    ].join('');
    document.head.appendChild(st);

    window.showAstroToast = function (msg) {
        var old = document.querySelector('.astro-magic-toast');
        if (old) old.remove();

        var el = document.createElement('div');
        el.className = 'astro-magic-toast';
        var cleanMsg = String(msg || '').replace(/\n/g, '<br>');
        el.innerHTML = '<span class="astro-magic-toast-head">✦ Знамение Гримуара ✦</span>' +
            '<div>' + cleanMsg + '</div>' +
            '<button type="button" class="astro-magic-toast-btn">✦ Принять</button>';
        document.body.appendChild(el);

        try { window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success'); } catch (e) {}

        el.querySelector('.astro-magic-toast-btn').onclick = function () {
            el.style.animation = 'astroScrollToastOut 0.22s ease forwards';
            setTimeout(function () { el.remove(); }, 230);
        };
    };

    window.alert = function (msg) {
        window.showAstroToast(msg);
    };

    if (window.Telegram && window.Telegram.WebApp) {
        window.Telegram.WebApp.showAlert = function (msg, cb) {
            window.showAstroToast(msg);
            if (typeof cb === 'function') setTimeout(cb, 250);
        };
    }

})();
