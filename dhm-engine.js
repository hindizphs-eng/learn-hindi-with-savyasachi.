/* ===== दैनिक हिंदी मिशन (Daily Hindi Mission) Engine - Phase 3 ===== */
(function () {
  const state = {
    loading: false,
    data: null,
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
    loadToday();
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

  async function loadToday() {
    const root = document.getElementById('dhmRoot');
    if (!root) return;
    if (typeof currentUser === 'undefined' || !currentUser || currentUser.role !== 'student') {
      root.innerHTML = '<div class="card"><p>Please log in as a student to access दैनिक हिंदी मिशन.</p></div>';
      return;
    }

    state.loading = true;
    state.activeMission = null;
    clearMissionTimer();
    root.innerHTML = '<div class="card" style="text-align:center; padding:28px;">⏳ आपका आज का दैनिक हिंदी मिशन तैयार हो रहा है...</div>';

    try {
      const { data, error } = await sb.rpc('dhm_get_or_assign_daily_mission', {
        p_student_uid: currentUser.student_uid,
        p_password: currentUser.password
      });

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

  function renderOverview() {
    const root = document.getElementById('dhmRoot');
    const d = state.data;
    if (!root || !d) return;

    if (d.is_holiday) {
      root.innerHTML =
        '<div class="dhm-hero">' +
        '<h3>🎉 आज अवकाश है (Holiday)</h3>' +
        '<p>आज दैनिक हिंदी मिशन विश्राम पर है। आप चाहें तो 12 Hindi Games या भाषा सफ़र का अभ्यास कर सकते हैं!</p>' +
        '</div>';
      return;
    }

    const missions = d.missions || [];
    const doneCount = missions.filter(function (m) { return m.status === 'completed'; }).length;
    const prof = d.profile || {};

    const cardsHtml = missions.length
      ? missions.map(function (m) {
          const isDone = m.status === 'completed';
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
                  ? '<span class="badge" style="width:100%; text-align:center; padding:10px; font-size:0.86rem;">✅ पूरा हुआ (Completed)</span>'
                  : '<button type="button" class="btn btn-primary" style="width:100%; min-height:48px; font-size:0.95rem;" onclick="DHM.startMission(\'' + dhmEsc(m.allocation_id) + '\')">▶️ शुरू करें (Start)</button>') +
              '</div>' +
            '</div>'
          );
        }).join('')
      : '<div class="card"><p>आज के लिए कोई नई गतिविधि उपलब्ध नहीं है। (Owner को सूचना भेज दी गई है।)</p></div>';

    root.innerHTML =
      '<div class="dhm-hero">' +
        '<div class="dhm-hero-top">' +
          '<div>' +
            '<span class="badge badge-amber">📅 ' + dhmEsc(d.mission_date) + ' • कक्षा ' + dhmEsc(d.class_level) + '</span>' +
            '<h3 class="hindi">🌟 दैनिक हिंदी मिशन (Daily Hindi Mission)</h3>' +
            '<p style="font-size:0.88rem; opacity:0.95;">प्रतिदिन 5 अनोखी गतिविधियाँ (लगभग 25 मिनट) • 365 दिन बिना दोहराव!</p>' +
          '</div>' +
          '<div style="font-size:1.25rem; font-weight:800; background:rgba(255,255,255,0.18); padding:10px 18px; border-radius:14px;">' +
            doneCount + ' / ' + missions.length + ' पूर्ण' +
          '</div>' +
        '</div>' +
        '<div class="dhm-stats-row">' +
          '<span class="dhm-stat-pill">⚡ मिशन XP: ' + (prof.total_xp || 0) + '</span>' +
          '<span class="dhm-stat-pill">⭐ सितारे: ' + (prof.total_stars || 0) + '</span>' +
          '<span class="dhm-stat-pill">🔥 स्ट्रीक: ' + (prof.current_streak || 0) + ' दिन</span>' +
        '</div>' +
      '</div>' +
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
