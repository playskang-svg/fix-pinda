(function () {
  'use strict';
  var qs = new URLSearchParams(location.search);
  var track = function (name, params) {
    try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {}
    try { if (window.clarity) window.clarity('event', name); } catch (e) {}
  };
  var article = document.querySelector('article.guide');
  var slug = article ? article.getAttribute('data-slug') : '';

  // 0-0) 상단 햄버거 메뉴 드로어
  var menuBtn = document.getElementById('menu-btn');
  var menuDrawer = document.getElementById('site-menu');
  if (menuBtn && menuDrawer) {
    var setMenu = function (open) {
      menuDrawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? '전체 메뉴 닫기' : '전체 메뉴 열기');
      document.body.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', function () {
      setMenu(menuDrawer.hidden);
    });
    menuDrawer.querySelectorAll('[data-menu-close], .nav-links a').forEach(function (el) {
      el.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menuDrawer.hidden) {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // 0-1) 이미지 카드 "더보기 / 접기" 토글
  document.querySelectorAll('[data-more-btn]').forEach(function (btn) {
    var key = btn.getAttribute('data-more-btn');
    var items = document.querySelectorAll('[data-more-item="' + key + '"]');
    if (!items.length) { btn.hidden = true; return; }
    var openLabel = btn.getAttribute('data-label') || btn.textContent;
    var closeLabel = btn.getAttribute('data-close') || '접기';
    btn.addEventListener('click', function () {
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      var next = !expanded;
      items.forEach(function (el) { el.hidden = !next; });
      btn.setAttribute('aria-expanded', String(next));
      btn.textContent = next ? closeLabel : openLabel;
    });
  });

  // 0) gajun.kr식 시공별 그룹 탭 전환
  document.querySelectorAll('[data-gt]').forEach(function (t) {
    var id = t.getAttribute('data-gt');
    var panes = document.querySelectorAll('[data-gp="' + id + '"]');
    function show(k) {
      t.querySelectorAll('button').forEach(function (b) {
        var on = b.getAttribute('data-g') === k;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', String(on));
      });
      panes.forEach(function (p) { p.hidden = p.getAttribute('data-g') !== k; });
    }
    t.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (b) show(b.getAttribute('data-g'));
    });
    var first = t.querySelector('button');
    if (first) show(first.getAttribute('data-g'));
  });

  // 0-b) 단계별 따라 하기 완료 체크리스트 (localStorage 저장)
  var stepProg = document.getElementById('step-prog');
  if (stepProg && slug) {
    var key = 'fix_steps_' + slug;
    var doneSet = new Set();
    try {
      var saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) saved.forEach(function (n) { doneSet.add(String(n)); });
    } catch (e) {}
    var cards = document.querySelectorAll('.step-card[data-step]');
    var total = cards.length;
    var renderSteps = function () {
      var cnt = 0;
      cards.forEach(function (card) {
        var n = card.getAttribute('data-step');
        var on = doneSet.has(n);
        if (on) cnt++;
        card.classList.toggle('is-done', on);
        var btn = card.querySelector('.step-chk');
        if (btn) btn.setAttribute('aria-pressed', String(on));
      });
      stepProg.textContent = cnt + ' / ' + total + ' 완료';
      stepProg.classList.toggle('all-done', total > 0 && cnt === total);
    };
    cards.forEach(function (card) {
      var btn = card.querySelector('.step-chk');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var n = card.getAttribute('data-step');
        if (doneSet.has(n)) doneSet.delete(n); else doneSet.add(n);
        try { localStorage.setItem(key, JSON.stringify(Array.from(doneSet))); } catch (e) {}
        renderSteps();
      });
    });
    renderSteps();
  }

  // 1) 유튜브 가볍게 불러오기 + 구간 이동
  var yt = document.querySelector('.yt');
  function loadVideo(start, user) {
    if (!yt) return;
    var id = yt.getAttribute('data-id');
    var ifr = yt.querySelector('iframe');
    if (ifr) {
      try {
        ifr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'seekTo', args: [start || 0, true] }), '*');
        ifr.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
        return;
      } catch (e) {}
    }
    ifr = document.createElement('iframe');
    ifr.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&enablejsapi=1&start=' + (start || 0);
    ifr.title = yt.getAttribute('data-title') || 'YouTube video';
    ifr.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    ifr.allowFullscreen = true;
    var btn = yt.querySelector('.yt-btn');
    if (btn) btn.remove();
    yt.appendChild(ifr);
    if (user) track('video_play', { guide: slug, start: start || 0 });
  }
  if (yt) {
    yt.querySelector('.yt-btn').addEventListener('click', function () { loadVideo(0, true); });
    document.querySelectorAll('.chapters a[data-t]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var t = parseInt(a.getAttribute('data-t'), 10) || 0;
        yt.scrollIntoView({ behavior: 'smooth', block: 'center' });
        loadVideo(t, true);
        track('video_chapter', { guide: slug, start: t });
      });
    });
    var t0 = parseInt(qs.get('t'), 10);
    if (t0 >= 0) { setTimeout(function () { yt.scrollIntoView({ block: 'center' }); loadVideo(t0, false); }, 300); }
  }

  // 2) 이사준비백서에서 온 경우 안내
  var ref = (qs.get('ref') || '').toLowerCase();
  if (/^isa?p?tips$/.test(ref) || ref === 'isatips') {
    var rb = document.getElementById('ref-banner');
    if (rb) { rb.hidden = false; track('isatips_referral', { guide: slug, phase: qs.get('phase') || '' }); }
  }

  // 3) 하단 고정 버튼
  var sticky = document.getElementById('sticky');
  var spec = document.querySelector('.spec');
  if (sticky && spec) {
    var onScroll = function () {
      var show = spec.getBoundingClientRect().bottom < 0;
      var foot = document.querySelector('.site-foot');
      if (foot && foot.getBoundingClientRect().top < window.innerHeight) show = false;
      if (show === sticky.hidden) { sticky.hidden = !show; document.body.classList.toggle('has-sticky', show); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 4) 제휴 링크 클릭 기록
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-aff]');
    if (!a) {
      var o = e.target.closest && e.target.closest('a[href*="isatips.adbles.com"]');
      if (o) track('isatips_click', { guide: slug });
      return;
    }
    track('affiliate_click', { aff_type: a.getAttribute('data-aff'), guide: slug || location.pathname, item: a.getAttribute('data-item') || '', position: a.getAttribute('data-pos') || '' });
  });

  // 5) 검색
  var q = document.getElementById('q');
  var idxEl = document.getElementById('guide-index');
  if (q && idxEl) {
    var idx = [];
    try { idx = JSON.parse(idxEl.textContent); } catch (e) {}
    var box = document.getElementById('q-results');
    var norm = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); };
    var timer;
    q.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        var v = q.value.trim();
        box.innerHTML = '';
        if (!v) return;
        var toks = v.split(/\s+/).map(norm).filter(Boolean);
        var hits = idx.filter(function (g) {
          var hay = norm(g.t + ' ' + g.k + ' ' + g.c);
          return toks.every(function (t) { return hay.indexOf(t) >= 0; });
        }).slice(0, 8);
        if (!hits.length) { box.innerHTML = '<li><a href="/guides">맞는 가이드가 없어요. 전체 가이드 보기</a></li>'; return; }
        hits.forEach(function (g) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '/guide/' + g.s;
          a.textContent = g.t;
          var sm = document.createElement('small');
          sm.textContent = g.c + ' · 난이도 ' + g.d;
          a.appendChild(sm);
          li.appendChild(a);
          box.appendChild(li);
        });
        track('search', { search_term: v });
      }, 120);
    });
  }

  // 6) 제휴 문의 양식
  var form = document.getElementById('partner-form');
  if (form) {
    var F = form.elements;
    F['t'].value = String(Date.now());
    var type = qs.get('type');
    if (type && /^[a-z]+$/.test(type) && F['type'].querySelector('option[value="' + type + '"]')) F['type'].value = type;
    if (qs.get('guide')) F['guide'].value = qs.get('guide').slice(0, 80);
    if (qs.get('sent') === '1') { var ps = document.getElementById('partner-sent'); if (ps) ps.hidden = false; }
    var st = document.getElementById('f-status');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      st.className = 'f-msg';
      if (!F['name'].value.trim()) { st.textContent = '담당자 이름을 적어 주세요.'; st.className = 'f-msg err'; F['name'].focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(F['email'].value.trim())) { st.textContent = '이메일 주소를 확인해 주세요.'; st.className = 'f-msg err'; F['email'].focus(); return; }
      if (F['message'].value.trim().length < 10) { st.textContent = '문의 내용을 10자 이상 적어 주세요.'; st.className = 'f-msg err'; F['message'].focus(); return; }
      if (!F['agree'].checked) { st.textContent = '개인정보 수집·이용에 동의해 주세요.'; st.className = 'f-msg err'; F['agree'].focus(); return; }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; st.textContent = '보내는 중이에요…';
      fetch('/api/partner', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (j) {
          if (j && j.ok) {
            form.reset(); F['t'].value = String(Date.now());
            st.textContent = '문의가 접수됐어요. 확인 후 이메일로 답장드릴게요.'; st.className = 'f-msg ok';
            track('generate_lead', { form: 'partner', type: data.type });
          } else {
            st.textContent = (j && j.error) || '전송하지 못했어요. 잠시 뒤 다시 시도해 주세요.'; st.className = 'f-msg err';
          }
        })
        .catch(function () { st.textContent = '전송하지 못했어요. 인터넷 연결을 확인해 주세요.'; st.className = 'f-msg err'; })
        .finally(function () { btn.disabled = false; });
    });
  }
})();
