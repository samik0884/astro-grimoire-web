(function () {
    function isAstroFxOff() {
        return localStorage.getItem('astro_fx_off') === '1';
    }

        // 1. CSS: Мягкое лавандовое свечение под карточками в покое + золотая вспышка при касании
    var st = document.createElement('style');
    st.textContent = [
        '@keyframes astroGemPulse{0%,100%{transform:scale(1) rotate(0deg);filter:drop-shadow(0 0 4px #38BDF8)}50%{transform:scale(1.22) rotate(14deg);filter:drop-shadow(0 0 10px #ffe066)}}',
        '.astro-gem-spin{display:inline-block;animation:astroGemPulse 3s ease-in-out infinite}',
        'body:not([data-astro-fx="off"]) .astro-fx-tile{position:relative!important;overflow:hidden!important;box-shadow:0 6px 18px rgba(108,92,231,0.22),inset 0 1px 0 rgba(167,139,250,0.18)!important;transition:transform 0.16s ease-out,box-shadow 0.22s ease,border-color 0.22s ease!important}',
        'body:not([data-astro-fx="off"]) .astro-fx-tile:hover,body:not([data-astro-fx="off"]) .astro-fx-tile:active{border-color:rgba(255,224,102,0.8)!important;box-shadow:0 8px 28px rgba(255,224,102,0.42),0 0 16px rgba(226,194,117,0.35),inset 0 1px 0 rgba(255,255,255,0.35)!important}',
        'body[data-astro-fx="off"] #astroSkyCanvas{display:none!important}',
        'body[data-astro-fx="off"] .astro-fx-tile{transform:none!important;box-shadow:none!important}'
    ].join('');
    document.head.appendChild(st);


    // 2. Звёздный салют (Starburst) при открытии Книги и свитков (Canvas 60 FPS)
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
        var colors = ['#ffe066', '#e2c275', '#a78bfa', '#38bdf8', '#ffffff'];
        var parts = [];
        for (var i = 0; i < 85; i++) {
            var ang = Math.random() * Math.PI * 2;
            var spd = 2.2 + Math.random() * 6.8;
            parts.push({
                x: ox, y: oy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 1.5,
                c: colors[i % colors.length],
                r: 1.8 + Math.random() * 3.2,
                life: 65 + Math.random() * 25
            });
        }
        function tick() {
            ctx.clearRect(0, 0, cv.width, cv.height);
            var alive = false;
            parts.forEach(function (p) {
                if (p.life <= 0) return;
                alive = true;
                p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--;
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life / 80);
                ctx.fillStyle = p.c;
                ctx.shadowBlur = 8;
                ctx.shadowColor = p.c;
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
        for (var i = 0; i < 45; i++) {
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

                if (!meteor && Math.random() < 0.004) {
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

    // 6. 3D-наклон и световой блик при касании карточек + звёздный салют при открытии Книги/расчётов
            function tiltTile(e) {
        if (isAstroFxOff()) return;
        var card = e.target.closest('.astro-fx-tile');
        if (!card) return;
        var rect = card.getBoundingClientRect();
        var px = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        var py = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        var rotY = ((px - 0.5) * 12).toFixed(1);
        var rotX = ((0.5 - py) * 12).toFixed(1);
        card.style.transform = 'perspective(550px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) scale(1.015)';
        card.style.backgroundImage = 'radial-gradient(circle at ' + (px * 100).toFixed(0) + '% ' + (py * 100).toFixed(0) + '%, rgba(255,224,102,0.16), transparent 65%)';
    }
    function resetTile(e) {
        var card = e.target.closest('.astro-fx-tile');
        if (card) {
            card.style.transform = '';
            card.style.backgroundImage = '';
        }
    }

    document.addEventListener('pointerdown', tiltTile, { passive: true });
    document.addEventListener('pointermove', tiltTile, { passive: true });
    document.addEventListener('pointerup', resetTile, { passive: true });
    document.addEventListener('pointercancel', resetTile, { passive: true });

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
