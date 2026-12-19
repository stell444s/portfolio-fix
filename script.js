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
    var archiveOverlay = document.getElementById('archive-overlay');
    var detailOverlay = document.getElementById('detail-overlay');
    var portalWipe = document.getElementById('portal-wipe');
    var mainReturnTrigger = null;

    function isDrawerOpen() {
        return Boolean(drawerSystem && drawerSystem.classList.contains('is-open'));
    }

    function syncScrollLock() {
        var archiveOpen = archiveOverlay && !archiveOverlay.hidden;
        var detailOpen = detailOverlay && !detailOverlay.hidden;
        document.body.classList.toggle('lock-scroll', Boolean(isDrawerOpen() || archiveOpen || detailOpen));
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

    Array.prototype.slice.call(document.querySelectorAll('.drawer-nav a[href^="#"]')).forEach(function (link) {
        link.addEventListener('click', function () {
            setDrawerOpen(false, false);
        });
    });

    // Circular ink portal wipe transition (matching reference video t=38.8s & t=48.5s)
    var portalBusy = false;

    function resolveOrigin(source) {
        if (source && typeof source.clientX === 'number' && (source.clientX || source.clientY)) {
            return { x: source.clientX, y: source.clientY };
        }
        var el = source && source.currentTarget ? source.currentTarget : source;
        if (el && typeof el.getBoundingClientRect === 'function') {
            var rect = el.getBoundingClientRect();
            return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) };
        }
        return { x: Math.round(window.innerWidth * 0.85), y: 44 };
    }

    function runPortalTransition(originSource, swapFn) {
        if (reducedMotion || !portalWipe) {
            swapFn();
            return;
        }
        if (portalBusy) return;
        portalBusy = true;

        var pt = resolveOrigin(originSource);
        portalWipe.classList.add('is-active');
        portalWipe.style.transition = 'none';
        portalWipe.style.clipPath = 'circle(0px at ' + pt.x + 'px ' + pt.y + 'px)';
        void portalWipe.offsetWidth;

        portalWipe.style.transition = 'clip-path 0.36s cubic-bezier(0.76, 0, 0.24, 1)';
        portalWipe.style.clipPath = 'circle(150vmax at ' + pt.x + 'px ' + pt.y + 'px)';

        setTimeout(function () {
            swapFn();

            portalWipe.style.transition = 'none';
            portalWipe.style.clipPath = 'circle(150vmax at 16% 12%)';
            void portalWipe.offsetWidth;

            portalWipe.style.transition = 'clip-path 0.44s cubic-bezier(0.16, 1, 0.3, 1)';
            portalWipe.style.clipPath = 'circle(0px at 16% 12%)';

            setTimeout(function () {
                portalWipe.classList.remove('is-active');
                portalWipe.style.transition = 'none';
                portalBusy = false;
            }, 450);
        }, 365);
    }

    function pulseOverlayEntrance(overlayEl) {
        if (!overlayEl || reducedMotion) return;
        overlayEl.classList.remove('is-entering');
        void overlayEl.offsetWidth;
        overlayEl.classList.add('is-entering');
    }

    // Project study dataset
    var projectsData = {
        reporting: {
            kicker: 'PROJECT 01 / AKUNTANSI KEUANGAN',
            title: 'Financial Reporting & Reconciliation',
            summary: 'Pencatatan dan analisis transaksi keuangan studi kasus berdasarkan prinsip akuntansi yang berlaku untuk menghasilkan laporan laba rugi, laporan perubahan ekuitas, dan neraca keuangan yang seimbang.',
            role: 'Praktikan Akuntansi Keuangan',
            discipline: 'Pelaporan Keuangan & Rekonsiliasi',
            steps: [
                'Memeriksa bukti transaksi harian dan melakukan klasifikasi akun ke dalam jurnal umum maupun jurnal khusus.',
                'Memindahkan saldo akun ke buku besar dan menyusun neraca saldo awal periode.',
                'Menghitung serta mencatat ayat jurnal penyesuaian akhir periode pada kertas kerja Microsoft Excel.',
                'Menyusun rekonsiliasi saldo dan menyajikan Laporan Laba Rugi, Perubahan Ekuitas, serta Neraca.'
            ],
            outcomeLead: 'Menata alur pembukuan yang rapi dari bukti transaksi mentah menjadi paket laporan keuangan yang mudah ditelusuri.',
            outcomes: [
                'Meminimalkan selisih pencatatan melalui pemeriksaan silang antar-lajur di kertas kerja Excel.',
                'Memastikan keseimbangan posisi aset, liabilitas, dan ekuitas sesuai persamaan dasar akuntansi.',
                'Menyajikan format laporan yang terstruktur dan siap diperiksa dalam evaluasi praktikum.'
            ],
            tags: ['ACCOUNTING', 'RECONCILIATION', 'ADJUSTING ENTRIES', 'FINANCIAL STATEMENTS', 'MICROSOFT EXCEL'],
            nextId: 'taxation'
        },
        taxation: {
            kicker: 'PROJECT 02 / PERPAJAKAN',
            title: 'Taxation Case Studies (PPh & PPN)',
            summary: 'Studi kasus perhitungan kewajiban pajak dasar yang mencakup Pajak Penghasilan (PPh) dan Pajak Pertambahan Nilai (PPN) dari skenario transaksi komersial akademik sesuai regulasi perpajakan.',
            role: 'Mahasiswa Studi Perpajakan',
            discipline: 'Perhitungan PPh & PPN',
            steps: [
                'Mengidentifikasi subjek, objek pajak, serta kategori transaksi yang dikenakan PPh maupun PPN.',
                'Menghitung Dasar Pengenaan Pajak (DPP) dari nilai transaksi komersial studi kasus.',
                'Menerapkan tarif PPh yang relevan serta menghitung selisih PPN Keluaran dan PPN Masukan.',
                'Mencatat jurnal akuntansi perpajakan untuk mengakui utang atau pajak dibayar di muka.'
            ],
            outcomeLead: 'Melatih ketelitian perhitungan kewajiban pajak agar pencatatan komersial selaras dengan ketentuan fiskal.',
            outcomes: [
                'Pemisahan komponen PPN Masukan dan PPN Keluaran secara tertib dari bukti faktur.',
                'Perhitungan potongan PPh yang terukur menggunakan lembar kerja terstruktur.',
                'Integrasi nilai pajak terutang langsung ke dalam siklus pencatatan jurnal akuntansi.'
            ],
            tags: ['TAXATION', 'PPH', 'PPN', 'TAX COMPLIANCE', 'SPREADSHEET'],
            nextId: 'odoo'
        },
        odoo: {
            kicker: 'PROJECT 03 / SISTEM INFORMASI AKUNTANSI',
            title: 'Odoo ERP Simulation',
            summary: 'Simulasi operasional modul akuntansi pada sistem Enterprise Resource Planning (Odoo) mulai dari pengaturan transaksi faktur, validasi pembayaran, hingga penarikan laporan keuangan dasar.',
            role: 'Operator Simulasi ERP',
            discipline: 'Sistem Informasi Akuntansi',
            steps: [
                'Meninjau struktur bagan akun (Chart of Accounts) dan jurnal operasional di dalam modul akuntansi Odoo.',
                'Memasukkan dokumen faktur pelanggan (Customer Invoice) serta tagihan pemasok (Vendor Bill).',
                'Menjalankan simulasi validasi pembayaran dan pencocokan mutasi kas/bank pada sistem.',
                'Menarik serta memverifikasi laporan laba rugi dan neraca dasar yang dihasilkan otomatis oleh Odoo.'
            ],
            outcomeLead: 'Memahami bagaimana transaksi operasional bisnis terhubung langsung ke buku besar dalam sistem ERP modern.',
            outcomes: [
                'Penelusuran jejak audit (audit trail) dari dokumen faktur hingga ayat jurnal otomatis.',
                'Pemahaman alur kerja terintegrasi antara pencatatan piutang, utang, dan kas.',
                'Pemeriksaan konsistensi angka laporan output ERP terhadap data transaksi yang diinput.'
            ],
            tags: ['ODOO ERP', 'ACCOUNTING MODULE', 'WORKFLOW SIMULATION', 'DATA ENTRY', 'REPORTING'],
            nextId: 'reporting'
        }
    };

    function populateProjectDetail(projectId) {
        var item = projectsData[projectId];
        if (!item) return false;

        document.getElementById('detail-kicker').textContent = item.kicker;
        document.getElementById('detail-title').textContent = item.title;
        document.getElementById('detail-summary').textContent = item.summary;
        document.getElementById('detail-role').textContent = item.role;
        document.getElementById('detail-discipline').textContent = item.discipline;
        document.getElementById('detail-outcome-lead').textContent = item.outcomeLead;

        var stepsList = document.getElementById('detail-steps');
        stepsList.innerHTML = '';
        item.steps.forEach(function (step, idx) {
            var li = document.createElement('li');
            var num = document.createElement('span');
            num.className = 'tabular';
            num.textContent = '0' + (idx + 1);
            var text = document.createElement('span');
            text.textContent = step;
            li.appendChild(num);
            li.appendChild(text);
            stepsList.appendChild(li);
        });

        var outcomesList = document.getElementById('detail-outcomes');
        outcomesList.innerHTML = '';
        item.outcomes.forEach(function (pt) {
            var li = document.createElement('li');
            li.textContent = pt;
            outcomesList.appendChild(li);
        });

        var tagsList = document.getElementById('detail-tags');
        tagsList.innerHTML = '';
        item.tags.forEach(function (tag) {
            var li = document.createElement('li');
            li.textContent = tag;
            tagsList.appendChild(li);
        });

        var nextBtn = document.getElementById('detail-next-btn');
        var nextData = projectsData[item.nextId];
        if (nextBtn && nextData) {
            nextBtn.setAttribute('data-next-id', item.nextId);
            document.getElementById('detail-next-title').textContent = nextData.title;
        }
        return true;
    }

    function recordMainTrigger(triggerEl) {
        if (!triggerEl) return;
        var insideOverlay = (archiveOverlay && archiveOverlay.contains(triggerEl)) ||
            (detailOverlay && detailOverlay.contains(triggerEl));
        if (!insideOverlay) {
            mainReturnTrigger = triggerEl;
        }
    }

    function openArchive(triggerEl, eventObj) {
        if (!archiveOverlay) return;
        recordMainTrigger(triggerEl);
        runPortalTransition(eventObj || triggerEl, function () {
            setDrawerOpen(false, false);
            if (detailOverlay) detailOverlay.hidden = true;
            archiveOverlay.hidden = false;
            var scroller = archiveOverlay.querySelector('.overlay-scroll');
            if (scroller) scroller.scrollTop = 0;
            pulseOverlayEntrance(archiveOverlay);
            syncScrollLock();
            var closeBtn = archiveOverlay.querySelector('[data-close-overlay]');
            if (closeBtn) closeBtn.focus();
        });
    }

    function openProjectDetail(projectId, triggerEl, eventObj) {
        if (!projectsData[projectId] || !detailOverlay) return;
        recordMainTrigger(triggerEl);
        runPortalTransition(eventObj || triggerEl, function () {
            populateProjectDetail(projectId);
            setDrawerOpen(false, false);
            if (archiveOverlay) archiveOverlay.hidden = true;
            detailOverlay.hidden = false;
            var scroller = detailOverlay.querySelector('.overlay-scroll');
            if (scroller) scroller.scrollTop = 0;
            pulseOverlayEntrance(detailOverlay);
            syncScrollLock();
            var closeBtn = detailOverlay.querySelector('[data-close-overlay]');
            if (closeBtn) closeBtn.focus();
        });
    }

    function closeAllOverlays(eventObj) {
        var activeOverlay = (detailOverlay && !detailOverlay.hidden) ? detailOverlay :
            ((archiveOverlay && !archiveOverlay.hidden) ? archiveOverlay : null);
        var origin = eventObj || (activeOverlay ? activeOverlay.querySelector('[data-close-overlay]') : null);

        runPortalTransition(origin, function () {
            if (archiveOverlay) archiveOverlay.hidden = true;
            if (detailOverlay) detailOverlay.hidden = true;
            syncScrollLock();
            if (mainReturnTrigger && mainReturnTrigger.offsetParent !== null) {
                mainReturnTrigger.focus();
            } else if (drawerOpenBtn) {
                drawerOpenBtn.focus();
            }
        });
    }

    Array.prototype.slice.call(document.querySelectorAll('[data-open-archive]')).forEach(function (btn) {
        btn.addEventListener('click', function (event) {
            openArchive(btn, event);
        });
    });

    Array.prototype.slice.call(document.querySelectorAll('[data-open-project]')).forEach(function (btn) {
        btn.addEventListener('click', function (event) {
            openProjectDetail(btn.getAttribute('data-open-project'), btn, event);
        });
    });

    Array.prototype.slice.call(document.querySelectorAll('[data-close-overlay]')).forEach(function (btn) {
        btn.addEventListener('click', function (event) {
            closeAllOverlays(event);
        });
    });

    var toArchiveBtn = document.getElementById('detail-to-archive-btn');
    if (toArchiveBtn) {
        toArchiveBtn.addEventListener('click', function (event) {
            openArchive(toArchiveBtn, event);
        });
    }

    var detailNextBtn = document.getElementById('detail-next-btn');
    if (detailNextBtn) {
        detailNextBtn.addEventListener('click', function (event) {
            var nextId = detailNextBtn.getAttribute('data-next-id');
            if (nextId) openProjectDetail(nextId, detailNextBtn, event);
        });
    }

    function getActiveModal() {
        if (detailOverlay && !detailOverlay.hidden) return detailOverlay;
        if (archiveOverlay && !archiveOverlay.hidden) return archiveOverlay;
        if (isDrawerOpen()) return drawer;
        return null;
    }

    document.addEventListener('keydown', function (event) {
        var activeModal = getActiveModal();
        if (!activeModal) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            if (activeModal === drawer) {
                setDrawerOpen(false, true);
            } else {
                closeAllOverlays(null);
            }
            return;
        }

        if (event.key === 'Tab') {
            var focusables = Array.prototype.slice.call(
                activeModal.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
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

    // Archive filter + search + Empty State
    var archivePills = Array.prototype.slice.call(document.querySelectorAll('[data-archive-cat]'));
    var archiveSearch = document.getElementById('archive-search');
    var archiveCards = Array.prototype.slice.call(document.querySelectorAll('.archive-card'));
    var archiveEmpty = document.getElementById('archive-empty');
    var archiveResetBtn = document.getElementById('archive-reset-btn');
    var archiveCountLabel = document.getElementById('archive-count-label');
    var activeArchiveCat = 'all';

    function filterArchive() {
        var query = archiveSearch ? archiveSearch.value.trim().toLowerCase() : '';
        var visibleCount = 0;

        archiveCards.forEach(function (card) {
            var catMatch = activeArchiveCat === 'all' || card.getAttribute('data-cat') === activeArchiveCat;
            var haystack = (card.textContent + ' ' + (card.getAttribute('data-keywords') || '')).toLowerCase();
            var queryMatch = !query || haystack.indexOf(query) !== -1;
            var show = catMatch && queryMatch;
            card.hidden = !show;
            if (show) visibleCount += 1;
        });

        if (archiveCountLabel) {
            archiveCountLabel.textContent = 'MENAMPILKAN 0' + visibleCount + ' STUDI KASUS';
        }
        if (archiveEmpty) {
            archiveEmpty.hidden = visibleCount > 0;
        }
    }

    archivePills.forEach(function (pill) {
        pill.addEventListener('click', function () {
            activeArchiveCat = pill.getAttribute('data-archive-cat') || 'all';
            archivePills.forEach(function (p) {
                var isMatch = p === pill;
                p.classList.toggle('is-active', isMatch);
                p.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
            });
            filterArchive();
        });
    });

    if (archiveSearch) {
        archiveSearch.addEventListener('input', filterArchive);
    }

    if (archiveResetBtn) {
        archiveResetBtn.addEventListener('click', function () {
            activeArchiveCat = 'all';
            if (archiveSearch) archiveSearch.value = '';
            archivePills.forEach(function (p) {
                var isAll = p.getAttribute('data-archive-cat') === 'all';
                p.classList.toggle('is-active', isAll);
                p.setAttribute('aria-pressed', isAll ? 'true' : 'false');
            });
            filterArchive();
            if (archiveSearch) archiveSearch.focus();
        });
    }

    // Selected Projects 2-slide preview switcher
    var slideCaptions = [
        ['ALUR REKONSILIASI & KERTAS KERJA', 'KOMPONEN OUTPUT LAPORAN KEUANGAN'],
        ['SKEMA PERHITUNGAN DPP, PPH & PPN', 'VERIFIKASI TARIF & KEPATUHAN PAJAK'],
        ['ALUR INPUT TRANSAKSI & PELAPORAN ODOO', 'INTEGRASI JURNAL OTOMATIS ERP']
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
