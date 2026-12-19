(function () {
    'use strict';

    var root = document.documentElement;
    root.classList.add('js-ready');

    var reducedMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    function clamp01(val) {
        return val < 0 ? 0 : (val > 1 ? 1 : val);
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // 2-Mode theme switcher (Terang | Gelap)
    var modeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-set-theme]'));

    function applyTheme(theme, persist) {
        var normalized = theme === 'dark' ? 'dark' : 'light';
        root.setAttribute('data-theme', normalized);
        modeButtons.forEach(function (btn) {
            var active = btn.getAttribute('data-set-theme') === normalized;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (persist) {
            try {
                localStorage.setItem('rizki-showcase-theme', normalized);
            } catch (e) {}
        }
    }

    applyTheme(root.getAttribute('data-theme') || 'light', false);

    modeButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            applyTheme(btn.getAttribute('data-set-theme'), true);
        });
    });

    // 3D interactive Portrait Card tilt + inner photo depth parallax + Liquid Glass glare
    var tiltCard = document.getElementById('hero-tilt-card');
    var tiltPhoto = document.getElementById('hero-tilt-photo');
    var tiltBadge = document.getElementById('hero-tilt-badge');

    if (tiltCard && !reducedMotion) {
        var curRX = 0, curRY = 0, curScale = 1, curPX = 0, curPY = 0, curBX = 0, curBY = 0;
        var tgtRX = 0, tgtRY = 0, tgtScale = 1, tgtPX = 0, tgtPY = 0, tgtBX = 0, tgtBY = 0;
        var tiltRaf = null;

        function stepTiltSpring() {
            var ease = 0.11;
            curRX += (tgtRX - curRX) * ease;
            curRY += (tgtRY - curRY) * ease;
            curScale += (tgtScale - curScale) * ease;
            curPX += (tgtPX - curPX) * ease;
            curPY += (tgtPY - curPY) * ease;
            curBX += (tgtBX - curBX) * ease;
            curBY += (tgtBY - curBY) * ease;

            tiltCard.style.transform =
                'rotateX(' + curRX.toFixed(2) + 'deg) rotateY(' + curRY.toFixed(2) + 'deg) scale3d(' +
                curScale.toFixed(3) + ', ' + curScale.toFixed(3) + ', 1)';

            if (tiltPhoto) {
                tiltPhoto.style.transform =
                    'scale(1.06) translate3d(' + curPX.toFixed(1) + 'px, ' + curPY.toFixed(1) + 'px, 0)';
            }
            if (tiltBadge) {
                tiltBadge.style.transform =
                    'translate3d(' + curBX.toFixed(1) + 'px, ' + curBY.toFixed(1) + 'px, 14px)';
            }

            var stillMoving =
                Math.abs(tgtRX - curRX) > 0.015 ||
                Math.abs(tgtRY - curRY) > 0.015 ||
                Math.abs(tgtScale - curScale) > 0.0008;

            if (stillMoving) {
                tiltRaf = window.requestAnimationFrame(stepTiltSpring);
            } else {
                tiltRaf = null;
                if (tgtScale === 1 && Math.abs(tgtRX) < 0.01 && Math.abs(tgtRY) < 0.01) {
                    tiltCard.style.transform = '';
                    if (tiltPhoto) tiltPhoto.style.transform = '';
                    if (tiltBadge) tiltBadge.style.transform = '';
                }
            }
        }

        function ensureTiltLoop() {
            if (!tiltRaf) {
                tiltRaf = window.requestAnimationFrame(stepTiltSpring);
            }
        }

        function resetTilt() {
            tgtRX = 0;
            tgtRY = 0;
            tgtScale = 1;
            tgtPX = 0;
            tgtPY = 0;
            tgtBX = 0;
            tgtBY = 0;
            tiltCard.style.setProperty('--glare-opacity', '0');
            ensureTiltLoop();
        }

        tiltCard.addEventListener('pointermove', function (e) {
            var rect = tiltCard.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var px = clamp01((e.clientX - rect.left) / rect.width);
            var py = clamp01((e.clientY - rect.top) / rect.height);
            var nx = px - 0.5;
            var ny = py - 0.5;

            tgtRX = -ny * 16;
            tgtRY = nx * 18;
            tgtScale = 1.02;
            tgtPX = -nx * 12;
            tgtPY = -ny * 12;
            tgtBX = nx * 6;
            tgtBY = ny * 5;

            tiltCard.style.setProperty('--glare-x', (px * 100).toFixed(1) + '%');
            tiltCard.style.setProperty('--glare-y', (py * 100).toFixed(1) + '%');
            tiltCard.style.setProperty('--glare-opacity', '1');
            ensureTiltLoop();
        });

        tiltCard.addEventListener('pointerleave', resetTilt);
        tiltCard.addEventListener('pointercancel', resetTilt);
    }

    // One-shot Hero typewriter (< 1.5s, non-looping)
    var typeNode = document.getElementById('hero-typewriter');
    if (typeNode && !reducedMotion) {
        var fullRole = typeNode.getAttribute('data-full-text') || typeNode.textContent;
        typeNode.textContent = '';
        var charIndex = 0;
        var typeTimer = setInterval(function () {
            charIndex += 1;
            typeNode.textContent = fullRole.slice(0, charIndex);
            if (charIndex >= fullRole.length) {
                clearInterval(typeTimer);
            }
        }, 52);
    }

    // 3-layer curtain navigation drawer (reliable open & close)
    var drawerSystem = document.getElementById('drawer-system');
    var drawer = document.getElementById('nav-drawer');
    var drawerBackdrop = document.getElementById('drawer-backdrop');
    var drawerOpenBtn = document.getElementById('drawer-open-btn');
    var drawerCloseBtn = document.getElementById('drawer-close-btn');

    function isDrawerOpen() {
        return Boolean(drawerSystem && drawerSystem.classList.contains('is-open'));
    }

    function syncScrollLock() {
        document.body.classList.toggle('lock-scroll', isDrawerOpen());
    }

    function setDrawerOpen(open, restoreFocus) {
        if (!drawerSystem || !drawerOpenBtn) return;
        drawerSystem.classList.toggle('is-open', Boolean(open));
        drawerSystem.setAttribute('aria-hidden', open ? 'false' : 'true');
        drawerOpenBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        syncScrollLock();

        if (open && drawerCloseBtn) {
            setTimeout(function () {
                if (isDrawerOpen()) drawerCloseBtn.focus();
            }, 120);
        } else if (!open && restoreFocus) {
            drawerOpenBtn.focus();
        }
    }

    if (drawerOpenBtn) {
        drawerOpenBtn.addEventListener('click', function () {
            setDrawerOpen(!isDrawerOpen(), false);
        });
    }

    if (drawerCloseBtn) {
        drawerCloseBtn.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            setDrawerOpen(false, true);
        });
    }

    if (drawerBackdrop) {
        drawerBackdrop.addEventListener('click', function () {
            setDrawerOpen(false, true);
        });
    }

    Array.prototype.slice.call(document.querySelectorAll('.drawer-nav a')).forEach(function (link) {
        link.addEventListener('click', function () {
            setDrawerOpen(false, false);
        });
    });

    document.addEventListener('keydown', function (event) {
        if (!isDrawerOpen()) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            setDrawerOpen(false, true);
            return;
        }

        if (event.key === 'Tab' && drawer) {
            var focusables = Array.prototype.slice.call(
                drawer.querySelectorAll('a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])')
            ).filter(function (el) {
                return el.offsetParent !== null;
            });
            if (!focusables.length) return;
            var first = focusables[0];
            var last = focusables[focusables.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    // Selected Project 2-slide preview switcher (Live Shot <-> Feature Architecture)
    var slideCaptions = [
        ['TAMPILAN WEBSITE SINGGAH-SANA-MUSIK.MY.ID', 'ALUR PEMESANAN, KASIR CLOUD & ADMIN']
    ];

    Array.prototype.slice.call(document.querySelectorAll('[data-slider]')).forEach(function (slider, sliderIdx) {
        var slides = Array.prototype.slice.call(slider.querySelectorAll('.preview-slide'));
        var nextBtn = slider.querySelector('[data-slide-next]');
        var counter = slider.querySelector('[data-slide-counter]');
        var label = slider.querySelector('[data-slide-label]');
        var bars = Array.prototype.slice.call(slider.querySelectorAll('.preview-bars .bar'));
        var current = 0;

        if (!nextBtn || slides.length < 2) return;

        nextBtn.addEventListener('click', function () {
            current = (current + 1) % slides.length;
            slides.forEach(function (s, idx) {
                var active = idx === current;
                s.hidden = !active;
                s.classList.toggle('is-active', active);
            });
            bars.forEach(function (b, idx) {
                b.classList.toggle('is-active', idx === current);
            });
            if (counter) {
                counter.textContent = '0' + (current + 1) + ' / 0' + slides.length;
            }
            if (label && slideCaptions[sliderIdx]) {
                label.textContent = slideCaptions[sliderIdx][current];
            }
        });
    });

    // Lightweight Scroll Choreography: Hero convex SVG arch flattens smoothly (zero sticky scroll-lock)
    var heroSection = document.getElementById('home');
    var heroArchPath = document.getElementById('hero-arch-path');

    function updateArchOnScroll() {
        if (reducedMotion || !heroSection || !heroArchPath) return;
        var hRect = heroSection.getBoundingClientRect();
        var archProgress = clamp01(-hRect.top / Math.max(220, hRect.height * 0.65));
        var ctrlY = (-6 + archProgress * 94).toFixed(1);
        heroArchPath.setAttribute('d', 'M0,88 Q720,' + ctrlY + ' 1440,88 L1440,88 L0,88 Z');
    }

    var rafScheduled = false;
    function scheduleScrollUpdate() {
        if (rafScheduled) return;
        rafScheduled = true;
        window.requestAnimationFrame(function () {
            updateArchOnScroll();
            rafScheduled = false;
        });
    }

    window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
    window.addEventListener('resize', scheduleScrollUpdate);
    updateArchOnScroll();

    // GPA 3.50 one-shot count-up animation (matching video t=28.5s -> 30.0s)
    var gpaNode = document.getElementById('gpa-counter');
    if (gpaNode && !reducedMotion && 'IntersectionObserver' in window) {
        var gpaTarget = parseFloat(gpaNode.getAttribute('data-target') || '3.50');
        var gpaObs = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                obs.unobserve(gpaNode);
                var startTs = null;
                var duration = 1100;
                function tickCount(ts) {
                    if (!startTs) startTs = ts;
                    var prog = clamp01((ts - startTs) / duration);
                    var val = easeOutCubic(prog) * gpaTarget;
                    gpaNode.textContent = val.toFixed(2);
                    if (prog < 1) {
                        window.requestAnimationFrame(tickCount);
                    } else {
                        gpaNode.textContent = gpaTarget.toFixed(2);
                    }
                }
                window.requestAnimationFrame(tickCount);
            });
        }, { threshold: 0.35 });
        gpaObs.observe(gpaNode);
    }

    // Academic curriculum matrix filter
    var domainChips = Array.prototype.slice.call(document.querySelectorAll('[data-domain-filter]'));
    var moduleCells = Array.prototype.slice.call(document.querySelectorAll('#module-matrix .module-cell'));

    domainChips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            var target = chip.getAttribute('data-domain-filter') || 'all';
            domainChips.forEach(function (c) {
                var active = c === chip;
                c.classList.toggle('is-active', active);
                c.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
            moduleCells.forEach(function (cell) {
                var match = target === 'all' || cell.getAttribute('data-domain') === target;
                cell.hidden = !match;
            });
        });
    });

    // Live WIB time in Contact header
    var wibNode = document.getElementById('wib-time');
    function updateWibClock() {
        if (!wibNode || !window.Intl) return;
        try {
            var fmt = new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            wibNode.textContent = fmt.format(new Date()).replace('.', ':') + ' WIB';
        } catch (e) {
            wibNode.textContent = 'WIB';
        }
    }
    updateWibClock();
    setInterval(updateWibClock, 30000);

    // One-shot scroll reveal for sections, cards & showcase items (never stays invisible on anchor jump)
    var revealNodes = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (reducedMotion || !('IntersectionObserver' in window)) {
        revealNodes.forEach(function (el) {
            el.classList.add('is-visible');
        });
    } else {
        var revealObserver = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -16px 0px' });

        revealNodes.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.96) {
                el.classList.add('is-visible');
            } else {
                revealObserver.observe(el);
            }
        });
    }

    // Copy email with file:// fallback
    var copyBtn = document.getElementById('copy-email-btn');
    var copyTimer = null;

    function fallbackCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (e) {
            ok = false;
        }
        document.body.removeChild(ta);
        return ok;
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', function () {
            var email = copyBtn.getAttribute('data-email') || '';
            if (!email) return;

            function showFeedback(ok) {
                copyBtn.textContent = ok ? 'Email Tersalin' : 'Gagal Menyalin';
                clearTimeout(copyTimer);
                copyTimer = setTimeout(function () {
                    copyBtn.textContent = 'Salin Email';
                }, 2400);
            }

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(email).then(function () {
                    showFeedback(true);
                }).catch(function () {
                    showFeedback(fallbackCopy(email));
                });
            } else {
                showFeedback(fallbackCopy(email));
            }
        });
    }

    // Contact form validation and network submission states (R-27)
    var form = document.getElementById('portfolio-form');
    var submitBtn = document.getElementById('btn-submit');
    var statusBanner = document.getElementById('form-status');

    if (form && submitBtn && statusBanner) {
        var formFields = {
            name: {
                el: document.getElementById('field-name'),
                err: document.getElementById('err-name'),
                check: function (v) {
                    return v.trim() ? '' : 'Mohon isi nama lengkap atau instansi Anda.';
                }
            },
            email: {
                el: document.getElementById('field-email'),
                err: document.getElementById('err-email'),
                check: function (v) {
                    var s = v.trim();
                    if (!s) return 'Mohon isi alamat email aktif Anda.';
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) {
                        return 'Format email belum valid (contoh: nama@instansi.com).';
                    }
                    return '';
                }
            },
            message: {
                el: document.getElementById('field-message'),
                err: document.getElementById('err-message'),
                check: function (v) {
                    var s = v.trim();
                    if (!s) return 'Mohon tuliskan isi pesan Anda.';
                    if (s.length < 10) return 'Isi pesan minimal 10 karakter agar keperluan jelas.';
                    return '';
                }
            }
        };

        function showFieldErr(f, msg) {
            if (!f.el || !f.err) return;
            if (msg) {
                f.el.setAttribute('aria-invalid', 'true');
                f.err.textContent = 'Perhatian: ' + msg;
                f.err.hidden = false;
            } else {
                f.el.removeAttribute('aria-invalid');
                f.err.textContent = '';
                f.err.hidden = true;
            }
        }

        function showFormBanner(state, role, html) {
            statusBanner.setAttribute('data-state', state);
            statusBanner.setAttribute('role', role);
            statusBanner.innerHTML = html;
            statusBanner.hidden = false;
        }

        Object.keys(formFields).forEach(function (k) {
            var f = formFields[k];
            if (!f.el) return;
            f.el.addEventListener('input', function () {
                if (f.el.getAttribute('aria-invalid') === 'true') {
                    showFieldErr(f, f.check(f.el.value));
                }
            });
            f.el.addEventListener('focus', function () {
                if (window.innerWidth <= 768) {
                    setTimeout(function () {
                        f.el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
                    }, 220);
                }
            });
        });

        form.addEventListener('submit', function (event) {
            event.preventDefault();

            var firstBad = null;
            Object.keys(formFields).forEach(function (k) {
                var f = formFields[k];
                var msg = f.check(f.el ? f.el.value : '');
                showFieldErr(f, msg);
                if (msg && !firstBad) firstBad = f.el;
            });

            if (firstBad) {
                showFormBanner('error', 'alert', 'Formulir belum lengkap. Periksa kolom yang ditandai di atas.');
                firstBad.focus();
                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Mengirim...';
            showFormBanner('loading', 'status', 'Sedang mengirim pesan ke kotak masuk Rizki...');

            fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                if (res.ok) {
                    form.reset();
                    showFormBanner(
                        'success',
                        'status',
                        'Pesan berhasil dikirim. Terima kasih, Rizki akan membalas ke alamat email Anda.'
                    );
                } else {
                    showFormBanner(
                        'error',
                        'alert',
                        'Pengiriman ditolak layanan formulir. Silakan coba lagi atau kirim email langsung ke <a href="mailto:rizki.44124327@mhs.polines.ac.id">rizki.44124327@mhs.polines.ac.id</a>.'
                    );
                }
            }).catch(function () {
                showFormBanner(
                    'error',
                    'alert',
                    'Pengiriman gagal karena kendala jaringan. Silakan coba lagi atau hubungi <a href="mailto:rizki.44124327@mhs.polines.ac.id">rizki.44124327@mhs.polines.ac.id</a>.'
                );
            }).finally(function () {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Kirim Pesan';
            });
        });
    }
})();
