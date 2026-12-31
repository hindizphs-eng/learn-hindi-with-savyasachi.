/* ===== दैनिक हिंदी मिशन (Daily Hindi Mission) Engine - Mobile & Desktop ===== */
(function () {
  const state = {
    loading: false,
    data: null,
    subTab: 'missions',
    calendarDays: [],
    currentTargetDate: null,
    isRecoveryView: false,
    activeMission: null,
    isRemedialRun: false,
    selectedValue: '',
    extra: null,
    timerId: null,
    secondsLeft: 300,
    startedAt: 0,
    isSubmitting: false,
    lastResult: null,
    autoOpenedKey: '',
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

  function isElementVisible(el) {
    if (!el) return false;
    if (el.classList && el.classList.contains('hidden')) return false;
    const style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) return false;
    return true;
  }

  function findStudentTabContainer(stuView) {
    if (!stuView) return null;
    const direct = document.getElementById('stuSubTabsBar');
    if (direct) return direct;
    return stuView.querySelector('#stuSubTabsBar, .sub-tabs, [role="tablist"]');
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
      if (el.id === keepId) {
        el.classList.remove('hidden');
        el.style.display = 'block';
      } else {
        el.classList.add('hidden');
        el.style.display = '';
      }
    });
  }

  function openDhmTab(btn) {
    clearMissionTimer();
    const stuView = document.getElementById('studentView');
    const bar = findStudentTabContainer(stuView);
    if (bar) {
      bar.querySelectorAll('.sub-tab, button').forEach(function (b) {
        if (b.classList) b.classList.remove('active');
      });
    }
    if (btn && btn.classList) btn.classList.add('active');
    hideAllStudentPanelsExcept('stu-dhm');
    const panel = document.getElementById('stu-dhm');
    if (panel && panel.scrollIntoView) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    loadMissionForDate(null, false);
  }

  function ensureStudentTabInjected() {
    const stuView = document.getElementById('studentView');
    if (!stuView || !isElementVisible(stuView)) return;

    let bar = findStudentTabContainer(stuView);
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'stuSubTabsBar';
      bar.className = 'sub-tabs';
      stuView.insertBefore(bar, stuView.firstChild);
    }

    if (!bar.dataset.dhmListenerAttached) {
      bar.addEventListener('click', function (e) {
        const clickedTab = e.target.closest('.sub-tab, button');
        if (clickedTab && clickedTab.getAttribute('data-tab') !== 'stu-dhm') {
          clearMissionTimer();
          const dhmPanel = document.getElementById('stu-dhm');
          if (dhmPanel) {
            dhmPanel.classList.add('hidden');
            dhmPanel.style.display = '';
          }
        }
      });
      bar.dataset.dhmListenerAttached = 'true';
    }

    let btn = bar.querySelector('[data-tab="stu-dhm"]');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sub-tab dhm-tab-btn';
      btn.setAttribute('data-tab', 'stu-dhm');
      btn.textContent = '🌟 दैनिक हिंदी मिशन (365-Day)';
      btn.addEventListener('click', function (ev) {
        ev.preventDefault();
        openDhmTab(btn);
      });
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

  function maybeAutoOpenDhmOnce(btn) {
    if (!btn || typeof currentUser === 'undefined' || !currentUser || currentUser.role !== 'student') return;
    const todayKey = (currentUser.student_uid || '') + '_' + new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    if (state.autoOpenedKey === todayKey) return;
    state.autoOpenedKey = todayKey;
    openDhmTab(btn);
  }

  function startAutoWatcher() {
    ensureStudentTabInjected();
    maybeAutoOpenDhmOnce(document.querySelector('#stuSubTabsBar [data-tab="stu-dhm"]'));
    if (window.MutationObserver) {
      const obs = new MutationObserver(function () {
        ensureStudentTabInjected();
      });
      obs.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'], childList: true, subtree: true });
    }
    setInterval(ensureStudentTabInjected, 500);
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
    state.isRemedialRun = false;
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
    state.subTab = 'missions';
    return loadMissionForDate(dateStr, true);
  }

  function backToTodayMission() {
    state.subTab = 'missions';
    return loadMissionForDate(null, false);
  }

  function switchSubView(tabName) {
    state.subTab = tabName;
    renderOverview();
    if (tabName === 'coach' && window.DHM_DASH) {
      window.DHM_DASH.loadStudentInsightsPanel(document.getElementById('dhmCoachMount'));
    }
  }

  function renderCalendarHtml() {
    if (!state.calendarDays || !state.calendarDays.length) return '';
    const icons = {
      completed: '✅', recovered: '🔄', missed: '⏳',
      holiday: '🎉', sunday: '☀️', exam: '📝', active: '🎯'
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
        '<div><strong>🔄 छूटे हुए दिन की रिकवरी: ' + dhmEsc(d.mission_date) + '</strong>' +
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
          (d.target_difficulty ? '<span class="dhm-stat-pill">🎚️ स्तर: ' + d.target_difficulty + '/5</span>' : '') +
        '</div>' +
      '</div>' +
      '<div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px;">' +
        '<button type="button" class="btn ' + (state.subTab === 'missions' ? 'btn-primary' : 'btn-outline') + '" style="min-height:46px;" onclick="DHM.switchSubView(\'missions\')">🎯 आज के 5 मिशन (Daily Missions)</button>' +
        '<button type="button" class="btn ' + (state.subTab === 'coach' ? 'btn-primary' : 'btn-outline') + '" style="min-height:46px;" onclick="DHM.switchSubView(\'coach\')">🧠 कमज़ोर विषय, विशेष अभ्यास व रिपोर्ट</button>' +
      '</div>';

    if (state.subTab === 'coach') {
      root.innerHTML = headerHero + '<div id="dhmCoachMount"></div>';
      if (window.DHM_DASH) {
        window.DHM_DASH.loadStudentInsightsPanel(document.getElementById('dhmCoachMount'));
      }
      return;
    }

    if (d.locked_until_publish) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:26px;">' +
          '<div style="font-size:2.4rem; margin-bottom:8px;">⏰</div>' +
          '<h3>आज का नया मिशन सुबह ' + dhmEsc(d.publish_time_ist) + ' (IST) पर खुलेगा!</h3>' +
          '<p style="color:#475569; margin:8px 0 14px;">तब तक आप छूटे हुए दिन की रिकवरी या कमज़ोर विषय का अभ्यास कर सकते हैं।</p>' +
          '<button type="button" class="btn btn-primary" onclick="DHM.loadToday()">🔄 अभी जाँचें (Refresh)</button>' +
        '</div>';
      return;
    }

    if (d.is_sunday_rest) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:24px;">' +
          '<h3>☀️ आज रविवार विश्राम दिवस है (Sunday Break)</h3>' +
          '<p style="color:#475569; margin:8px 0 14px;">आपकी स्ट्रीक सुरक्षित है! चाहें तो आज भी अभ्यास कर सकते हैं।</p>' +
          '<button type="button" class="btn btn-primary" onclick="DHM.recoverDate(\'' + dhmEsc(d.mission_date) + '\')">🎯 फिर भी आज का अभ्यास खोलें</button>' +
        '</div>';
      return;
    }

    if (d.is_holiday) {
      root.innerHTML = headerHero + renderMissedRecoveryBanner(d) + renderCalendarHtml() +
        '<div class="card" style="text-align:center; padding:24px;">' +
          '<h3>🎉 आज घोषित अवकाश है (Holiday)</h3>' +
          '<p style="color:#475569; margin-top:8px;">आपकी स्ट्रीक सुरक्षित है! आप चाहें तो 12 Hindi Games या कमज़ोर विषय का अभ्यास कर सकते हैं।</p>' +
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

  function launchActivityObject(m, isRemedial) {
    clearMissionTimer();
    state.activeMission = m;
    state.isRemedialRun = Boolean(isRemedial);
    state.selectedValue = '';
    state.isSubmitting = false;
    state.lastResult = null;
    state.secondsLeft = (state.data && Number(state.data.duration_sec)) || 300;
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

  function startMission(allocationId) {
    if (!state.data || !state.data.missions) return;
    const m = state.data.missions.find(function (x) { return x.allocation_id === allocationId; });
    if (m) launchActivityObject(m, false);
  }

  function startRemedial(remObj) {
    if (!remObj) return;
    launchActivityObject({
      remedial_id: remObj.remedial_id,
      slot_number: '★',
      activity_type: remObj.activity_type,
      skill_domain: remObj.skill_domain,
      title_hi: remObj.title_hi,
      instruction_te: remObj.instruction_te || remObj.note_te,
      payload: remObj.payload
    }, true);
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
      const retryBtn = !state.lastResult.is_correct
        ? '<button type="button" class="btn btn-outline" onclick="DHM.retryCurrent()">🔄 फिर से प्रयास करें (Try Again)</button>'
        : '';
      actionsHtml = retryBtn + (state.isRemedialRun
        ? '<button type="button" class="btn btn-primary" onclick="DHM.switchSubView(\'coach\')">← कोच रिपोर्ट पर लौटें</button>'
        : '<button type="button" class="btn btn-primary" onclick="DHM.loadToday()">अगला मिशन देखें (Next Mission) ▶</button>');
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

    const slotTag = state.isRemedialRun ? '🎯 विशेष सुधार अभ्यास' : 'मिशन ' + m.slot_number + ' / 5';

    root.innerHTML =
      '<div class="dhm-runner">' +
        '<div class="dhm-timer-bar">' +
          '<div><span class="dhm-slot-badge">' + slotTag + '</span> <strong style="margin-left:8px; font-size:0.9rem;">' + dhmEsc(label) + '</strong></div>' +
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

  function retryCurrent() {
    if (!state.activeMission) return;
    launchActivityObject(state.activeMission, state.isRemedialRun);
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

    try {
      let rpcRes;
      if (state.isRemedialRun) {
        rpcRes = await sb.rpc('dhm_submit_remedial_attempt', {
          p_student_uid: currentUser.student_uid,
          p_password: currentUser.password,
          p_remedial_id: m.remedial_id,
          p_submitted_answer: subPayload,
          p_time_spent_sec: elapsedSec
        });
      } else {
        const idempotencyKey = 'dhm_' + m.allocation_id + '_' + currentUser.student_uid;
        rpcRes = await sb.rpc('dhm_submit_activity_attempt', {
          p_student_uid: currentUser.student_uid,
          p_password: currentUser.password,
          p_allocation_id: m.allocation_id,
          p_idempotency_key: idempotencyKey,
          p_submitted_answer: subPayload,
          p_time_spent_sec: elapsedSec
        });
      }

      if (rpcRes.error) throw rpcRes.error;
      const data = rpcRes.data;
      if (!data || !data.ok) throw new Error((data && data.error) || 'Submission failed');

      clearMissionTimer();
      state.lastResult = data;
      state.isSubmitting = false;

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
    switchSubView: switchSubView,
    startMission: startMission,
    startRemedial: startRemedial,
    pickAndSubmit: pickAndSubmit,
    actAction: actAction,
    retryCurrent: retryCurrent,
    submitAnswer: submitAnswer,
    backToOverview: backToOverview
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startAutoWatcher);
  } else {
    startAutoWatcher();
  }
})();
// Multi-subject helper (keeps 'hindi' as safe default)
window.getActiveSubject = function getActiveSubject() {
  try {
    const saved = localStorage.getItem("savy_active_subject");
    return (saved || "hindi").trim().toLowerCase();
  } catch (_) {
    return "hindi";
  }
};

window.setActiveSubject = function setActiveSubject(subject) {
  const clean = String(subject || "hindi").trim().toLowerCase();
  try {
    localStorage.setItem("savy_active_subject", clean);
  } catch (_) {}
  document.dispatchEvent(
    new CustomEvent("savy:subject-changed", { detail: { subject: clean } })
  );
  return clean;
};
