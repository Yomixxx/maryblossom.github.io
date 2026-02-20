/* ===== Mary Blossom - Shared JavaScript ===== */

(function () {
    'use strict';

    /* ---------- Cart Manager ---------- */
    window.CartManager = {
        STORAGE_KEY: 'mb_cart_items',

        getItems: function () {
            try {
                var data = localStorage.getItem(this.STORAGE_KEY);
                return data ? JSON.parse(data) : [];
            } catch (e) {
                return [];
            }
        },

        saveItems: function (items) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
            // Also keep legacy key in sync for badge count
            localStorage.setItem('mb_cart', items.reduce(function (sum, i) { return sum + i.qty; }, 0));
            this.updateBadge();
        },

        addItem: function (item) {
            var items = this.getItems();
            var existing = items.find(function (i) { return i.id === item.id; });
            if (existing) {
                existing.qty += 1;
            } else {
                items.push({ id: item.id, name: item.name, price: item.price, image: item.image, category: item.category, qty: 1 });
            }
            this.saveItems(items);
            return items;
        },

        removeItem: function (id) {
            var items = this.getItems().filter(function (i) { return i.id !== id; });
            this.saveItems(items);
            return items;
        },

        updateQty: function (id, delta) {
            var items = this.getItems();
            var item = items.find(function (i) { return i.id === id; });
            if (item) {
                item.qty = Math.max(1, item.qty + delta);
            }
            this.saveItems(items);
            return items;
        },

        getCount: function () {
            return this.getItems().reduce(function (sum, i) { return sum + i.qty; }, 0);
        },

        getSubtotal: function () {
            return this.getItems().reduce(function (sum, i) { return sum + (i.price * i.qty); }, 0);
        },

        clear: function () {
            localStorage.removeItem(this.STORAGE_KEY);
            localStorage.setItem('mb_cart', 0);
            this.updateBadge();
        },

        updateBadge: function () {
            var badges = document.querySelectorAll('.cart-count');
            var count = this.getCount();
            badges.forEach(function (badge) {
                badge.textContent = count;
            });
        }
    };

    /* ---------- Glass Navigation on Scroll ---------- */
    var navbar = document.getElementById('navbar');
    if (navbar) {
        window.addEventListener('scroll', function () {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        });
    }

    /* ---------- Mobile Hamburger Menu ---------- */
    var hamburger = document.querySelector('.hamburger');
    var navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', function () {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('open');
            var expanded = hamburger.getAttribute('aria-expanded') === 'true';
            hamburger.setAttribute('aria-expanded', !expanded);
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                hamburger.classList.remove('active');
                navLinks.classList.remove('open');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ---------- Page Transitions ---------- */
    var pageTransition = document.getElementById('pageTransition');
    if (pageTransition) {
        window.addEventListener('load', function () {
            pageTransition.classList.add('fade-out');
        });

        document.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function (e) {
                var href = this.getAttribute('href');
                if (href && href.indexOf('.html') !== -1 && href.indexOf('#') === -1) {
                    e.preventDefault();
                    var targetUrl = this.href;
                    pageTransition.classList.remove('fade-out');
                    setTimeout(function () { window.location.href = targetUrl; }, 800);
                }
            });
        });
    }

    /* ---------- Cart Badge ---------- */
    CartManager.updateBadge();

    /* ---------- Scroll Reveal Observer ---------- */
    var revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
    if (revealElements.length > 0) {
        var observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(function (el) {
            observer.observe(el);
        });
    }

    /* ---------- Modal Keyboard Trap ---------- */
    window.trapFocus = function (modalElement) {
        var focusable = modalElement.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable.length === 0) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        modalElement.addEventListener('keydown', function (e) {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === first) { e.preventDefault(); last.focus(); }
                } else {
                    if (document.activeElement === last) { e.preventDefault(); first.focus(); }
                }
            }
            if (e.key === 'Escape') {
                modalElement.classList.remove('active');
            }
        });
    };

})();
