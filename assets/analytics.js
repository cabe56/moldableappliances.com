/* Google Analytics 4 instrumentation for Moldable Appliances (Entry Room & Graduation Funnel):
 *   Goals:        newsletter_signup (signup_surface, intent_track) + entry_room_cta_click (cta_surface)
 *   Diagnostics:  entry_appliance_preview (appliance_key, surface_preview),
 *                 ladder_stage_view + story_section_read (DOM-ordered section_step),
 *                 founding25_fasttrack_click (source_section),
 *                 pillar_engage (pillar in {mesh, software, cohort, hardware})
 *   Plus:         sticky review bubble loader across subpages for ?review=<token>
 */
(function () {
  var isLocal = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  if (isLocal) {
    var prevSig = null;
    setInterval(function () {
      fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        var sig = (r.headers.get('Last-Modified') || '') + '|' + (r.headers.get('Content-Length') || '');
        if (prevSig && sig !== prevSig) location.reload();
        prevSig = sig;
      }).catch(function () {});
    }, 1500);
  }

  var scriptEl = document.currentScript || document.querySelector('script[src*="analytics.js"]');
  var scriptBase = (scriptEl && scriptEl.src)
    ? scriptEl.src.replace(/analytics\.js(?:\?.*)?$/, '')
    : (location.pathname.indexOf('/software/') !== -1 ? '../assets/' : 'assets/');

  function safeGet(key) {
    try { return sessionStorage.getItem(key) || ''; } catch (e) { return ''; }
  }
  function safeSet(key, val) {
    try { sessionStorage.setItem(key, val); } catch (e) {}
  }
  function safeDel(key) {
    try { sessionStorage.removeItem(key); } catch (e) {}
  }
  function cleanText(s, maxLen) {
    return String(s || '').replace(/\s+/g, ' ').trim().slice(0, maxLen || 80);
  }

  var q = new URLSearchParams(location.search);
  var urlTok = q.get('review');
  if (urlTok === 'off' || urlTok === '0') {
    safeDel('ma_review_tok');
    urlTok = '';
  } else if (urlTok) {
    safeSet('ma_review_tok', urlTok);
  }
  var tok = urlTok || safeGet('ma_review_tok');

  var urlApi = q.get('api');
  if (urlApi) safeSet('ma_review_api', urlApi);
  var storedApi = urlApi || safeGet('ma_review_api');

  function ga(eventName, params) {
    if (!window.gtag || isLocal) return;
    window.gtag('event', eventName, params || {});
  }

  // Expose goal helper for Entry Room invite / newsletter email signup forms
  window.__maSignup = function (surface, intentTrack) {
    ga('newsletter_signup', {
      signup_surface: surface || 'home_footer',
      intent_track: intentTrack || 'entry_room'
    });
  };

  var path = location.pathname || '/';

  // Map homepage section IDs to ordered graduation ladder steps & thesis pillars
  var homeStepNames = {
    'web-01-hero': '01_hero_entry_room',
    'web-02-entry-room': '02_inside_entry_room',
    'web-03-create-mesh': '03_create_connect_mesh',
    'web-04-ladder': '04_graduation_ladder',
    'web-05-founding25': '05_founding_25_fasttrack',
    'web-06-footer': '06_footer_invite'
  };

  var sectionPillars = {
    'web-02-entry-room': 'mesh',
    'web-03-create-mesh': 'mesh',
    'web-04-ladder': 'software',
    'web-05-founding25': 'cohort'
  };

  function pillarForHref(href) {
    if (!href) return '';
    if (href.indexOf('mesh.moldableappliances.com') !== -1 || href.indexOf('the-mesh') !== -1 || href.indexOf('#web-02-entry-room') !== -1 || href.indexOf('#web-03-create-mesh') !== -1) return 'mesh';
    if (href.indexOf('hardware-bridge') !== -1) return 'hardware';
    if (href.indexOf('/software/') !== -1 || href.indexOf('#web-04-ladder') !== -1) return 'software';
    if (href.indexOf('cohort') !== -1 || href.indexOf('#web-05-founding25') !== -1) return 'cohort';
    return '';
  }

  // 1. Subpage view -> automatic Pillar Resonance signal
  if (path.indexOf('/cohort') !== -1) {
    ga('pillar_engage', { pillar: 'cohort', engagement_type: 'subpage_view', item_label: 'cohort.html' });
  } else if (path.indexOf('/software/') !== -1) {
    var slug = path.split('/').pop().replace(/\.html$/, '');
    var subPillar = slug === 'the-mesh' ? 'mesh' : (slug === 'hardware-bridge' ? 'hardware' : 'software');
    ga('pillar_engage', { pillar: subPillar, engagement_type: 'subpage_view', item_label: slug });
  }

  // 2. Top-to-bottom Story Drop-Off & Section-level Pillar Resonance
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id], section[id]'));
  var stepLabelById = {};
  sections.forEach(function (sec, idx) {
    var id = sec.id;
    var prefix = (idx + 1 < 10 ? '0' : '') + (idx + 1);
    stepLabelById[id] = homeStepNames[id] || (prefix + '_' + id);
  });

  var visibleSince = {};
  var accumMs = {};
  var storySent = {};
  var pillarReadSent = {};

  function flushTimers(now) {
    if (document.visibilityState === 'hidden') return;
    Object.keys(visibleSince).forEach(function (id) {
      var start = visibleSince[id];
      if (!start) return;
      accumMs[id] = (accumMs[id] || 0) + Math.max(0, now - start);
      visibleSince[id] = now;

      // Story / ladder drop-off milestone: actively viewed >= 1.8s
      if (accumMs[id] >= 1800 && !storySent[id]) {
        storySent[id] = 1;
        var stepName = stepLabelById[id] || id;
        ga('ladder_stage_view', { section_step: stepName });
        ga('story_section_read', { section_step: stepName });
      }
      // Pillar passive resonance: actively read a pillar section >= 3.5s
      var p = sectionPillars[id];
      if (p && accumMs[id] >= 3500 && !pillarReadSent[id]) {
        pillarReadSent[id] = 1;
        ga('pillar_engage', { pillar: p, engagement_type: 'section_read', item_label: id });
      }
    });
  }

  if (window.IntersectionObserver && sections.length) {
    var obs = new IntersectionObserver(function (entries) {
      var now = Date.now();
      entries.forEach(function (entry) {
        var id = entry.target && entry.target.id;
        if (!id) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          if (!visibleSince[id]) visibleSince[id] = document.visibilityState === 'hidden' ? 0 : now;
        } else if (visibleSince[id]) {
          flushTimers(now);
          delete visibleSince[id];
        }
      });
    }, { threshold: [0, 0.25] });
    sections.forEach(function (s) { obs.observe(s); });
    setInterval(function () { flushTimers(Date.now()); }, 1500);
  }

  // 3. Active Pillar Interactions & Clicks
  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest || target.closest('#ma-review-root')) return;

    // Hardware block snapping -> hardware pillar
    var hw = target.closest('.hw-card');
    if (hw) {
      setTimeout(function () {
        var code = hw.dataset.hw || 'HW';
        var action = hw.classList.contains('is-snapped') ? 'snap' : 'unsnap';
        ga('pillar_engage', { pillar: 'hardware', engagement_type: 'widget_interact', item_label: action + ' ' + code });
      }, 0);
      return;
    }

    // Entry Room primary CTA clicks
    var entryCta = target.closest('[data-entry-cta]');
    if (entryCta) {
      var ctaSurface = entryCta.dataset.entryCta || 'hero';
      ga('entry_room_cta_click', { cta_surface: ctaSurface });
      ga('pillar_engage', { pillar: 'mesh', engagement_type: 'click', item_label: 'entry_room:' + ctaSurface });
      return;
    }

    // Founding 25 Fast-Track clicks
    var fastTrack = target.closest('[data-fasttrack-source]');
    if (fastTrack) {
      var srcSection = fastTrack.dataset.fasttrackSource || 'unknown';
      ga('founding25_fasttrack_click', { source_section: srcSection });
      ga('pillar_engage', { pillar: 'cohort', engagement_type: 'click', item_label: 'fasttrack:' + srcSection });
      return;
    }

    // Entry Room Appliance preview card click
    var mkt = target.closest('.market-card');
    if (mkt) {
      var activeSurfBtn = document.querySelector('[data-surface-preview].is-active');
      var surfKey = (activeSurfBtn && activeSurfBtn.dataset.surfacePreview) || 'mcp';
      var appKey = mkt.dataset.app || 'home';
      ga('entry_appliance_preview', { appliance_key: appKey, surface_preview: surfKey });
      ga('pillar_engage', { pillar: 'mesh', engagement_type: 'widget_interact', item_label: 'entry_room:' + appKey + ':' + surfKey });
      return;
    }

    // Entry Room preview surface toggle (mcp / chat / whatsapp)
    var surfToggle = target.closest('[data-surface-preview]');
    if (surfToggle) {
      var activeCard = document.querySelector('.market-card.is-active');
      var curApp = (activeCard && activeCard.dataset.app) || 'home';
      var nextSurf = surfToggle.dataset.surfacePreview || 'mcp';
      ga('entry_appliance_preview', { appliance_key: curApp, surface_preview: nextSurf });
      ga('pillar_engage', { pillar: 'mesh', engagement_type: 'widget_interact', item_label: 'surface:' + nextSurf + ':' + curApp });
      return;
    }

    // Hero front-door surface tabs
    var heroSurf = target.closest('[data-hero-surface]');
    if (heroSurf) {
      ga('entry_appliance_preview', { appliance_key: 'hero_front_door', surface_preview: heroSurf.dataset.heroSurface || 'mcp' });
      return;
    }

    // Fluid Eval simulator -> software pillar
    var feWrap = target.closest('#fe-sim-keys');
    if (feWrap && target.closest('button')) {
      ga('pillar_engage', { pillar: 'software', engagement_type: 'widget_interact', item_label: 'fluid-eval:' + cleanText(target.closest('button').innerText, 30) });
      return;
    }

    // The Mesh catalog filter -> mesh pillar
    var netBtn = target.closest('[data-net-filter]');
    if (netBtn) {
      ga('pillar_engage', { pillar: 'mesh', engagement_type: 'widget_interact', item_label: 'filter:' + (netBtn.dataset.netFilter || 'all') });
      return;
    }

    // Pillar links & cards (Software Suite cards, dropdown items, Cohort CTAs, nav links)
    var linkEl = target.closest('a[href], button.btn');
    if (linkEl) {
      var href = linkEl.getAttribute('href') || '';
      var pil = pillarForHref(href);
      if (pil) {
        var heading = linkEl.querySelector('.suite-title, .nav-dd-title');
        var lbl = cleanText(heading ? heading.innerText : (linkEl.innerText || href), 60);
        ga('pillar_engage', { pillar: pil, engagement_type: 'click', item_label: lbl });
      }
    }
  }, true);

  // 4. Form start (measures how many reached the email box and clicked in vs completed signup)
  [
    { id: 'waitlist-email', surface: 'home_footer' },
    { id: 'cohort-email', surface: 'cohort_page' }
  ].forEach(function (cfg) {
    var inp = document.getElementById(cfg.id);
    if (!inp) return;
    var started = false;
    inp.addEventListener('focus', function () {
      if (started) return;
      started = true;
      ga('form_start', { signup_surface: cfg.surface });
    });
  });

  // Sticky review comment bubble for authorized ?review=<token> sessions
  if (tok && !window.__MA_REVIEW) {
    var defaultApi = isLocal ? 'http://127.0.0.1:8796' : 'https://dev.moldableappliances.com';
    window.__MA_REVIEW = { token: tok, api: storedApi || defaultApi };
    var rs = document.createElement('script');
    rs.src = scriptBase + 'review-bubble.js';
    rs.defer = true;
    document.head.appendChild(rs);
  }
})();
