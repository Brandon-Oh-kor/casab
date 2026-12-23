/* Studio. 까사비 (CASA B) — estimate calculator & 3-step quote form */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var applyQuote = null; /* assigned by the quote form module below */

  /* ── pricing model (만원 단위) ─────────────────────────────────────────── */
  var GRADES = {
    basic: { label: '베이직', rate: 140, m: 0.76 },
    standard: { label: '스탠다드', rate: 185, m: 1.0 },
    premium: { label: '프리미엄', rate: 240, m: 1.3 }
  };
  var HOUSE_LABEL = { apt: '아파트', villa: '빌라 · 단독' };
  var DEMO = { full: { p: 22, label: '전체 철거' }, partial: { p: 9, label: '부분 철거' } };
  var DOOR = { basic: { p: 32, label: '기본 문선' }, premium: { p: 52, label: '9mm · 무몰딩 · 히든도어' } };
  var ELEC = { basic: { p: 24, label: '기본 다운라이트' }, premium: { p: 36, label: '간접 · 라인조명 · IoT' } };
  var FLOOR = { basic: { p: 34, label: '강마루 + 실크도배' }, premium: { p: 48, label: '광폭마루 · 타일 + 도장' } };
  var KITCHEN = { basic: { p: 26, label: '기본 일자 · ㄱ자' }, island: { p: 50, label: '대면형 아일랜드' } };
  var BATH = 680;       /* 만 원 / 개 */
  var FINISH = 24;      /* 만 원 / 평 */
  var WINDOW = 45;      /* 만 원 / 평 */
  var BALCONY = 600;    /* 만 원 / 개소 */
  var AC_UNITS = [0, 270, 389, 505, 650, 770, 910]; /* 만 원 / 대수별 누적 (프리미엄 실외기·배관 상한 기준) */
  var MIDDOOR = 240;    /* 만 원 */
  var VILLA_RATE = 0.08;

  var PRESETS = {
    /* 이촌 25평 모던 올수리 */
    ichon: { house: 'apt', area: 25, grade: 'standard', demo: 'full', door: 'basic', elec: 'basic', floor: 'basic', kitchen: 'basic', bath: 1, window: false, balcony: 0, ac: 0, middleDoor: false },
    /* 잠실 32평 스탠다드 전체 */
    jamsil: { house: 'apt', area: 32, grade: 'standard', demo: 'full', door: 'basic', elec: 'basic', floor: 'basic', kitchen: 'basic', bath: 2, window: false, balcony: 2, ac: 4, middleDoor: false },
    /* 본동 42평 프리미엄·구조변경 */
    bondong: { house: 'apt', area: 42, grade: 'premium', demo: 'full', door: 'premium', elec: 'premium', floor: 'premium', kitchen: 'island', bath: 2, window: false, balcony: 0, ac: 5, middleDoor: true }
  };

  /* ── helpers ──────────────────────────────────────────────────────────── */
  function comma(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function formatShort(n) {
    /* 만원 단위 숫자 → "5,864만" / "1억 5,518만" */
    n = Math.round(n);
    if (n >= 10000) {
      var eok = Math.floor(n / 10000), man = n % 10000;
      return eok + '억' + (man ? ' ' + comma(man) + '만' : '');
    }
    return comma(n) + '만';
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text, done, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {
        if (legacyCopy(text)) done(); else fail();
      });
    } else if (legacyCopy(text)) {
      done();
    } else {
      fail();
    }
  }

  /* ── quote calculation ────────────────────────────────────────────────── */
  function computeQuote(s) {
    var g = GRADES[s.grade], m = g.m, area = s.area;
    var lines = [];
    var extras = {};

    lines.push({ name: '철거 · 폐기물', detail: DEMO[s.demo].label, amount: Math.round(DEMO[s.demo].p * area) });
    lines.push({ name: '목공 · 도어', detail: DOOR[s.door].label, amount: Math.round(DOOR[s.door].p * m * area) });
    lines.push({ name: '전기 · 조명', detail: ELEC[s.elec].label, amount: Math.round(ELEC[s.elec].p * m * area) });
    lines.push({ name: '바닥 · 벽', detail: FLOOR[s.floor].label, amount: Math.round(FLOOR[s.floor].p * m * area) });
    lines.push({ name: '주방 가구', detail: KITCHEN[s.kitchen].label, amount: Math.round(KITCHEN[s.kitchen].p * m * area) });

    var bathUnit = Math.round(BATH * m);
    if (s.bath > 0) lines.push({ name: '욕실', detail: s.bath + '개', amount: bathUnit * s.bath });

    lines.push({ name: '기본 마감 · 설비', detail: '도장 · 수전 · 잡자재 · 보양', amount: Math.round(FINISH * m * area) });

    if (s.window) {
      extras.window = Math.round(WINDOW * m * area);
      lines.push({ name: '창호(샷시) 전체 교체', detail: '', amount: extras.window });
    }
    if (s.balcony > 0) {
      extras.balcony = BALCONY * s.balcony;
      lines.push({ name: '발코니 확장', detail: s.balcony + '개소', amount: extras.balcony });
    }
    if (s.ac > 0) {
      var acIdx = Math.max(0, Math.min(AC_UNITS.length - 1, s.ac));
      extras.ac = AC_UNITS[acIdx];
      lines.push({ name: '시스템 에어컨', detail: s.ac + '대 · 프리미엄 실외기·배관 기준', amount: extras.ac });
    }
    if (s.middleDoor) {
      extras.middleDoor = MIDDOOR;
      lines.push({ name: '중문 설치', detail: '', amount: extras.middleDoor });
    }

    var subtotal = 0;
    lines.forEach(function (l) { subtotal += l.amount; });
    var surcharge = s.house === 'villa' ? Math.round(subtotal * VILLA_RATE) : 0;
    var total = subtotal + surcharge;
    var low = Math.floor(total * 0.9 / 50) * 50;
    var high = Math.ceil(total * 1.1 / 50) * 50;

    return {
      lines: lines, extras: extras, subtotal: subtotal, surcharge: surcharge,
      total: total, low: low, high: high, grade: g, bathUnit: bathUnit
    };
  }

  function buildSummaryText(s, q) {
    var g = q.grade;
    var out = [];
    out.push('[까사비 CASA B] 예상 공사비 가견적');
    out.push('· 주거 형태 : ' + HOUSE_LABEL[s.house]);
    out.push('· 분양평수 : ' + s.area + '평');
    out.push('· 마감 등급 : ' + g.label + ' (평당 ' + g.rate + '만 원 기준)');
    out.push('');
    out.push('[공정별 내역 · VAT 별도]');
    q.lines.forEach(function (l) {
      out.push('· ' + l.name + (l.detail ? ' (' + l.detail + ')' : '') + ' : ' + formatShort(l.amount) + ' 원');
    });
    if (q.surcharge > 0) out.push('· 빌라 · 단독 가산 (8%) : ' + formatShort(q.surcharge) + ' 원');
    out.push('');
    out.push('합계 (기준) : ' + formatShort(q.total) + ' 원 (VAT 별도)');
    out.push('예상 범위 (±10%) : ' + formatShort(q.low) + ' ~ ' + formatShort(q.high) + ' 원');
    out.push('');
    out.push('※ 실측 전 가견적이며 자재·현장 상태에 따라 달라집니다.');
    return out.join('\n');
  }

  /* ── calculator ───────────────────────────────────────────────────────── */
  var calcEl = document.getElementById('calculator');
  if (calcEl) {
    var calcState = { house: 'apt', area: 32, grade: 'standard', demo: 'full', door: 'basic', elec: 'basic', floor: 'basic', kitchen: 'basic', bath: 1, window: false, balcony: 0, ac: 0, middleDoor: false };
    var activePreset = null;
    var currentQuote = null;
    var currentSummaryText = '';

    var areaInput = document.getElementById('calcArea');
    var areaRange = document.getElementById('calcAreaRange');
    var rangeEl = document.getElementById('calcRange');
    var totalEl = document.getElementById('calcTotal');
    var listEl = document.getElementById('calcBreakdown');
    var copyBtn = document.getElementById('calcCopy');
    var copyStatus = document.getElementById('calcCopyStatus');
    var applyBtn = document.getElementById('calcApply');
    var optWindow = document.getElementById('optWindow');
    var optMiddleDoor = document.getElementById('optMiddleDoor');
    var bathHint = document.getElementById('bathHint');
    var presetBtns = Array.prototype.slice.call(calcEl.querySelectorAll('.preset'));
    var RADIO_MAP = {
      c_house: 'house', c_grade: 'grade', c_demo: 'demo', c_door: 'door',
      c_elec: 'elec', c_floor: 'floor', c_kitchen: 'kitchen', c_bath: 'bath'
    };

    function markPreset(key) {
      activePreset = key || null;
      presetBtns.forEach(function (b) {
        var on = b.getAttribute('data-preset') === activePreset;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function syncControls() {
      Object.keys(RADIO_MAP).forEach(function (name) {
        var key = RADIO_MAP[name];
        var input = calcEl.querySelector('input[name="' + name + '"][value="' + String(calcState[key]) + '"]');
        if (input) input.checked = true;
      });
      if (areaInput) areaInput.value = calcState.area;
      if (areaRange) areaRange.value = calcState.area;
      if (optWindow) optWindow.checked = calcState.window;
      if (optMiddleDoor) optMiddleDoor.checked = calcState.middleDoor;
      var bv = document.getElementById('optBalconyVal');
      if (bv) bv.textContent = calcState.balcony;
      var av = document.getElementById('optAcVal');
      if (av) av.textContent = calcState.ac;
    }

    function makeBreakdownRow(name, detail, amount) {
      var li = document.createElement('li');
      var n = document.createElement('span');
      n.className = 'bd-name';
      n.textContent = name;
      if (detail) {
        var sm = document.createElement('small');
        sm.textContent = detail;
        n.appendChild(sm);
      }
      var v = document.createElement('span');
      v.className = 'bd-val';
      v.textContent = formatShort(amount);
      li.appendChild(n);
      li.appendChild(v);
      return li;
    }

    function render() {
      var q = computeQuote(calcState);
      var g = q.grade;
      currentQuote = q;
      currentSummaryText = buildSummaryText(calcState, q);

      if (rangeEl) rangeEl.textContent = formatShort(q.low) + ' ~ ' + formatShort(q.high) + ' 원';
      if (totalEl) totalEl.textContent = formatShort(q.total) + ' 원';

      if (listEl) {
        while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
        q.lines.forEach(function (l) { listEl.appendChild(makeBreakdownRow(l.name, l.detail, l.amount)); });
        if (q.surcharge > 0) listEl.appendChild(makeBreakdownRow('빌라 · 단독 가산', '8%', q.surcharge));
      }

      var acIdxNow = Math.max(0, Math.min(AC_UNITS.length - 1, calcState.ac));
      var acTotalNow = AC_UNITS[acIdxNow];
      var optPrices = {
        window: q.extras.window ? '+' + formatShort(q.extras.window) : '평당 ' + formatShort(Math.round(WINDOW * g.m)) + ' 원',
        balcony: q.extras.balcony ? '+' + formatShort(q.extras.balcony) : '개소당 ' + formatShort(BALCONY) + ' 원',
        ac: acIdxNow + '대 ' + (acTotalNow ? formatShort(acTotalNow) + ' 원' : '0원'),
        middleDoor: q.extras.middleDoor ? '+' + formatShort(q.extras.middleDoor) : formatShort(MIDDOOR) + ' 원'
      };
      calcEl.querySelectorAll('[data-opt]').forEach(function (el) {
        var k = el.getAttribute('data-opt');
        if (optPrices[k] != null) el.textContent = optPrices[k];
      });
      if (bathHint) bathHint.textContent = '개당 ' + formatShort(q.bathUnit) + ' 원 · 최대 2개';
    }

    calcEl.querySelectorAll('input[type="radio"][name^="c_"]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        if (!inp.checked) return;
        var key = RADIO_MAP[inp.name];
        if (!key) return;
        calcState[key] = key === 'bath' ? (parseInt(inp.value, 10) || 0) : inp.value;
        markPreset(null);
        render();
      });
    });

    if (optWindow) optWindow.addEventListener('change', function () {
      calcState.window = optWindow.checked;
      markPreset(null);
      render();
    });
    if (optMiddleDoor) optMiddleDoor.addEventListener('change', function () {
      calcState.middleDoor = optMiddleDoor.checked;
      markPreset(null);
      render();
    });

    calcEl.querySelectorAll('[data-count]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-count');
        var dir = parseInt(btn.getAttribute('data-dir'), 10) || 0;
        var max = key === 'ac' ? 6 : 4;
        var next = Math.min(max, Math.max(0, calcState[key] + dir));
        if (next === calcState[key]) return;
        calcState[key] = next;
        var out = document.getElementById(key === 'ac' ? 'optAcVal' : 'optBalconyVal');
        if (out) out.textContent = next;
        markPreset(null);
        render();
      });
    });

    function setArea(v) {
      var n = parseInt(v, 10);
      if (isNaN(n)) n = 32;
      n = Math.min(70, Math.max(15, n));
      calcState.area = n;
      if (areaInput) areaInput.value = n;
      if (areaRange) areaRange.value = n;
      markPreset(null);
      render();
    }
    if (areaInput) {
      areaInput.addEventListener('input', function () {
        var n = parseInt(areaInput.value, 10);
        if (!isNaN(n) && n >= 15 && n <= 70) {
          calcState.area = n;
          if (areaRange) areaRange.value = n;
          markPreset(null);
          render();
        }
      });
      areaInput.addEventListener('change', function () { setArea(areaInput.value); });
    }
    if (areaRange) {
      areaRange.addEventListener('input', function () { setArea(areaRange.value); });
    }
    calcEl.querySelectorAll('[data-area-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setArea(calcState.area + (parseInt(btn.getAttribute('data-area-step'), 10) || 0));
      });
    });

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = PRESETS[btn.getAttribute('data-preset')];
        if (!p) return;
        Object.keys(p).forEach(function (k) { calcState[k] = p[k]; });
        syncControls();
        markPreset(btn.getAttribute('data-preset'));
        render();
      });
    });

    if (copyBtn) {
      var copyTimer = null;
      copyBtn.addEventListener('click', function () {
        if (!currentSummaryText) return;
        var label = copyBtn.getAttribute('data-label') || '내역 복사';
        copyText(currentSummaryText, function () {
          copyBtn.textContent = '복사 완료';
          copyBtn.classList.add('is-done');
          if (copyStatus) copyStatus.textContent = '내역이 클립보드에 복사되었습니다.';
          if (copyTimer) window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyBtn.textContent = label;
            copyBtn.classList.remove('is-done');
            if (copyStatus) copyStatus.textContent = '';
          }, 2400);
        }, function () {
          if (copyStatus) copyStatus.textContent = '복사에 실패했습니다. 내역을 직접 선택해 복사해 주세요.';
        });
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        if (typeof applyQuote === 'function' && currentQuote) {
          applyQuote({
            text: currentSummaryText,
            area: calcState.area,
            house: calcState.house,
            total: currentQuote.total
          });
          if (typeof gtag === 'function') {
            gtag('event', 'calculator_apply', {
              area_pyeong: calcState.area,
              building_type: calcState.house,
              estimate_total: currentQuote.total
            });
          }
        }
      });
    }

    syncControls();
    render();
  }

  /* ── 3-step quote form ────────────────────────────────────────────────── */
  var WEB3FORMS_ACCESS_KEY = '14045741-c445-4dbd-a08b-7fe3697327fb'; /* Web3Forms public access key (client-side safe) */
  var quoteForm = document.getElementById('quoteForm');
  if (quoteForm) {
    var panels = Array.prototype.slice.call(document.querySelectorAll('.quote .qstep'));
    var stepItems = Array.prototype.slice.call(document.querySelectorAll('.quote-steps li'));
    var stepBtns = stepItems.map(function (li) { return li.querySelector('button'); });
    var quoteBox = document.getElementById('quote');
    var quoteLive = document.getElementById('quoteLive');

    var current = 1;
    var maxReached = 1;
    var attachedText = '';
    var lastMail = null;
    var sending = false;

    var attachBox = document.getElementById('quoteAttach');
    var attachBody = document.getElementById('quoteAttachBody');
    var attachEmpty = document.getElementById('quoteAttachEmpty');
    var removeBtn = document.getElementById('quoteRemove');
    var submitBtn = document.getElementById('quoteSubmit');
    var statusEl = document.getElementById('quoteStatus');
    var fallbackEl = document.getElementById('quoteFallback');
    var fallbackMsg = document.getElementById('quoteFallbackMsg');
    var mailtoLink = document.getElementById('quoteMailto');
    var doneEl = document.getElementById('quoteDone');
    var resetBtn = document.getElementById('quoteReset');

    function showStep(n, opts) {
      n = Math.min(3, Math.max(1, n));
      current = n;
      if (n > maxReached) maxReached = n;
      panels.forEach(function (p) {
        var on = parseInt(p.getAttribute('data-step'), 10) === n;
        p.hidden = !on;
        p.classList.toggle('is-active', on);
      });
      stepItems.forEach(function (li, i) {
        var idx = i + 1;
        var btn = stepBtns[i];
        li.classList.toggle('is-active', idx === n);
        li.classList.toggle('is-done', idx <= maxReached && idx !== n);
        if (idx === n) btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
        btn.disabled = idx > maxReached;
      });
      if (quoteBox && (!opts || !opts.noScroll)) {
        var r = quoteBox.getBoundingClientRect();
        if (r.top < 110 || r.top > window.innerHeight * 0.55) {
          quoteBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    }

    function fieldWrap(input) {
      return input && input.closest ? input.closest('.field') : null;
    }
    function setFieldError(input, bad) {
      if (!input) return;
      var wrap = fieldWrap(input);
      var errId = input.getAttribute('aria-describedby');
      var err = errId ? document.getElementById(errId) : null;
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (wrap) wrap.classList.toggle('is-invalid', bad);
      if (err && err.classList && err.classList.contains('field-err')) err.hidden = !bad;
    }
    function validateStep(n) {
      var firstBad = null;
      if (n === 1) {
        var region = quoteForm.querySelector('[name="q_region"]');
        var badRegion = !region || !region.value.trim();
        setFieldError(region, badRegion);
        if (badRegion) firstBad = region;
      }
      if (n === 3) {
        var name = quoteForm.querySelector('[name="q_name"]');
        var contact = quoteForm.querySelector('[name="q_contact"]');
        var badName = !name || !name.value.trim();
        var badContact = !contact || !contact.value.trim();
        setFieldError(name, badName);
        setFieldError(contact, badContact);
        if (badName) firstBad = name;
        else if (badContact) firstBad = contact;
      }
      return firstBad;
    }

    ['q_region', 'q_name', 'q_contact'].forEach(function (nm) {
      var el = quoteForm.querySelector('[name="' + nm + '"]');
      if (!el) return;
      el.addEventListener('input', function () {
        if (el.value.trim()) setFieldError(el, false);
      });
    });

    stepBtns.forEach(function (btn, i) {
      btn.addEventListener('click', function () {
        var idx = i + 1;
        if (btn.disabled || idx > maxReached) return;
        if (idx > current) {
          for (var s = current; s < idx; s++) {
            var bad = validateStep(s);
            if (bad) { showStep(s); if (bad.focus) bad.focus(); return; }
          }
        }
        showStep(idx);
      });
    });
    quoteForm.querySelectorAll('[data-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var bad = validateStep(current);
        if (bad) { if (bad.focus) bad.focus(); return; }
        showStep(parseInt(btn.getAttribute('data-next'), 10) || (current + 1));
      });
    });
    quoteForm.querySelectorAll('[data-prev]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showStep(parseInt(btn.getAttribute('data-prev'), 10) || (current - 1));
      });
    });

    function setAttached(text) {
      attachedText = text || '';
      if (attachedText) {
        if (attachBody) attachBody.textContent = attachedText;
        if (attachBox) attachBox.hidden = false;
        if (attachEmpty) attachEmpty.hidden = true;
      } else {
        if (attachBox) attachBox.hidden = true;
        if (attachEmpty) attachEmpty.hidden = false;
        if (attachBody) attachBody.textContent = '';
      }
    }
    if (removeBtn) {
      removeBtn.addEventListener('click', function () {
        setAttached('');
        if (quoteLive) quoteLive.textContent = '첨부된 계산기 내역을 뺐습니다.';
      });
    }

    applyQuote = function (snap) {
      if (!snap || !snap.text) return;
      setAttached(snap.text);
      var areaField = quoteForm.querySelector('[name="q_area"]');
      if (areaField && !areaField.value.trim()) areaField.value = snap.area;
      var bval = snap.house === 'villa' ? '주택·빌라' : '아파트';
      var bRadio = quoteForm.querySelector('input[name="q_building"][value="' + bval + '"]');
      if (bRadio) bRadio.checked = true;
      showStep(1, { noScroll: true });
      var contact = document.getElementById('contact');
      if (contact) contact.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (quoteLive) quoteLive.textContent = '계산기 견적 내역이 견적 신청서에 첨부되었습니다.';
    };

    function collect() {
      function val(name) {
        var el = quoteForm.querySelector('[name="' + name + '"]');
        return el ? el.value.trim() : '';
      }
      function checked(name) {
        var el = quoteForm.querySelector('input[name="' + name + '"]:checked');
        return el ? el.value : '';
      }
      var area = val('q_area').replace(/[^0-9]/g, '');
      return {
        name: val('q_name'),
        contact: val('q_contact'),
        type: checked('q_type'),
        building: checked('q_building'),
        region: val('q_region'),
        area: area,
        schedule: val('q_schedule') || '미정',
        state: checked('q_state'),
        message: val('q_message'),
        quote: attachedText
      };
    }
    function buildContent(d) {
      var subject = '[CASA B] 견적 신청 - ' + d.name + ' · ' + d.region + (d.area ? ' ' + d.area + '평' : '');
      var body = [
        '— 까사비(CASA B) 견적 신청 —',
        '',
        '[공간 정보]',
        '· 공사 종류 : ' + d.type,
        '· 건물 유형 : ' + d.building,
        '· 현장 지역/단지명 : ' + d.region,
        '· 평형 : ' + (d.area ? d.area + '평' : '미기재'),
        '',
        '[일정 및 현장]',
        '· 희망 착공·입주 시기 : ' + d.schedule,
        '· 현재 상태 : ' + d.state,
        '',
        '[연락처]',
        '· 성함 : ' + d.name,
        '· 연락처 : ' + d.contact,
        '· 요청사항 / 참고 링크 :',
        (d.message || '-'),
        '',
        d.quote ? '[계산기 견적 내역]\n' + d.quote : '[계산기 견적 내역] 첨부 없음',
        '',
        '— 까사비(CASA B) 웹사이트 견적 신청 폼에서 보냄'
      ].join('\n');
      var payload = {
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: subject,
        from_name: d.name,
        '공사_종류': d.type,
        '건물_유형': d.building,
        '현장_지역': d.region,
        '평형': d.area ? d.area + '평' : '미기재',
        '희망_시기': d.schedule,
        '현재_상태': d.state,
        '성함': d.name,
        '연락처': d.contact,
        '요청사항': d.message || '-',
        '계산기_첨부내역': d.quote || '첨부 없음',
        message: body
      };
      /* 연락처가 이메일이면 Web3Forms 알림 메일의 회신 주소(replyto)로 지정 */
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.contact)) payload.replyto = d.contact;
      return { subject: subject, body: body, payload: payload };
    }
    function mailtoHref(subject, body) {
      return 'mailto:obj8068@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    }

    function setSending(on) {
      sending = on;
      if (submitBtn) {
        submitBtn.disabled = on;
        submitBtn.textContent = on ? '접수 중…' : '견적 신청 접수하기';
      }
    }
    function showFallback(content, msg) {
      if (!fallbackEl) return;
      fallbackEl.hidden = false;
      if (fallbackMsg) fallbackMsg.textContent = msg;
      if (mailtoLink) mailtoLink.href = mailtoHref(content.subject, content.body);
      lastMail = { subject: content.subject, body: content.body };
      if (statusEl) statusEl.textContent = '';
    }
    function showSuccess() {
      quoteForm.hidden = true;
      if (fallbackEl) fallbackEl.hidden = true;
      if (doneEl) doneEl.hidden = false;
      stepItems.forEach(function (li, i) {
        li.classList.remove('is-active');
        li.classList.add('is-done');
        if (stepBtns[i]) { stepBtns[i].disabled = true; stepBtns[i].removeAttribute('aria-current'); }
      });
      if (statusEl) statusEl.textContent = '';
      if (quoteLive) quoteLive.textContent = '견적 신청이 접수되었습니다.';
      if (doneEl) doneEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      if (typeof gtag === 'function') {
        gtag('event', 'generate_lead', {
          form_name: 'quote_form',
          calculator_attached: attachedText ? 'yes' : 'no'
        });
      }
    }

    function guardReady() {
      var bad1 = validateStep(1);
      if (bad1) { showStep(1); if (bad1.focus) bad1.focus(); return false; }
      var bad3 = validateStep(3);
      if (bad3) { if (bad3.focus) bad3.focus(); return false; }
      return true;
    }

    function submitQuote() {
      if (sending) return;
      if (!guardReady()) return;
      var d = collect();
      var content = buildContent(d);
      if (fallbackEl) fallbackEl.hidden = true;
      if (statusEl) statusEl.textContent = '견적 신청을 보내는 중입니다…';
      setSending(true);

      var failMsg = '자동 접수가 지금 완료되지 않았습니다. 아래 버튼으로 메일 앱에서 바로 보내주시면 동일하게 접수됩니다.';
      var fail = function () {
        setSending(false);
        showFallback(content, failMsg);
      };
      if (!window.fetch) { fail(); return; }

      var controller = null;
      var timer = window.setTimeout(function () {
        if (controller) { try { controller.abort(); } catch (e) {} }
      }, 12000);
      try {
        if (typeof AbortController !== 'undefined') controller = new AbortController();
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(content.payload),
          signal: controller ? controller.signal : undefined
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (json) {
            return { ok: res.ok, json: json };
          });
        }).then(function (r) {
          window.clearTimeout(timer);
          setSending(false);
          var ok = r.ok && r.json && r.json.success === true;
          if (ok) showSuccess();
          else showFallback(content, failMsg);
        }).catch(function () {
          window.clearTimeout(timer);
          fail();
        });
      } catch (err) {
        window.clearTimeout(timer);
        fail();
      }
    }

    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (current !== 3) {
        var bad = validateStep(current);
        if (bad) { if (bad.focus) bad.focus(); return; }
        showStep(current + 1);
        return;
      }
      submitQuote();
    });

    var mailtoAlways = document.getElementById('quoteMailtoAlways');
    if (mailtoAlways) {
      mailtoAlways.addEventListener('click', function () {
        if (!guardReady()) return;
        var content = buildContent(collect());
        window.location.href = mailtoHref(content.subject, content.body);
      });
    }

    var copyBody = document.getElementById('quoteCopyBody');
    if (copyBody) {
      copyBody.addEventListener('click', function () {
        if (!lastMail) return;
        var text = '제목: ' + lastMail.subject + '\n\n' + lastMail.body;
        copyText(text, function () {
          copyBody.textContent = '복사됨';
          window.setTimeout(function () { copyBody.textContent = '내용 복사'; }, 1800);
        }, function () {});
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        quoteForm.reset();
        setAttached('');
        ['q_region', 'q_name', 'q_contact'].forEach(function (nm) {
          var el = quoteForm.querySelector('[name="' + nm + '"]');
          if (el) setFieldError(el, false);
        });
        if (fallbackEl) fallbackEl.hidden = true;
        if (statusEl) statusEl.textContent = '';
        quoteForm.hidden = false;
        if (doneEl) doneEl.hidden = true;
        maxReached = 1;
        showStep(1);
      });
    }

    setAttached('');
    showStep(1, { noScroll: true });
  }
})();
