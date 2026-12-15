/* ===== दैनिक हिंदी मिशन (Daily Hindi Mission) Engine - Phase 4 ===== */
(function () {
  const state = {
    loading: false,
    data: null,
    calendarDays: [],
    currentTargetDate: null,
    isRecoveryView: false,
    activeMission: null,
    selectedValue: '',
    extra: null,
    timerId: null,
    secondsLeft: 300,
    startedAt: 0,
    isSubmitting: false,
    lastResult: null
  };

  function dhmEsc(str) {
    if (typeof window.esc === 'function') return window.esc(str);
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function clearMissionTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function formatClock(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function hideAllStudentPanelsExcept(keepId) {
    const stuView = document.getElementById('studentView');
    if (!stuView) return;
    const keepIds = new Set([
      'stuSubTabsBar', 'stuWelcome', 'stuMeta', 'stuLevelBadge', 'stuQuickAvgBadge',
      'stuLiveComboPill', 'stuAvatarBtn', 'stuAvatarPickerBar', 'stuStatXp',
      'stuStatStreak', 'stuStatHearts', 'stuLevelNextLabel', 'stuXpBarText',
      'stuXpProgressFill', 'stuAchievementsRow', 'stuQuoteHi', 'stuQuoteEn', 'stuSpeedBar'
    ]);
    stuView.querySelectorAll('[id^="stu-"]').forEach(function (el) {
      if (keepIds.has(el.id)) return;
      if (el.id === keepId) el.classList.remove('hidden');
      else el.classList.add('hidden');
    });
  }

  function openDhmTab(btn) {
    clearMissionTimer();
    const bar = document.getElementById('stuSubTabsBar');
    if (bar) {
      bar.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.remove('active'); });
    }
    if (btn) btn.classList.add('active');
    hideAllStudentPanelsExcept('stu-dhm');
    loadMissionForDate(null, false);
  }

  function ensureStudentTabInjected() {
    const stuView = document.getElementById('studentView');
    const bar = document.getElementById('stuSubTabsBar');
    if (!stuView || !bar || stuView.classList.contains('hidden')) return;

    if (!bar.dataset.dhmListenerAttached) {
      bar.addEventListener('click', function (e) {
        const clickedTab = e.target.closest('.sub-tab');
        if (clickedTab && clickedTab.getAttribute('data-tab') !== 'stu-dhm') {
          clearMissionTimer();
          const dhmPanel = document.getElementById('stu-dhm');
          if (dhmPanel) dhmPanel.classList.add('hidden');
        }
      });
      bar.dataset.dhmListenerAttached = 'true';
    }

    if (!bar.querySelector('[data-tab="stu-dhm"]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sub-tab dhm-tab-btn';
      btn.setAttribute('data-tab', 'stu-dhm');
      btn.textContent = '🌟 दैनिक हिंदी मिशन (365-Day)';
      btn.onclick = function () { openDhmTab(btn); };
      bar.insertBefore(btn, bar.firstChild);
    }

    if (!document.getElementById('stu-dhm')) {
      const div = document.createElement('div');
      div.id = 'stu-dhm';
      div.className = 'hidden';
      div.innerHTML = '<div id="dhmRoot" class="dhm-wrap"></div>';
      const anchor = document.getElementById('stu-duolingo') || bar.nextElementSibling;
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(div, anchor);
      } else {
        stuView.appendChild(div);
      }
    }
  }

  function startAutoWatcher() {
    ensureStudentTabInjected();
    const stuView = document.getElementById('studentView');
    if (stuView && window.MutationObserver) {
      const obs = new MutationObserver(function () {
        ensureStudentTabInjected();
      });
      obs.observe(stuView, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    }
    setInterval(ensureStudentTabInjected, 1200);
  }

  async function loadCalendarStrip() {
    try {
      const { data } = await sb.rpc('dhm_get_student_calendar', {
        p_student_uid: currentUser.student_uid,
        p_password: currentUser.password
      });
      if (data && data.ok && Array.isArray(data.days)) {
        state.calendarDays = data.days;
      }
    } catch (e) {}
  }

  async function loadMissionForDate(targetDate, isRecovery) {
    const root = document.getElementById('dhmRoot');
    if (!root) return;
    if (typeof currentUser === 'undefined' || !currentUser || currentUser.role !== 'student') {
      root.innerHTML = '<div class="card"><p>Please log in as a student to access दैनिक हिंदी मिशन.</p></div>';
      return;
    }

    state.loading = true;
    state.activeMission = null;
    state.currentTargetDate = targetDate || null;
    state.isRecoveryView = Boolean(isRecovery);
    clearMissionTimer();
    root.innerHTML = '<div class="card" style="text-align:center; padding:28px;">⏳ आपका दैनिक हिंदी मिशन तैयार हो रहा है...</div>';

    const rpcParams = {
      p_student_uid: currentUser.student_uid,
      p_password: currentUser.password,
      p_is_recovery: Boolean(isRecovery)
    };
    if (targetDate) rpcParams.p_mission_date = targetDate;

    try {
      const [{ data, error }] = await Promise.all([
        sb.rpc('dhm_get_or_assign_daily_mission', rpcParams),
        loadCalendarStrip()
      ]);

      if (error) throw error;
      if (!data || !data.ok) {
        root.innerHTML = '<div class="card"><h3>ℹ️ दैनिक हिंदी मिशन</h3><p style="margin-top:8px;">' +
          dhmEsc((data && data.error) || 'Unable to load daily mission.') + '</p></div>';
        return;
      }

      state.data = data;
      renderOverview();
    } catch (err) {
      root.innerHTML =
        '<div class="card">' +
        '<h3>⚠️ नेटवर्क या सर्वर त्रुटि</h3>' +
        '<p style="margin:8px 0; color:#475569;">' + dhmEsc(err.message || 'Connection issue. Please check your internet.') + '</p>' +
        '<button type="button" class="btn btn-primary" onclick="DHM.loadToday()">🔄 पुनः प्रयास करें (Retry)</button>' +
        '</div>';
    } finally {
      state.loading = false;
    }
  }

  function loadToday() {
    return loadMissionForDate(state.currentTargetDate, state.isRecoveryView);
  }

  function recoverDate(dateStr) {
    return loadMissionForDate(dateStr, true);
  }

  function backToTodayMission() {
    return loadMissionForDate(null, false);
  }

  function renderCalendarHtml() {
    if (!state.calendarDays || !state.calendarDays.length) return '';
    const icons = {
      completed: '✅',
      recovered: '🔄',
      missed: '⏳',
      holiday: '🎉',
      sunday: '☀️',
      exam: '📝',
      active: '🎯'
    };
    const cells = state.calendarDays.map(function (day) {
      const clickable = day.kind === 'missed';
      const clickAttr = clickable ? ' onclick="DHM.recoverDate(\'' + dhmEsc(day.date) + '\')" title="Click to recover missed day"' : '';
      return '<div class="dhm-cal-day ' + dhmEsc(day.kind) + '"' + clickAttr + '>' +
        '<div style="font-size:1rem;">' + (icons[day.kind] || '🎯') + '</div>' +
        '<div>' + dhmEsc(day.day_label) + '</div>' +
        '<div style="font-size:0.68rem; opacity:0.85;">' + day.completed + '/5</div>' +
      '</div>';
    }).join('');

    return '<div class="card" style="padding:14px 16px; margin-bottom:16px;">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">' +
        '<strong style="font-size:0.9rem;">📅 मेरी 365-दिन की यात्रा (हाल के 21 दिन)</strong>' +
        '<span style="font-size:0.75rem; color:#64748b;">✅ पूर्ण • 🔄 रिकवर • ⏳ छूटा हुआ (क्लिक करें) • 🎉 अवकाश</span>' +
      '</div>' +
      '<div class="dhm-cal-strip">' + cells + '</div>' +
    '</div>';
  }

  function renderMissedRecoveryBanner(d) {
    const missed = Array.isArray(d.missed_days) ? d.missed_days : [];
    if (!missed.length && !d.is_recovery_mode) return '';

    if (d.is_recovery_mode) {
      return '<div class="dhm-recovery-banner" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
        '<div><strong>🔄 छूटे हुए दिन की रिकवरी (Missed-Day Recovery): ' + dhmEsc(d.mission_date) + '</strong>' +
        '<div style="font-size:0.84rem; color:#78350f;">इसे पूरा करने से आज या आने वाले दिनों के मिशन प्रभावित नहीं होंगे।</div></div>' +
        '<button type="button" class="btn btn-primary" onclick="DHM.backToTodayMission()">📅 आज के मिशन पर लौटें</button>' +
      '</div>';
    }

    const chips = missed.slice(0, 5).map(function (m) {
      return '<button type="button" class="btn btn-accent" style="padding:8px 14px; font-size:0.84rem;" onclick="DHM.recoverDate(\'' + dhmEsc(m.date) + '\')">' +
        '🔄 ' + dhmEsc(m.date) + ' (' + m.completed + '/5)</button>';
    }).join('');

    return '<div class="dhm-recovery-banner">' +
      '<strong>⏳ पिछले छूटे हुए मिशन पूरा करें (Missed-Day Recovery):</strong>' +
      '<p style="font-size:0.84rem; color:#78350f; margin-top:4px;">आप बिना किसी पुराने प्रश्न के दोहराव के पिछले छूटे हुए दिन भी पूरे कर सकते हैं:</p>' +
      '<div class="dhm-recovery-chips">' + chips + '</div>' +
    '</div>';
  }

  function renderOverview() {
    const root = document.getElementById('dhmRoot');
    const d = state.data;
    if (!root || !d) return;

    const prof = d.profile || {};
    const dayBadge = d.day_number ? ' • दिन ' + d.day_number + ' / ' + (d.total_days || 365) : '';
    const headerHero =
      '<div class="dhm-hero ' + (d.is_recovery_mode ? 'recovery-mode' : '') + '">' +
        '<div class="dhm-hero-top">' +
          '<div>' +
            '<span class="badge badge-amber">📅 ' + dhmEsc(d.mission_date) + (d.class_level ? ' • कक्षा ' + dhmEsc(d.class_level) : '') + dayBadge + '</span>' +
            '<h3 class="hindi">' + (d.is_recovery_mode ? '🔄 छूटा हुआ मिशन रिकवरी (Catch-Up)' : '🌟 दैनिक हिंदी मिशन (Daily Hindi Mission)') + '</h3>' +
            '<p style="font-size:0.88rem; opacity:0.95;">प्रतिदिन 5 अनोखी गतिविधियाँ (लगभग 25 मिनट) • 365 दिन बिना दोहराव!</p>' +
          '</div>' +
        '</div>' +
        '<div class="dhm-stats-row">' +
          '<span class="dhm-stat-pill">⚡ मिशन XP: ' + (prof.total_xp || 0) + '</span>' +
          '<span class="dhm-stat-pill">⭐ सितारे: ' + (prof.total_stars || 0) + '</span>' +
          '<span class="dhm-stat-pill">🔥 स्ट्रीक: ' + (prof.current_streak || 0) + ' दिन</span>' +
        '</div>' +
      '</div>';

    if (d.locked_until_publish) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:26px;">' +
          '<div style="font-size:2.4rem; margin-bottom:8px;">⏰</div>' +
          '<h3>आज का नया मिशन सुबह ' + dhmEsc(d.publish_time_ist) + ' (IST) पर खुलेगा!</h3>' +
          '<p style="color:#475569; margin:8px 0 14px;">तब तक आप ऊपर दिए गए किसी छूटे हुए दिन की रिकवरी कर सकते हैं या 12 Hindi Games खेल सकते हैं।</p>' +
          '<button type="button" class="btn btn-primary" onclick="DHM.loadToday()">🔄 अभी जाँचें (Refresh)</button>' +
        '</div>';
      return;
    }

    if (d.is_sunday_rest) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:24px;">' +
          '<h3>☀️ आज रविवार विश्राम दिवस है (Sunday Break)</h3>' +
          '<p style="color:#475569; margin:8px 0 14px;">आपकी स्ट्रीक सुरक्षित है! चाहें तो आज भी अभ्यास कर सकते हैं या छूटे हुए दिन पूरे कर सकते हैं।</p>' +
          '<button type="button" class="btn btn-primary" onclick="DHM.recoverDate(\'' + dhmEsc(d.mission_date) + '\')">🎯 फिर भी आज का अभ्यास खोलें</button>' +
        '</div>';
      return;
    }

    if (d.is_holiday) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:24px;">' +
          '<h3>🎉 आज घोषित अवकाश है (Holiday)</h3>' +
          '<p style="color:#475569; margin-top:8px;">आपकी स्ट्रीक सुरक्षित है! आप चाहें तो 12 Hindi Games या भाषा सफ़र का आनंद ले सकते हैं।</p>' +
        '</div>';
      return;
    }

    if (d.is_exam_break) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:24px;">' +
          '<h3>📝 परीक्षा अवधि विराम: ' + dhmEsc(d.exam_name || 'Examination Period') + '</h3>' +
          '<p style="color:#475569; margin-top:8px;">परीक्षाओं के दौरान दैनिक मिशन अस्थायी रूप से रोके गए हैं। परीक्षा के लिए शुभकामनाएँ!</p>' +
        '</div>';
      return;
    }

    const missions = d.missions || [];
    const cardsHtml = missions.length
      ? missions.map(function (m) {
          const isDone = (m.status === 'completed' || m.status === 'missed_recovered');
          const label = window.DHM_ACTIVITIES ? window.DHM_ACTIVITIES.getLabel(m.activity_type) : m.activity_type;
          return (
            '<div class="dhm-card ' + (isDone ? 'completed' : '') + '">' +
              '<div>' +
                '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">' +
                  '<span class="dhm-slot-badge">मिशन ' + m.slot_number + ' / 5</span>' +
                  '<span style="font-size:0.8rem; color:#475569; font-weight:600;">⏱️ 5 min</span>' +
                '</div>' +
                '<div style="font-size:0.82rem; color:#047857; font-weight:700; margin-bottom:6px;">' + dhmEsc(label) + '</div>' +
                '<h4 class="hindi" style="font-size:1.12rem; color:#0f172a;">' + dhmEsc(m.title_hi) + '</h4>' +
                '<p style="font-size:0.84rem; color:#64748b; margin-top:6px;">' + dhmEsc(m.instruction_te) + '</p>' +
              '</div>' +
              '<div>' +
                (isDone
                  ? '<span class="badge" style="width:100%; text-align:center; padding:10px; font-size:0.86rem;">' +
                      (m.status === 'missed_recovered' ? '🔄 रिकवर किया गया (Recovered)' : '✅ पूरा हुआ (Completed)') + '</span>'
                  : '<button type="button" class="btn btn-primary" style="width:100%; min-height:48px; font-size:0.95rem;" onclick="DHM.startMission(\'' + dhmEsc(m.allocation_id) + '\')">▶️ शुरू करें (Start)</button>') +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="card"><p>आज के लिए कोई नई गतिविधि उपलब्ध नहीं है। (Owner को सूचना भेज दी गई है।)</p></div>';

    root.innerHTML =
      headerHero +
      renderMissedRecoveryBanner(d) +
      renderCalendarHtml() +
      '<div class="dhm-mission-grid">' + cardsHtml + '</div>';
  }

  function startMission(allocationId) {
    if (!state.data || !state.data.missions) return;
    const m = state.data.missions.find(function (x) { return x.allocation_id === allocationId; });
    if (!m) return;

    clearMissionTimer();
    state.activeMission = m;
    state.selectedValue = '';
    state.isSubmitting = false;
    state.lastResult = null;
    state.secondsLeft = Number(state.data.duration_sec) || 300;
    state.startedAt = Date.now();
    state.extra = window.DHM_ACTIVITIES ? window.DHM_ACTIVITIES.initActivityState(m) : { mode: 'choice' };

    renderRunner();

    if (m.payload && m.payload.auto_speak && m.payload.speak && typeof speakHindi === 'function') {
      setTimeout(function () { speakHindi(m.payload.speak, 0.88); }, 250);
    }

    state.timerId = setInterval(function () {
      state.secondsLeft--;
      const clk = document.getElementById('dhmTimerClock');
      if (clk) {
        clk.textContent = '⏱️ ' + formatClock(state.secondsLeft);
        clk.classList.toggle('warn', state.secondsLeft <= 30);
      }
      if (state.secondsLeft <= 0) {
        clearMissionTimer();
        if (typeof showToast === 'function') showToast('⏱️ 5 मिनट पूरे हुए! कृपया अपना उत्तर जमा करें।');
      }
    }, 1000);
  }

  function renderRunner() {
    const root = document.getElementById('dhmRoot');
    const m = state.activeMission;
    if (!root || !m) return;

    const p = m.payload || {};
    const label = window.DHM_ACTIVITIES ? window.DHM_ACTIVITIES.getLabel(m.activity_type) : m.activity_type;
    const mode = state.extra ? state.extra.mode : 'choice';
    const locked = Boolean(state.lastResult || state.isSubmitting);

    const visualOrPassage = window.DHM_ACTIVITIES ? window.DHM_ACTIVITIES.renderPassageOrVisual(p) : '';
    const bodyHtml = window.DHM_ACTIVITIES ? window.DHM_ACTIVITIES.renderBody(m, state, locked) : '';

    let fbHtml = '';
    if (state.lastResult) {
      const r = state.lastResult;
      fbHtml =
        '<div class="dhm-feedback ' + (r.is_correct ? 'ok' : 'err') + '">' +
          '<div style="font-weight:800; font-size:1.05rem; margin-bottom:6px;">' +
            (r.is_correct
              ? '🎉 शाबाश! बिल्कुल सही उत्तर! (' + r.score + '/' + r.total + ' • +' + r.xp_awarded + ' XP • ' + r.stars_awarded + ' ⭐)'
              : '💡 अच्छा प्रयास! स्कोर: ' + r.score + '/' + r.total +
                (r.correct_answer ? ' • सही उत्तर: "' + dhmEsc(r.correct_answer) + '"' : '') +
                ' (+' + r.xp_awarded + ' XP)') +
          '</div>' +
          (r.explanation_te ? '<div style="margin-top:6px;">📘 ' + dhmEsc(r.explanation_te) + '</div>' : '') +
        '</div>';
    }

    let actionsHtml = '';
    if (state.lastResult) {
      actionsHtml = '<button type="button" class="btn btn-primary" onclick="DHM.loadToday()">अगला मिशन देखें (Next Mission) ▶</button>';
    } else if (mode === 'tiles') {
      actionsHtml =
        '<button type="button" class="btn btn-primary" ' + (locked ? 'disabled' : '') + ' onclick="DHM.submitAnswer()">✅ जाँचें (Check)</button>' +
        '<button type="button" class="btn btn-outline" ' + (locked ? 'disabled' : '') + ' onclick="DHM.actAction(\'clearTiles\')">🔄 साफ़ करें (Clear)</button>' +
        '<button type="button" class="btn btn-outline" ' + (locked ? 'disabled' : '') + ' onclick="DHM.backToOverview()">← वापस जाएं</button>';
    } else if (mode === 'matching') {
      actionsHtml =
        '<button type="button" class="btn btn-outline" ' + (locked ? 'disabled' : '') + ' onclick="DHM.actAction(\'resetMatch\')">🔄 जोड़ी फिर से मिलाएं</button>' +
        '<button type="button" class="btn btn-outline" ' + (locked ? 'disabled' : '') + ' onclick="DHM.backToOverview()">← वापस जाएं</button>';
    } else if (mode === 'classify' || mode === 'speaking' || mode === 'writing') {
      actionsHtml =
        '<button type="button" class="btn btn-primary" ' + (locked ? 'disabled' : '') + ' onclick="DHM.submitAnswer()">✅ उत्तर जमा करें (Submit)</button>' +
        '<button type="button" class="btn btn-outline" ' + (locked ? 'disabled' : '') + ' onclick="DHM.backToOverview()">← वापस जाएं</button>';
    } else {
      actionsHtml =
        '<button type="button" class="btn btn-outline" ' + (locked ? 'disabled' : '') + ' onclick="DHM.backToOverview()">← वापस जाएं (Back)</button>';
    }

    root.innerHTML =
      '<div class="dhm-runner">' +
        '<div class="dhm-timer-bar">' +
          '<div><span class="dhm-slot-badge">मिशन ' + m.slot_number + ' / 5</span> <strong style="margin-left:8px; font-size:0.9rem;">' + dhmEsc(label) + '</strong></div>' +
          '<div id="dhmTimerClock" class="dhm-timer-clock ' + (state.secondsLeft <= 30 ? 'warn' : '') + '">⏱️ ' + formatClock(state.secondsLeft) + '</div>' +
        '</div>' +
        '<div class="dhm-prompt-box">' +
          visualOrPassage +
          '<div class="dhm-prompt-hi">' + dhmEsc(p.prompt_hi || m.title_hi) + '</div>' +
          (p.hint_te ? '<div class="dhm-hint-te">💡 తెలుగు సూచన: ' + dhmEsc(p.hint_te) + '</div>' : '') +
          (p.speak ? '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px;">' +
            '<button type="button" class="btn btn-outline" style="padding:8px 14px;" data-speak="' + dhmEsc(p.speak) + '" onclick="speakHindi(this.dataset.speak, 0.9)">🔊 सुनें (Listen)</button>' +
            '<button type="button" class="btn btn-outline" style="padding:8px 14px;" data-speak="' + dhmEsc(p.speak) + '" onclick="speakHindi(this.dataset.speak, 0.65)">🐢 धीरे सुनें (Slow)</button>' +
          '</div>' : '') +
        '</div>' +
        bodyHtml +
        fbHtml +
        '<div class="dhm-actions">' + actionsHtml + '</div>' +
      '</div>';
  }

  function pickAndSubmit(val) {
    if (state.lastResult || state.isSubmitting) return;
    state.selectedValue = val;
    submitAnswer();
  }

  function actAction(action, arg1, arg2) {
    if (state.lastResult || state.isSubmitting || !window.DHM_ACTIVITIES) return;
    window.DHM_ACTIVITIES.handleAction(state, action, arg1, arg2, renderRunner, submitAnswer);
  }

  async function submitAnswer() {
    if (state.isSubmitting || state.lastResult || !state.activeMission) return;
    const m = state.activeMission;
    const subPayload = window.DHM_ACTIVITIES
      ? window.DHM_ACTIVITIES.buildSubmissionPayload(m, state)
      : (state.selectedValue ? { value: state.selectedValue } : null);

    if (!subPayload) {
      if (typeof showToast === 'function') showToast('कृपया पहले सभी भाग पूरे करें।');
      return;
    }

    state.isSubmitting = true;
    renderRunner();

    const elapsedSec = Math.round((Date.now() - state.startedAt) / 1000);
    const idempotencyKey = 'dhm_' + m.allocation_id + '_' + currentUser.student_uid;

    try {
      const { data, error } = await sb.rpc('dhm_submit_activity_attempt', {
        p_student_uid: currentUser.student_uid,
        p_password: currentUser.password,
        p_allocation_id: m.allocation_id,
        p_idempotency_key: idempotencyKey,
        p_submitted_answer: subPayload,
        p_time_spent_sec: elapsedSec
      });

      if (error) throw error;
      if (!data || !data.ok) throw new Error((data && data.error) || 'Submission failed');

      clearMissionTimer();
      state.lastResult = data;

      if (typeof loadStuProgressState === 'function' && typeof saveStuProgressState === 'function') {
        const st = loadStuProgressState();
        st.xp = (st.xp || 0) + (Number(data.xp_awarded) || 0);
        saveStuProgressState(st);
      }
      if (typeof loadStudentProgress === 'function') loadStudentProgress();

      if (data.is_correct) {
        if (typeof playSfx === 'function') playSfx('fanfare');
        if (typeof triggerCelebrationConfetti === 'function') triggerCelebrationConfetti();
        if (typeof speakHindi === 'function') speakHindi('शाबाश! बहुत बढ़िया!');
      } else {
        if (typeof playSfx === 'function') playSfx('wrong');
      }

      renderRunner();
    } catch (err) {
      if (typeof showToast === 'function') showToast('⚠️ सबमिट नहीं हो सका: ' + (err.message || 'Retry'));
      state.isSubmitting = false;
      renderRunner();
      return;
    }

    state.isSubmitting = false;
  }

  function backToOverview() {
    clearMissionTimer();
    state.activeMission = null;
    renderOverview();
  }

  window.DHM = {
    openTab: openDhmTab,
    loadToday: loadToday,
    recoverDate: recoverDate,
    backToTodayMission: backToTodayMission,
    startMission: startMission,
    pickAndSubmit: pickAndSubmit,
    actAction: actAction,
    submitAnswer: submitAnswer,
    backToOverview: backToOverview
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAutoWatcher);
  } else {
    startAutoWatcher();
  }
})();
