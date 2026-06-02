/* ==========================================
   妄想山海游戏辅助 - 公共脚本
   功能: 移动端导航菜单 / 轮播图 / 工具函数
   ========================================== */

(function() {
    'use strict';

    // ========================================
    // 1. 移动端汉堡菜单
    // ========================================
    function initMobileNav() {
        const navCenter = document.querySelector('.nav-center');
        const topNav = document.querySelector('.top-nav');
        const navToggle = document.querySelector('.nav-toggle');
        const mobileNav = document.querySelector('.mobile-nav');
        const navOverlay = document.querySelector('.nav-overlay');
        const body = document.body;

        // If mobile nav elements already exist, just wire them up
        if (navToggle && mobileNav) {
            setupMobileNav(navToggle, mobileNav, navOverlay, body);
            return;
        }

        // Otherwise create them from the desktop nav
        if (!navCenter || !topNav) return;

        // 判断当前页面名称，用于高亮
        var currentPage = getCurrentPage();

        // Create hamburger button
        var toggle = document.createElement('button');
        toggle.className = 'nav-toggle';
        toggle.setAttribute('aria-label', '打开导航菜单');
        for (var i = 0; i < 3; i++) {
            toggle.appendChild(document.createElement('span'));
        }
        topNav.appendChild(toggle);

        // Create overlay
        var overlay = document.createElement('div');
        overlay.className = 'nav-overlay';
        document.body.appendChild(overlay);

        // Create mobile nav
        var mNav = document.createElement('div');
        mNav.className = 'mobile-nav';

        // Clone nav items from desktop nav-center
        var navLinks = navCenter.querySelectorAll('.nav-btn-wrap');
        navLinks.forEach(function(wrap) {
            var link = wrap.querySelector('.nav-btn');
            if (!link) return;
            var clone = wrap.cloneNode(true);
            var clonedLink = clone.querySelector('.nav-btn');
            if (clonedLink) {
                clonedLink.classList.remove('active');
                if (clonedLink.getAttribute('href') === currentPage) {
                    clonedLink.classList.add('active');
                    clonedLink.style.color = '#e63946';
                }
            }
            mNav.appendChild(clone);
        });

        document.body.appendChild(mNav);

        setupMobileNav(toggle, mNav, overlay, body);
    }

    function setupMobileNav(toggle, mNav, overlay, body) {
        function openNav() {
            toggle.classList.add('active');
            mNav.classList.add('show');
            if (overlay) overlay.classList.add('show');
            body.classList.add('nav-open');
            toggle.setAttribute('aria-label', '关闭导航菜单');
        }

        function closeNav() {
            toggle.classList.remove('active');
            mNav.classList.remove('show');
            if (overlay) overlay.classList.remove('show');
            body.classList.remove('nav-open');
            toggle.setAttribute('aria-label', '打开导航菜单');
        }

        toggle.addEventListener('click', function(e) {
            e.stopPropagation();
            if (mNav.classList.contains('show')) {
                closeNav();
            } else {
                openNav();
            }
        });

        // Close on overlay click
        if (overlay) {
            overlay.addEventListener('click', closeNav);
        }

        // Close on nav link click
        mNav.querySelectorAll('.nav-btn').forEach(function(btn) {
            btn.addEventListener('click', function() {
                // Allow navigation to proceed naturally
                closeNav();
            });
        });

        // Close on Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && mNav.classList.contains('show')) {
                closeNav();
            }
        });
    }

    // ========================================
    // 2. 轮播图（Banner Carousel）
    // ========================================
    function initCarousel() {
        var imgs = document.querySelectorAll('#bannerImages img');
        var dots = document.querySelectorAll('#dots span');
        if (imgs.length === 0) return;

        var total = imgs.length;
        var current = 0;
        var timer = null;

        function show(index) {
            imgs.forEach(function(img, i) {
                img.classList.toggle('active', i === index);
            });
            dots.forEach(function(dot, i) {
                dot.classList.toggle('active', i === index);
            });
            current = index;
        }

        function next() {
            show((current + 1) % total);
        }

        function start() {
            if (timer) clearInterval(timer);
            timer = setInterval(next, 3500);
        }

        // Click dots to navigate
        dots.forEach(function(dot, i) {
            dot.addEventListener('click', function() {
                show(i);
                clearInterval(timer);
                start();
            });
        });

        // Touch swipe for mobile
        var touchStartX = 0;
        var touchEndX = 0;
        var bannerEl = document.querySelector('.banner');
        if (bannerEl) {
            bannerEl.addEventListener('touchstart', function(e) {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });

            bannerEl.addEventListener('touchend', function(e) {
                touchEndX = e.changedTouches[0].screenX;
                handleSwipe();
            }, { passive: true });
        }

        function handleSwipe() {
            var diff = touchStartX - touchEndX;
            if (Math.abs(diff) < 50) return; // too short
            if (diff > 0) {
                // swipe left -> next
                next();
            } else {
                // swipe right -> previous
                show((current - 1 + total) % total);
            }
            clearInterval(timer);
            start();
        }

        start();
    }

    // ========================================
    // 3. 工具函数
    // ========================================
    function getCurrentPage() {
        var path = window.location.pathname;
        var filename = path.split('/').pop() || 'index.html';
        return filename;
    }

    // ========================================
    // 4. 初始化
    // ========================================
    function init() {
        initMobileNav();
        initCarousel();
    }

    // 等待DOM就绪
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
