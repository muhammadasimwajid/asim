/* ==========================================================================
   Muhammad Asim — Portfolio · Shared JavaScript
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Toast ---------- */
  var toastEl = $('#toast');
  var toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ---------- Header state, scroll progress, back-to-top ---------- */
  var header = $('#siteHeader');
  var progress = $('#scrollProgress');
  var toTop = $('#toTop');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (progress) progress.style.width = (max > 0 ? Math.min(y / max, 1) * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('show', y > 480);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Mobile navigation ---------- */
  var navToggle = $('#navToggle');
  var mobileMenu = $('#mobileMenu');

  function openMenu() {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.add('open');
    navToggle.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
  }
  function closeMenu() {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.classList.remove('open');
    navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
  }
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      if (mobileMenu.classList.contains('open')) closeMenu(); else openMenu();
    });
    $$('a', mobileMenu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('click', function (e) {
      if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !navToggle.contains(e.target)) closeMenu();
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1100) closeMenu(); });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Animated counters ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var duration = 1500;
    var startTime = null;
    function step(now) {
      if (startTime === null) startTime = now;
      var p = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if (!('IntersectionObserver' in window) || reduceMotion) {
      counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
    } else {
      var counterObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { counterObserver.observe(el); });
    }
  }

  /* ---------- Typing effect (home hero) ---------- */
  var typeEl = $('#typeText');
  if (typeEl) {
    var words = ['Web Developer', 'Software Engineer', 'Full-Stack Developer', 'UI/UX Enthusiast'];
    if (reduceMotion) {
      typeEl.textContent = words[0];
    } else {
      var wordIndex = 0;
      var charIndex = 0;
      var deleting = false;
      (function typeTick() {
        var word = words[wordIndex];
        charIndex = deleting ? charIndex - 1 : charIndex + 1;
        typeEl.textContent = word.slice(0, charIndex);
        var delay = deleting ? 42 : 82;
        if (!deleting && charIndex === word.length) {
          deleting = true;
          delay = 1700;
        } else if (deleting && charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          delay = 340;
        }
        setTimeout(typeTick, delay);
      })();
    }
  }

  /* ---------- Copy to clipboard ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy')).then(function (ok) {
        showToast(ok ? 'Copied to clipboard: ' + btn.getAttribute('data-copy') : 'Could not copy — please copy it manually.');
      });
    });
  });

  /* ---------- Skills tabs & animated bars ---------- */
  function animateSkills(scope) {
    if (!scope) return;
    $$('.skill-row', scope).forEach(function (row, i) {
      row.classList.remove('animate');
      setTimeout(function () { row.classList.add('animate'); }, reduceMotion ? 0 : 110 + i * 75);
    });
  }
  var skillTabs = $$('.tab');
  var skillSection = $('#skillsPanel');
  if (skillTabs.length && skillSection) {
    skillTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var targetId = tab.getAttribute('data-tab');
        skillTabs.forEach(function (t) {
          var isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        $$('.skill-panel', skillSection).forEach(function (panel) {
          panel.classList.toggle('active', panel.id === targetId);
        });
        animateSkills($('#' + targetId));
      });
    });
    if ('IntersectionObserver' in window && !reduceMotion) {
      var skillsObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateSkills($('.skill-panel.active', skillSection));
            obs.disconnect();
          }
        });
      }, { threshold: 0.18 });
      skillsObserver.observe(skillSection);
    } else {
      animateSkills($('.skill-panel.active', skillSection));
    }
  }

  /* ---------- Project data & modal ---------- */
  var PROJECTS = {
    cattle: {
      title: 'Cattle Farm Management System',
      cat: 'Dairy Farm Platform',
      image: 'assets/img/cattle.jpg',
      tagline: 'A complete digital platform for managing a modern dairy farm — from herd records and milk production to feed, breeding and finances.',
      overview: 'Built for dairy farmers who want to replace paper registers and spreadsheets with one clear dashboard. Every animal\u2019s history stays in one place, daily milk yield is tracked automatically and farm operations turn into simple reports that support better decisions.',
      features: [
        'Cattle & herd profiles with full history',
        'Daily milk production tracking & reports',
        'Breeding, pregnancy and calving records',
        'Feed, medicine and inventory management',
        'Farm income & expense tracking',
        'Role-based access for farm staff'
      ],
      stack: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS'],
      role: 'Full-Stack Developer',
      timeline: 'Personal / Client Project',
      highlight: 'Farm operations in one dashboard'
    },
    factory: {
      title: 'Factory Management System',
      cat: 'Industrial Production Suite',
      image: 'assets/img/factory.jpg',
      tagline: 'A centralised system for planning production, tracking raw materials, managing workers and keeping factory operations visible in real time.',
      overview: 'Designed for manufacturing units that need clarity across the shop floor. Production orders, inventory, staff shifts and dispatch are connected in a single workflow, so managers can see exactly what is in progress, what is delayed and what is running low.',
      features: [
        'Production planning & order tracking',
        'Raw material & stock management',
        'Employee, shift & attendance records',
        'Machine and maintenance logs',
        'Purchase, sales & dispatch records',
        'Analytics dashboards for managers'
      ],
      stack: ['Laravel', 'PHP', 'MySQL', 'JavaScript', 'Tailwind CSS'],
      role: 'Full-Stack Developer',
      timeline: 'Personal / Client Project',
      highlight: 'End-to-end production visibility'
    },
    home: {
      title: 'Home Management System',
      cat: 'Smart Home Platform',
      image: 'assets/img/smart-home.jpg',
      tagline: 'A smart home management system that brings devices, household tasks, bills and family members together in one simple app.',
      overview: 'A modern home runs on many small things — devices, maintenance, bills and shared responsibilities. This system brings them together so a family can control connected devices, plan tasks, track monthly expenses and receive timely reminders from one clean dashboard.',
      features: [
        'Smart device & room management',
        'Task & maintenance scheduling',
        'Utility bill tracking and reminders',
        'Family member accounts & permissions',
        'Household expense overview',
        'Real-time alerts & notifications'
      ],
      stack: ['React', 'Node.js', 'MySQL', 'JavaScript', 'Tailwind CSS'],
      role: 'Full-Stack Developer',
      timeline: 'Personal / Client Project',
      highlight: 'One dashboard for the whole home'
    },
    portfolio: {
      title: 'Personal Portfolio Website',
      cat: 'Web Platform',
      image: null,
      coverIcon: 'fa-solid fa-window-restore',
      coverLabel: 'Portfolio \u00b7 2026',
      tagline: 'A fast, responsive and fully custom portfolio with dedicated pages for skills, projects, services, experience, CV and resume.',
      overview: 'Designed and developed from scratch to present my work in a clear, memorable way. The site includes a case-study system, animated skill meters, a validated contact form, printable CV and resume pages and a consistent design system — with no page builder and no heavy framework.',
      features: [
        'Fully responsive multi-page layout',
        'Filterable project showcase with case studies',
        'Dedicated CV and resume pages (print & download)',
        'Validated contact form with WhatsApp option',
        'Smooth scroll animations and micro-interactions',
        'Custom design system written in pure CSS'
      ],
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
      role: 'Designer & Developer',
      timeline: 'Personal Project \u00b7 2026',
      highlight: '100% custom-built, zero frameworks'
    }
  };

  var modal = $('#projectModal');
  var modalBanner = $('#pmBanner');
  var modalBody = $('#pmBody');
  var lastFocused = null;

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function openProject(key, push) {
    if (!modal) return;
    var p = PROJECTS[key];
    if (!p) return;
    lastFocused = document.activeElement;

    if (modalBanner) {
      modalBanner.innerHTML = p.image
        ? '<img src="' + p.image + '" alt="' + escapeHTML(p.title) + '">'
        : '<div class="project-cover"><i class="' + p.coverIcon + '"></i><span>' + escapeHTML(p.coverLabel) + '</span></div>';
    }
    if (modalBody) {
      var featuresHTML = p.features.map(function (f) { return '<li>' + escapeHTML(f) + '</li>'; }).join('');
      var stackHTML = p.stack.map(function (s) { return '<span class="tag">' + escapeHTML(s) + '</span>'; }).join('');
      var projectQuery = encodeURIComponent(p.title);
      modalBody.innerHTML =
        '<span class="modal-cat">' + escapeHTML(p.cat) + '</span>' +
        '<h2 id="pmTitle">' + escapeHTML(p.title) + '</h2>' +
        '<p>' + escapeHTML(p.tagline) + '</p>' +
        '<div class="modal-meta">' +
          '<div><span>My Role</span><strong>' + escapeHTML(p.role) + '</strong></div>' +
          '<div><span>Timeline</span><strong>' + escapeHTML(p.timeline) + '</strong></div>' +
          '<div><span>Project Type</span><strong>' + escapeHTML(p.cat) + '</strong></div>' +
          '<div><span>Highlight</span><strong>' + escapeHTML(p.highlight) + '</strong></div>' +
        '</div>' +
        '<h4 class="modal-section-title"><i class="fa-solid fa-circle-info"></i> Overview</h4>' +
        '<p>' + escapeHTML(p.overview) + '</p>' +
        '<h4 class="modal-section-title"><i class="fa-solid fa-list-check"></i> Key Features</h4>' +
        '<ul class="modal-features">' + featuresHTML + '</ul>' +
        '<h4 class="modal-section-title"><i class="fa-solid fa-layer-group"></i> Tech Stack</h4>' +
        '<div class="tag-row">' + stackHTML + '</div>' +
        '<div class="modal-cta">' +
          '<a href="contact.html?service=' + projectQuery + '" class="btn btn-primary btn-sm">Build Something Like This <i class="fa-solid fa-arrow-right"></i></a>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-close>Close</button>' +
        '</div>';
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = $('.modal-close', modal);
    if (closeBtn) closeBtn.focus();

    try {
      var url = new URL(window.location.href);
      url.searchParams.set('project', key);
      window.history.replaceState({}, '', url.toString());
    } catch (err) { /* ignore (file:// or sandboxed) */ }
  }

  function closeProject() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    try {
      var url = new URL(window.location.href);
      url.searchParams.delete('project');
      window.history.replaceState({}, '', url.toString());
    } catch (err) { /* ignore */ }
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  if (modal) {
    $$('[data-project]').forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        openProject(trigger.getAttribute('data-project'));
      });
    });
    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) closeProject();
    });
    /* Deep link: projects.html?project=cattle */
    try {
      var params = new URLSearchParams(window.location.search);
      var initial = params.get('project');
      if (initial && PROJECTS[initial]) {
        setTimeout(function () { openProject(initial); }, 260);
      }
    } catch (err) { /* ignore */ }
  }

  /* ---------- Global Escape: close project modal and mobile menu ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeProject(); closeMenu(); }
  });

  /* ---------- Project filters ---------- */
  var filterBtns = $$('.filter-btn');
  if (filterBtns.length) {
    var projectCards = $$('.project-grid .project-card');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) {
          var isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
        projectCards.forEach(function (card) {
          var match = filter === 'all' || card.getAttribute('data-category') === filter;
          card.classList.toggle('hidden', !match);
          if (match) {
            card.style.animation = 'none';
            void card.offsetWidth;
            card.style.animation = '';
          }
        });
      });
    });
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq-item').forEach(function (item) {
    var btn = $('.faq-q', item);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      $$('.faq-item').forEach(function (other) {
        other.classList.remove('open');
        var otherBtn = $('.faq-q', other);
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Contact form ---------- */
  var form = $('#contactForm');
  if (form) {
    var nameEl = $('#cfName');
    var emailEl = $('#cfEmail');
    var subjectEl = $('#cfSubject');
    var budgetEl = $('#cfBudget');
    var messageEl = $('#cfMessage');
    var waBtn = $('#waSend');
    var fields = [
      { el: nameEl, validate: function (v) { return v.trim().length >= 2; }, msg: 'Please enter your name (at least 2 characters).' },
      { el: emailEl, validate: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, msg: 'Please enter a valid email address.' },
      { el: messageEl, validate: function (v) { return v.trim().length >= 10; }, msg: 'Please write a short message (at least 10 characters).' }
    ];

    /* Pre-fill subject from ?service= or ?subject= */
    try {
      var q = new URLSearchParams(window.location.search);
      var prefill = q.get('service') || q.get('subject');
      if (prefill && subjectEl) subjectEl.value = 'Project Inquiry: ' + prefill;
    } catch (err) { /* ignore */ }

    function setError(field, hasError) {
      var wrap = field.el.closest('.field');
      if (!wrap) return;
      wrap.classList.toggle('error', hasError);
      field.el.setAttribute('aria-invalid', hasError ? 'true' : 'false');
      var err = $('.field-error', wrap);
      if (err) err.textContent = field.msg;
    }

    function validateForm() {
      var firstInvalid = null;
      fields.forEach(function (field) {
        var bad = !field.validate(field.el.value);
        setError(field, bad);
        if (bad && !firstInvalid) firstInvalid = field.el;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        showToast('Please check the highlighted fields.');
      }
      return !firstInvalid;
    }

    fields.forEach(function (field) {
      field.el.addEventListener('input', function () {
        if (field.validate(field.el.value)) setError(field, false);
        if (statusEl && statusEl.classList.contains('success')) setStatus('', '');
      });
    });

    function collect() {
      return {
        name: (nameEl.value || '').trim(),
        email: (emailEl.value || '').trim(),
        subject: (subjectEl && subjectEl.value ? subjectEl.value.trim() : '') || ('Project Inquiry from ' + (nameEl.value || '').trim()),
        budget: budgetEl ? budgetEl.value : '',
        message: (messageEl.value || '').trim()
      };
    }

    /* Web3Forms — delivers the message straight to muhammadasimwajid@gmail.com */
    var FORM_ENDPOINT = 'https://api.web3forms.com/submit';
    var accessKeyEl = form.querySelector('input[name="access_key"]');
    var ACCESS_KEY = accessKeyEl ? accessKeyEl.value : '';
    var submitBtn = $('#cfSubmit');
    var statusEl = $('#cfStatus');
    var statusText = statusEl ? $('span', statusEl) : null;
    var statusIcon = statusEl ? $('i', statusEl) : null;
    var fallbackEl = $('#cfFallback');
    var mailtoFallback = $('#cfMailto');
    var waFallback = $('#cfWaFallback');
    var sending = false;

    function buildMailto(data) {
      var lines = [
        'Name: ' + data.name,
        'Email: ' + data.email,
        data.budget ? 'Budget: ' + data.budget : '',
        '',
        data.message,
        '',
        '\u2014 Sent from Muhammad Asim\u2019s portfolio'
      ].filter(Boolean).join('\n');
      return 'mailto:muhammadasimwajid@gmail.com?subject=' + encodeURIComponent(data.subject) + '&body=' + encodeURIComponent(lines);
    }

    function buildWhatsApp(data) {
      var text = 'Hello Muhammad Asim! \ud83d\udc4b\n\n' +
        'Name: ' + data.name + '\n' +
        'Email: ' + data.email + '\n' +
        (data.budget ? 'Budget: ' + data.budget + '\n' : '') +
        '\n' + data.message;
      return 'https://wa.me/923719112070?text=' + encodeURIComponent(text);
    }

    function setStatus(kind, text) {
      if (!statusEl) return;
      statusEl.classList.remove('success', 'error', 'show');
      if (statusText) statusText.textContent = text || '';
      if (fallbackEl) fallbackEl.hidden = kind !== 'error';
      if (!kind) return;
      statusEl.classList.add('show', kind);
      if (statusIcon) {
        statusIcon.className = 'fa-solid ' + (kind === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation');
      }
    }

    function setSending(on) {
      sending = on;
      if (!submitBtn) return;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-sending', on);
      var icon = $('i', submitBtn);
      var label = $('span', submitBtn);
      if (icon) icon.className = on ? 'fa-solid fa-circle-notch fa-spin' : 'fa-regular fa-paper-plane';
      if (label) label.textContent = on ? 'Sending\u2026' : 'Send Message';
    }

    function sendMessage(data) {
      var payload = {
        access_key: ACCESS_KEY,
        from_name: 'Muhammad Asim Portfolio',
        subject: data.subject,
        name: data.name,
        email: data.email,
        replyto: data.email,
        budget: data.budget || 'Not specified',
        message: data.message,
        botcheck: false
      };
      var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
      return fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (!res.ok || !json || json.success !== true) {
            throw new Error((json && json.message) || ('HTTP ' + res.status));
          }
          return json;
        });
      }).finally(function () {
        if (timer) clearTimeout(timer);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;
      if (!validateForm()) return;
      var data = collect();
      if (mailtoFallback) mailtoFallback.href = buildMailto(data);
      if (waFallback) waFallback.href = buildWhatsApp(data);

      if (navigator.onLine === false) {
        setStatus('error', 'You appear to be offline. Check your internet connection and try again, or send the message directly:');
        showToast('You appear to be offline \u2014 use the fallback options.');
        return;
      }

      setSending(true);
      setStatus('', '');
      sendMessage(data).then(function () {
        var firstName = data.name.split(/\s+/)[0];
        setStatus('success', 'Thanks, ' + firstName + '! Your message has been sent. I\u2019ll reply to ' + data.email + ' soon.');
        showToast('Message sent successfully \u2014 thank you!');
        form.reset();
        fields.forEach(function (field) { setError(field, false); });
      }).catch(function () {
        setStatus('error', 'Sorry, your message could not be sent right now. Please try again in a moment, or send it directly:');
        showToast('Could not send \u2014 please try again or use the fallback options.');
      }).then(function () {
        setSending(false);
      });
    });

    if (waBtn) {
      waBtn.addEventListener('click', function () {
        if (!validateForm()) return;
        var data = collect();
        var url = buildWhatsApp(data);
        window.open(url, '_blank', 'noopener');
        showToast('Opening WhatsApp with your message\u2026');
      });
    }
  }
})();
