/* ===== दैनिक हिंदी मिशन - Personalization, Teacher & Owner Bulk Studio ===== */
(function () {
  var SKILL_NAMES = {
    matra: '✍️ मात्रा व वर्तनी (Matras)',
    vocab: '📖 शब्द ज्ञान (Vocabulary)',
    grammar: '🧠 व्याकरण (Grammar)',
    listening: '🎧 श्रवण (Listening)',
    reading: '📚 पठन बोध (Reading)',
    writing: '📝 लेखन (Writing)',
    speaking: '🎙️ उच्चारण (Speaking)',
    literature: '📜 साहित्य (Literature)'
  };

  function esc(str) {
    if (typeof window.esc === 'function') return window.esc(str);
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  // ==================== 1. STUDENT PERSONALIZED COACH & REPORTS ====================
  async function loadStudentInsightsPanel(targetEl) {
    if (!targetEl || !currentUser || currentUser.role !== 'student') return;
    targetEl.innerHTML = '<div class="card" style="text-align:center; padding:22px;">⏳ आपकी व्यक्तिगत प्रगति और कमज़ोर विषयों का विश्लेषण हो रहा है...</div>';

    try {
      var res = await sb.rpc('dhm_get_student_insights', {
        p_student_uid: currentUser.student_uid,
        p_password: currentUser.password
      });
      if (res.error) throw res.error;
      if (!res.data || !res.data.ok) throw new Error((res.data && res.data.error) || 'Could not load insights');
      renderStudentInsights(targetEl, res.data);
    } catch (err) {
      targetEl.innerHTML = '<div class="card"><p>⚠️ रिपोर्ट लोड नहीं हो सकी: ' + esc(err.message) + '</p></div>';
    }
  }

  function renderStudentInsights(container, data) {
    var prof = data.profile || {};
    var stats = prof.skill_stats || {};
    var wk = data.weekly || {};
    var mo = data.monthly || {};
    var remedials = data.remedials || [];

    var weakestKey = 'auto';
    var weakestPct = 101;
    var skillRows = Object.keys(SKILL_NAMES).map(function (key) {
      var obj = stats[key] || { attempted: 0, passed: 0 };
      var att = Number(obj.attempted) || 0;
      var pass = Number(obj.passed) || 0;
      var pct = att > 0 ? Math.round((pass / att) * 100) : null;
      if (att > 0 && pct < weakestPct) {
        weakestPct = pct;
        weakestKey = key;
      }
      var barColor = pct === null ? '#cbd5e1' : pct >= 75 ? '#16a34a' : pct >= 50 ? '#f59e0b' : '#ef4444';
      var statusTxt = pct === null ? 'अभी शुरू नहीं' : pct >= 75 ? '🌟 मज़बूत' : pct >= 50 ? '📈 प्रगतिशील' : '🎯 अभ्यास ज़रूरी';
      return (
        '<div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px;">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">' +
            '<strong style="font-size:0.9rem;">' + esc(SKILL_NAMES[key]) + '</strong>' +
            '<span style="font-size:0.8rem; font-weight:700; color:#334155;">' +
              (pct !== null ? pct + '% (' + pass + '/' + att + ') • ' : '') + statusTxt +
            '</span>' +
          '</div>' +
          '<div style="height:10px; background:#e2e8f0; border-radius:999px; overflow:hidden;">' +
            '<div style="height:100%; width:' + (pct !== null ? Math.max(6, pct) : 0) + '%; background:' + barColor + '; border-radius:999px;"></div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var weakLabel = weakestKey !== 'auto' ? SKILL_NAMES[weakestKey] : 'सभी कौशल (All Skills)';
    var encMsg = weakestKey !== 'auto'
      ? 'शाबाश! नियमित अभ्यास से आप आगे बढ़ रहे हैं। आइए "' + weakLabel + '" को और मज़बूत बनाएं!'
      : 'आपकी यात्रा शानदार शुरू हुई है! नीचे किसी भी कौशल का नया अभ्यास शुरू करें।';

    var remHtml = remedials.length
      ? remedials.map(function (r) {
          return (
            '<div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:12px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
              '<div>' +
                '<span class="badge badge-amber">' + esc(SKILL_NAMES[r.skill_domain] || r.skill_domain) + '</span>' +
                '<div class="hindi" style="font-weight:700; margin-top:4px;">' + esc(r.title_hi) + '</div>' +
                '<div style="font-size:0.8rem; color:#78350f;">' + esc(r.note_te) + '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-primary" style="min-height:44px;" onclick="DHM_DASH.startRemedialById(\'' + esc(r.remedial_id) + '\')">▶️ अभ्यास शुरू करें</button>' +
            '</div>'
          );
        }).join('')
      : '<p style="font-size:0.86rem; color:#64748b;">अभी कोई लंबित विशेष अभ्यास नहीं है। आप नीचे बटन दबाकर तुरंत नया अभ्यास ले सकते हैं!</p>';

    window._dhmCachedRemedials = remedials;

    var wkPct = Math.min(100, Math.round(((wk.completed || 0) / (wk.challenge_target || 15)) * 100));
    var moPct = Math.min(100, Math.round(((mo.completed || 0) / (mo.championship_target || 75)) * 100));

    container.innerHTML =
      '<div class="card" style="border-left:5px solid #f59e0b;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px;">' +
          '<div>' +
            '<h3>🎯 व्यक्तिगत सुधार अभ्यास (Fresh Remedial Practice)</h3>' +
            '<p style="font-size:0.85rem; color:#475569; margin-top:3px;">' + esc(encMsg) + '</p>' +
          '</div>' +
          '<button type="button" class="btn btn-accent" style="min-height:46px;" onclick="DHM_DASH.startFreshWeakPractice(\'' + esc(weakestKey) + '\')">' +
            '✨ कमज़ोर विषय का नया प्रश्न (' + esc(weakLabel.split(' ')[1] || 'Auto') + ')' +
          '</button>' +
        '</div>' +
        '<div style="display:grid; gap:10px;">' + remHtml + '</div>' +
      '</div>' +

      '<div class="grid-2" style="margin-bottom:18px;">' +
        '<div class="card" style="margin-bottom:0; border-top:4px solid #059669;">' +
          '<span class="badge">🏅 साप्ताहिक चुनौती (Weekly Challenge)</span>' +
          '<h4 style="margin:8px 0 4px;">इस सप्ताह ' + (wk.completed || 0) + ' / ' + (wk.challenge_target || 15) + ' मिशन पूरे</h4>' +
          '<div class="xp-progress-track"><div class="xp-progress-fill" style="width:' + wkPct + '%;"></div></div>' +
          '<p style="font-size:0.82rem; color:#475569;">सटीकता: <strong>' + (wk.accuracy || 0) + '%</strong> • अर्जित XP: <strong>+' + (wk.xp || 0) + '</strong> • समय: <strong>' + (wk.minutes || 0) + ' मिनट</strong></p>' +
        '</div>' +
        '<div class="card" style="margin-bottom:0; border-top:4px solid #4f46e5;">' +
          '<span class="badge badge-blue">🏆 मासिक हिंदी यात्रा (Monthly Journey)</span>' +
          '<h4 style="margin:8px 0 4px;">पिछले 30 दिनों में ' + (mo.completed || 0) + ' / ' + (mo.championship_target || 75) + ' मिशन</h4>' +
          '<div class="xp-progress-track"><div class="xp-progress-fill" style="width:' + moPct + '%;"></div></div>' +
          '<p style="font-size:0.82rem; color:#475569;">सक्रिय दिन: <strong>' + (mo.active_days || 0) + ' दिन</strong> • मासिक सटीकता: <strong>' + (mo.accuracy || 0) + '%</strong> • सर्वश्रेष्ठ स्ट्रीक: <strong>' + (prof.longest_streak || 0) + ' दिन</strong></p>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 style="margin-bottom:6px;">🧠 कौशल-वार प्रगति विश्लेषण (Skill Mastery Report)</h3>' +
        '<p style="font-size:0.84rem; color:#64748b; margin-bottom:12px;">हर विषय में आपकी समझ और सुधार का विवरण (తెలుగు & हिंदी माध्यम):</p>' +
        '<div class="grid-2">' + skillRows + '</div>' +
      '</div>';
  }

  async function startFreshWeakPractice(skillDomain) {
    if (!currentUser || currentUser.role !== 'student') return;
    toast('⏳ आपके लिए एक नया प्रश्न चुना जा रहा है...');
    try {
      var res = await sb.rpc('dhm_student_create_fresh_remedial', {
        p_student_uid: currentUser.student_uid,
        p_password: currentUser.password,
        p_skill_domain: skillDomain || 'auto'
      });
      if (res.error) throw res.error;
      if (!res.data || !res.data.ok) {
        toast((res.data && res.data.error) || 'No new items available.');
        return;
      }
      if (window.DHM && typeof window.DHM.startRemedial === 'function') {
        window.DHM.startRemedial(res.data.remedial);
      }
    } catch (err) {
      toast('⚠️ ' + err.message);
    }
  }

  function startRemedialById(remedialId) {
    var list = window._dhmCachedRemedials || [];
    var found = list.find(function (x) { return x.remedial_id === remedialId; });
    if (found && window.DHM && typeof window.DHM.startRemedial === 'function') {
      window.DHM.startRemedial(found);
    }
  }

  // ==================== 2. TEACHER MISSION & REMEDIAL DASHBOARD ====================
  var teacherDhmCache = null;

  function ensureTeacherTabInjected() {
    var tchView = document.getElementById('teacherView');
    if (!tchView || tchView.classList.contains('hidden')) return;
    var bar = tchView.querySelector('.sub-tabs');
    if (!bar) return;

    if (!bar.dataset.dhmTchListener) {
      bar.addEventListener('click', function (e) {
        var clicked = e.target.closest('.sub-tab');
        if (clicked && clicked.getAttribute('data-tab') !== 'tch-dhm') {
          var panel = document.getElementById('tch-dhm');
          if (panel) panel.classList.add('hidden');
        }
      });
      bar.dataset.dhmTchListener = 'true';
    }

    if (!bar.querySelector('[data-tab="tch-dhm"]')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sub-tab dhm-tab-btn';
      btn.setAttribute('data-tab', 'tch-dhm');
      btn.textContent = '🌟 Daily Mission & Remedial';
      btn.onclick = function () {
        ['tch-students', 'tch-reports', 'tch-resources', 'tch-queries'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.classList.add('hidden');
        });
        bar.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var panel = document.getElementById('tch-dhm');
        if (panel) panel.classList.remove('hidden');
        loadTeacherDhmDashboard();
      };
      bar.appendChild(btn);
    }

    if (!document.getElementById('tch-dhm')) {
      var div = document.createElement('div');
      div.id = 'tch-dhm';
      div.className = 'hidden';
      tchView.appendChild(div);
    }
  }

  async function loadTeacherDhmDashboard() {
    var box = document.getElementById('tch-dhm');
    if (!box || !currentUser || currentUser.role !== 'teacher') return;
    box.innerHTML = '<div class="card" style="text-align:center; padding:24px;">⏳ Loading student Daily Hindi Mission analytics...</div>';

    try {
      var res = await sb.rpc('dhm_teacher_get_dashboard', {
        p_teacher_uid: currentUser.teacher_uid,
        p_password: currentUser.password
      });
      if (res.error) throw res.error;
      if (!res.data || !res.data.ok) throw new Error((res.data && res.data.error) || 'Failed to load teacher mission data');
      teacherDhmCache = res.data;
      renderTeacherDhmDashboard();
    } catch (err) {
      box.innerHTML = '<div class="card"><p>⚠️ Error: ' + esc(err.message) + '</p></div>';
    }
  }

  function renderTeacherDhmDashboard() {
    var box = document.getElementById('tch-dhm');
    var d = teacherDhmCache;
    if (!box || !d) return;

    var students = d.students || [];
    var filterEl = document.getElementById('tchDhmClassFilter');
    var clsFilter = (filterEl && filterEl.value) || 'ALL';
    var filtered = clsFilter === 'ALL' ? students : students.filter(function (s) { return s.class_name === clsFilter; });

    var activeToday = filtered.filter(function (s) { return s.today_done > 0; }).length;
    var completedAll5 = filtered.filter(function (s) { return s.today_done >= 5; }).length;
    var absent3Plus = filtered.filter(function (s) { return s.absent_days >= 3 || s.absent_days === -1; }).length;
    var avgClassPct = filtered.length
      ? Math.round(filtered.reduce(function (acc, s) { return acc + (s.avg_pct || 0); }, 0) / filtered.length)
      : 0;

    var rowsHtml = filtered.length
      ? filtered.map(function (s) {
          var absLabel = s.absent_days === -1
            ? '<span class="badge badge-amber">Never Started</span>'
            : s.absent_days >= 3
              ? '<span style="color:#dc2626; font-weight:700;">⚠️ ' + s.absent_days + ' days absent</span>'
              : s.absent_days === 0
                ? '<span class="badge">Active Today</span>'
                : s.absent_days + 'd ago';

          return (
            '<tr>' +
              '<td><strong>' + esc(s.student_name) + '</strong><br><small><code>' + esc(s.student_uid) + '</code></small></td>' +
              '<td>' + esc(s.class_name) + ' (' + esc(s.section) + ')</td>' +
              '<td><strong>' + s.today_done + ' / 5</strong></td>' +
              '<td><strong>' + s.avg_pct + '%</strong> (' + s.total_attempts + ' Qs)</td>' +
              '<td>' + esc(SKILL_NAMES[s.weak_skill] || s.weak_skill) + '</td>' +
              '<td>' + absLabel + '</td>' +
              '<td>' + esc(s.trend) + '</td>' +
              '<td>' +
                '<button type="button" class="btn btn-secondary" style="padding:6px 10px; font-size:0.78rem;" ' +
                  'onclick="DHM_DASH.assignTeacherRemedial(\'' + esc(s.student_uid) + '\',\'' + esc(s.weak_skill) + '\')">' +
                  '➕ Assign Fresh Remedial' + (s.pending_remedial ? ' (' + s.pending_remedial + ')' : '') +
                '</button>' +
              '</td>' +
            '</tr>'
          );
        }).join('')
      : '<tr><td colspan="8">No Classes 6–10 students found in your school yet.</td></tr>';

    box.innerHTML =
      '<div class="card">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">' +
          '<div>' +
            '<h3>🌟 Daily Hindi Mission — Class & Remedial Tracker (' + esc(d.today_ist) + ')</h3>' +
            '<p style="font-size:0.84rem; color:#64748b;">Monitor daily 5-mission completion, weak areas, absenteeism, and assign fresh remedial practice without disturbing daily missions.</p>' +
          '</div>' +
          '<select id="tchDhmClassFilter" onchange="DHM_DASH.renderTeacherDhm()" style="margin:0; width:auto;">' +
            '<option value="ALL"' + (clsFilter === 'ALL' ? ' selected' : '') + '>All Classes (6–10)</option>' +
            '<option value="Class 6"' + (clsFilter === 'Class 6' ? ' selected' : '') + '>Class 6</option>' +
            '<option value="Class 7"' + (clsFilter === 'Class 7' ? ' selected' : '') + '>Class 7</option>' +
            '<option value="Class 8"' + (clsFilter === 'Class 8' ? ' selected' : '') + '>Class 8</option>' +
            '<option value="Class 9"' + (clsFilter === 'Class 9' ? ' selected' : '') + '>Class 9</option>' +
            '<option value="Class 10"' + (clsFilter === 'Class 10' ? ' selected' : '') + '>Class 10</option>' +
          '</select>' +
        '</div>' +
        '<div class="grid-4" style="margin-bottom:16px;">' +
          '<div class="stat-box"><h3>' + activeToday + ' / ' + filtered.length + '</h3><p>Active Today</p></div>' +
          '<div class="stat-box accent-amber"><h3>' + completedAll5 + '</h3><p>Completed All 5/5</p></div>' +
          '<div class="stat-box accent-indigo"><h3>' + avgClassPct + '%</h3><p>Average Mastery</p></div>' +
          '<div class="stat-box"><h3>' + absent3Plus + '</h3><p>Absent 3+ Days</p></div>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Student</th><th>Class</th><th>Today</th><th>Score</th><th>Weak Area</th><th>Attendance</th><th>Trend</th><th>Remedial Action</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  async function assignTeacherRemedial(studentUid, weakSkill) {
    var domain = (weakSkill && weakSkill !== '—') ? weakSkill : 'auto';
    toast('⏳ Assigning fresh remedial question...');
    try {
      var res = await sb.rpc('dhm_teacher_assign_remedial', {
        p_teacher_uid: currentUser.teacher_uid,
        p_password: currentUser.password,
        p_student_uid: studentUid,
        p_skill_domain: domain,
        p_note_te: 'అध्यापक द्वारा विशेष अभ्यास (Teacher Remedial)'
      });
      if (res.error) throw res.error;
      if (!res.data || !res.data.ok) {
        toast('⚠️ ' + ((res.data && res.data.error) || 'Could not assign remedial'));
        return;
      }
      toast('✅ Assigned fresh remedial: ' + res.data.assigned_title);
      loadTeacherDhmDashboard();
    } catch (err) {
      toast('⚠️ ' + err.message);
    }
  }

  // ==================== 3. OWNER 365-DAY MISSION CONTROL + AI BATCH & BULK STUDIO ====================
  var ownerDhmOverview = null;
  var ownerDhmItems = [];
  var DHM_KEY_STORAGE = 'lhws_dhm_gemini_key_v1';

  async function resolveOwnerGeminiKey() {
    var localDhm = (localStorage.getItem(DHM_KEY_STORAGE) || '').trim();
    if (localDhm) return localDhm;

    var inp = document.getElementById('ownerGeminiApiKeyInput');
    if (inp && inp.value && inp.value.trim()) return inp.value.trim();

    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && /gemini|api_key/i.test(k)) {
        var v = (localStorage.getItem(k) || '').trim();
        if (v.startsWith('AIza') || v.startsWith('AQ.')) return v;
      }
    }

    try {
      var res = await sb.from('lessons').select('meaning_helper').eq('material_type', 'APP_SETTING').order('created_at', { ascending: false }).limit(10);
      if (res.data && res.data.length) {
        for (var j = 0; j < res.data.length; j++) {
          var val = String(res.data[j].meaning_helper || '').trim();
          if (val.startsWith('AIza') || val.startsWith('AQ.')) {
            localStorage.setItem(DHM_KEY_STORAGE, val);
            return val;
          }
        }
      }
    } catch (e) {}
    return '';
  }

  function saveDhmInlineApiKey() {
    var inp = document.getElementById('dhmInlineApiKey');
    var val = inp ? inp.value.trim() : '';
    if (!val) {
      toast('Please paste your Gemini API Key (AQ... or AIza...) first.');
      return;
    }
    localStorage.setItem(DHM_KEY_STORAGE, val);
    toast('✅ Gemini API Key saved! Click "Generate Batch with AI" now.');
  }

  function openOwnerDhmPanel(btn, bar) {
    var knownIds = ['own-analytics', 'own-officials', 'own-teachers', 'own-teacher-share', 'own-queries', 'own-content', 'own-quizzes', 'own-activities', 'own-notebooklm', 'own-arcade'];
    knownIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });
    var ownView = document.getElementById('ownerView');
    if (ownView) {
      ownView.querySelectorAll('[id^="own-"]').forEach(function (el) {
        if (el.id !== 'own-dhm') el.classList.add('hidden');
      });
    }
    bar.querySelectorAll('.sub-tab').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var panel = document.getElementById('own-dhm');
    if (panel) panel.classList.remove('hidden');
    loadOwnerDhmControl();
  }

  function ensureOwnerTabInjected() {
    var ownView = document.getElementById('ownerView');
    if (!ownView || ownView.classList.contains('hidden')) return;
    var bar = ownView.querySelector('.sub-tabs');
    if (!bar) return;

    if (!bar.dataset.dhmOwnListener) {
      bar.addEventListener('click', function (e) {
        var clicked = e.target.closest('.sub-tab');
        if (clicked && clicked.getAttribute('data-tab') !== 'own-dhm') {
          var panel = document.getElementById('own-dhm');
          if (panel) panel.classList.add('hidden');
        }
      });
      bar.dataset.dhmOwnListener = 'true';
    }

    if (!bar.querySelector('[data-tab="own-dhm"]')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sub-tab dhm-tab-btn';
      btn.setAttribute('data-tab', 'own-dhm');
      btn.textContent = '🌟 365-Day Mission Control';
      btn.onclick = function () { openOwnerDhmPanel(btn, bar); };
      bar.appendChild(btn);
    }

    if (!document.getElementById('own-dhm')) {
      var div = document.createElement('div');
      div.id = 'own-dhm';
      div.className = 'hidden';
      ownView.appendChild(div);
    }
  }

  async function loadOwnerDhmControl() {
    var box = document.getElementById('own-dhm');
    if (!box) return;
    box.innerHTML = '<div class="card" style="text-align:center; padding:24px;">⏳ Loading 365-Day Mission Control Panel...</div>';

    try {
      var results = await Promise.all([
        sb.rpc('dhm_owner_get_overview', { p_owner_uid: OWNER_UID, p_owner_pass: OWNER_PASS }),
        sb.rpc('dhm_owner_list_content', { p_owner_uid: OWNER_UID, p_owner_pass: OWNER_PASS, p_class_level: 0, p_status: 'ALL' }),
        resolveOwnerGeminiKey()
      ]);
      var ovRes = results[0];
      var listRes = results[1];
      var foundKey = results[2];
      if (ovRes.error) throw ovRes.error;
      if (listRes.error) throw listRes.error;
      if (!ovRes.data || !ovRes.data.ok) throw new Error((ovRes.data && ovRes.data.error) || 'Failed to load owner overview');

      ownerDhmOverview = ovRes.data;
      ownerDhmItems = (listRes.data && listRes.data.items) || [];
      renderOwnerDhmControl(foundKey);
    } catch (err) {
      box.innerHTML = '<div class="card"><p>⚠️ Error: ' + esc(err.message) + '</p></div>';
    }
  }

  function renderOwnerDhmControl(savedKey) {
    var box = document.getElementById('own-dhm');
    var ov = ownerDhmOverview;
    if (!box || !ov) return;

    var s = ov.settings || {};
    var stats = ov.class_stats || [];
    var alerts = ov.alerts || [];
    var logs = ov.audit_logs || [];
    var diffMap = s.class_difficulty || { '6': 1, '7': 2, '8': 3, '9': 4, '10': 5 };

    var classRows = stats.map(function (c) {
      return (
        '<tr>' +
          '<td><strong>Class ' + c.class_level + '</strong></td>' +
          '<td><strong>' + c.published + '</strong> published / ' + c.paused + ' paused</td>' +
          '<td>' + c.formats + ' distinct formats</td>' +
          '<td>' + c.days_covered + ' days</td>' +
          '<td>' + c.students + '</td>' +
          '<td>' + c.attempts + ' (' + c.avg_pct + '%)</td>' +
        '</tr>'
      );
    }).join('');

    var alertsHtml = alerts.length
      ? alerts.map(function (al) {
          return (
            '<div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:10px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">' +
              '<span>⚠️ <strong>Class ' + esc(al.class_level) + ':</strong> ' + esc(al.message) + '</span>' +
              '<button type="button" class="btn btn-outline" style="padding:4px 10px; font-size:0.78rem;" onclick="DHM_DASH.resolveOwnerAlert(' + al.alert_id + ')">✓ Resolve</button>' +
            '</div>'
          );
        }).join('')
      : '<p style="font-size:0.84rem; color:#15803d;">✅ No low-content or duplicate alerts active.</p>';

    var contentRows = ownerDhmItems.map(function (it) {
      return (
        '<tr>' +
          '<td>Class ' + it.class_level + '</td>' +
          '<td><span class="badge badge-blue">' + esc(it.activity_type) + '</span><br><small>' + esc(it.skill_domain) + ' • Diff ' + it.difficulty + '</small></td>' +
          '<td class="hindi"><strong>' + esc(it.title_hi) + '</strong></td>' +
          '<td><span class="badge ' + (it.status === 'published' ? '' : 'badge-amber') + '">' + esc(it.status) + '</span></td>' +
          '<td style="display:flex; gap:6px; flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-outline" style="padding:4px 8px; font-size:0.76rem;" onclick="DHM_DASH.previewOwnerItem(\'' + esc(it.item_id) + '\')">👁️ Preview</button>' +
            (it.status === 'published'
              ? '<button type="button" class="btn btn-outline" style="padding:4px 8px; font-size:0.76rem;" onclick="DHM_DASH.setItemStatus(\'' + esc(it.item_id) + '\',\'pause\')">⏸️ Pause</button>'
              : '<button type="button" class="btn btn-primary" style="padding:4px 8px; font-size:0.76rem;" onclick="DHM_DASH.setItemStatus(\'' + esc(it.item_id) + '\',\'publish\')">▶️ Publish</button>') +
          '</td>' +
        '</tr>'
      );
    }).join('');

    var logsHtml = logs.slice(0, 10).map(function (lg) {
      return '<tr><td>' + new Date(lg.created_at).toLocaleString() + '</td><td>' + esc(lg.actor_role) + ' (' + esc(lg.actor_uid) + ')</td><td><strong>' + esc(lg.action) + '</strong></td><td><small>' + esc(JSON.stringify(lg.details)) + '</small></td></tr>';
    }).join('');

    box.innerHTML =
      '<div class="card">' +
        '<h3 style="margin-bottom:8px;">📊 365-Day Content Bank & Class-Wise Status (Classes 6–10)</h3>' +
        alertsHtml +
        '<div class="table-wrap" style="margin-top:10px;">' +
          '<table>' +
            '<thead><tr><th>Class</th><th>Unique Questions</th><th>Formats</th><th>Days Covered</th><th>Students</th><th>Attempts & Avg</th></tr></thead>' +
            '<tbody>' + classRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="card" style="border-left:5px solid #4f46e5; background:linear-gradient(135deg, #eef2ff 0%, #f0fdf4 100%);">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">' +
          '<div>' +
            '<span class="badge badge-purple">⚡ Fast 365-Day Bank Builder</span>' +
            '<h3 style="margin-top:4px; color:#1e1b4b;">🤖 AI Batch Generator & NotebookLM / CSV Bulk Importer</h3>' +
            '<p style="font-size:0.84rem; color:#334155;">Generate 5–25 unique SCERT questions with AI or paste NotebookLM pipe-separated (<code>|</code>) rows. Duplicate hashes are automatically filtered before publishing.</p>' +
          '</div>' +
          '<button type="button" class="btn btn-outline" onclick="DHM_DASH.copyNotebookPromptForDhm()">📋 Copy Prompt for NotebookLM</button>' +
        '</div>' +

        '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; background:#fffbeb; border:1px solid #fcd34d; border-radius:10px; padding:8px 12px; margin-bottom:12px;">' +
          '<span style="font-size:0.82rem; font-weight:700; color:#92400e;">🔑 Gemini API Key (AQ... / AIza...):</span>' +
          '<input type="password" id="dhmInlineApiKey" value="' + esc(savedKey || '') + '" placeholder="Paste AQ... or AIza... key here" style="margin:0; flex:1; min-width:210px; padding:7px 10px;" />' +
          '<button type="button" class="btn btn-secondary" style="padding:7px 12px; font-size:0.82rem;" onclick="DHM_DASH.saveDhmInlineApiKey()">💾 Save Key</button>' +
        '</div>' +

        '<div class="grid-4">' +
          '<div><label>Target Class</label><select id="dhmBulkCls"><option value="6">Class 6</option><option value="7">Class 7</option><option value="8" selected>Class 8</option><option value="9">Class 9</option><option value="10">Class 10 (SSC)</option></select></div>' +
          '<div><label>Skill Domain</label><select id="dhmBulkDom"><option value="vocab">Vocabulary</option><option value="matra">Matra & Spelling</option><option value="grammar" selected>Grammar</option><option value="listening">Listening</option><option value="reading">Reading</option><option value="writing">Writing</option><option value="speaking">Speaking</option><option value="literature">Literature</option></select></div>' +
          '<div><label>Activity Format</label><select id="dhmBulkType"><option value="vocab_challenge">Vocabulary Challenge</option><option value="matra_mission">Matra Mission</option><option value="fill_blanks">Fill in the Blanks</option><option value="grammar_sandhi_samas">Grammar Puzzle</option><option value="translation_te_hi">Telugu to Hindi</option><option value="translation_hi_te">Hindi to Telugu</option><option value="find_the_error">Find the Error</option><option value="idiom_proverb">Idiom / Proverb</option><option value="literature_pulse">Literature / Poet</option><option value="word_puzzle_riddle">Hindi Riddle</option><option value="editing_proofread">SSC Editing</option></select></div>' +
          '<div><label>Difficulty & Pool</label><div style="display:flex; gap:6px;"><input type="number" id="dhmBulkDiff" min="1" max="5" value="3" title="Difficulty 1-5" style="width:65px;" /><select id="dhmBulkBackup"><option value="false">Standard</option><option value="true">Backup</option></select></div></div>' +
        '</div>' +

        '<div class="grid-3" style="align-items:end; background:#ffffff; padding:12px; border-radius:12px; border:1px solid #c7d2fe; margin-bottom:12px;">' +
          '<div>' +
            '<label>SCERT Topic / Chapter for AI</label>' +
            '<input id="dhmAiBatchTopic" class="hindi" placeholder="e.g. क्रिया विशेषण, संज्ञा के भेद, ईदगाह, संधि-विच्छेद..." style="margin:0;" />' +
          '</div>' +
          '<div>' +
            '<label>Batch Size</label>' +
            '<select id="dhmAiBatchCount" style="margin:0;"><option value="5">5 Questions</option><option value="10" selected>10 Questions</option><option value="15">15 Questions</option><option value="20">20 Questions</option><option value="25">25 Questions</option></select>' +
          '</div>' +
          '<div>' +
            '<button type="button" id="dhmAiBatchBtn" class="btn btn-ai" style="width:100%;" onclick="DHM_DASH.generateAiBatch()">✨ Generate Batch with AI</button>' +
          '</div>' +
        '</div>' +

        '<label>Bulk Lines (Format: <code>Hindi Question | Option A | Option B | Option C | Option D | Correct Letter (A/B/C/D) | Telugu Explanation</code>)</label>' +
        '<textarea id="dhmBulkTextarea" class="hindi" rows="6" placeholder="सूर्य का पर्यायवाची शब्द कौन-सा है? | रवि | शशि | जल | पवन | A | सूर्य అంటే సూర్యుడు, దానికి పర్యాయపదం रवि."></textarea>' +

        '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-outline" onclick="DHM_DASH.previewBulkLines()">👁️ Validate & Preview Rows</button>' +
          '<button type="button" id="dhmBulkPublishBtn" class="btn btn-primary" onclick="DHM_DASH.publishBulkBatch()">🚀 Publish Validated Batch to 365-Day Bank</button>' +
        '</div>' +
        '<div id="dhmBulkPreviewArea" style="margin-top:12px;"></div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 style="margin-bottom:10px;">⚙️ Academic Year, Holidays, Exams & Scheduler Settings</h3>' +
        '<div class="grid-3">' +
          '<div><label>Academic Year</label><input id="dhmSetYear" value="' + esc(s.academic_year || '2026-2027') + '" /></div>' +
          '<div><label>Start Date</label><input type="date" id="dhmSetStart" value="' + esc(s.start_date || '2026-06-01') + '" /></div>' +
          '<div><label>End Date</label><input type="date" id="dhmSetEnd" value="' + esc(s.end_date || '2027-05-31') + '" /></div>' +
          '<div><label>Daily Publish Time (IST)</label><input type="time" id="dhmSetTime" value="' + esc(String(s.publish_time_ist || '05:00:00').slice(0, 5)) + '" /></div>' +
          '<div><label>Activity Timer (Minutes)</label><input type="number" id="dhmSetMins" min="1" max="30" value="' + Math.round((Number(s.activity_duration_sec) || 300) / 60) + '" /></div>' +
          '<div><label>Sunday Missions</label><select id="dhmSetSundays"><option value="false"' + (!s.include_sundays ? ' selected' : '') + '>Rest Day (Sundays Off)</option><option value="true"' + (s.include_sundays ? ' selected' : '') + '>Include Sundays</option></select></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div><label>Holiday Dates (Comma-separated YYYY-MM-DD)</label><input id="dhmSetHolidays" value="' + esc((s.holidays || []).join(', ')) + '" placeholder="2026-08-15, 2026-10-02, 2027-01-26" /></div>' +
          '<div><label>Exam Period Mode</label><select id="dhmSetExamMode"><option value="pause"' + (s.exam_mode !== 'light' ? ' selected' : '') + '>Pause Daily Missions During Exams</option><option value="light"' + (s.exam_mode === 'light' ? ' selected' : '') + '>Continue Light Practice</option></select></div>' +
        '</div>' +
        '<label>Exam Periods JSON (e.g. [{"name":"SA-1 Exams","start":"2026-10-20","end":"2026-10-30"}])</label>' +
        '<input id="dhmSetExams" value="' + esc(JSON.stringify(s.exam_periods || [])) + '" />' +
        '<div class="grid-4" style="margin-bottom:10px;">' +
          [6, 7, 8, 9, 10].map(function (c) {
            return '<div><label>Class ' + c + ' Difficulty (1-5)</label><input type="number" min="1" max="5" id="dhmDiff' + c + '" value="' + (diffMap[String(c)] || (c - 5)) + '" /></div>';
          }).join('') +
        '</div>' +
        '<div style="display:flex; gap:10px; flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-primary" onclick="DHM_DASH.saveOwnerSettings()">💾 Save Scheduler Settings</button>' +
          '<button type="button" class="btn btn-accent" onclick="DHM_DASH.promoteNewAcademicYear()">🎓 Promote Students to Next Academic Year</button>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 style="margin-bottom:8px;">➕ Add Single Unique Question</h3>' +
        '<div class="grid-4">' +
          '<div><label>Class</label><select id="dhmNewCls"><option value="6">Class 6</option><option value="7">Class 7</option><option value="8">Class 8</option><option value="9">Class 9</option><option value="10">Class 10</option></select></div>' +
          '<div><label>Skill Domain</label><select id="dhmNewDom"><option value="vocab">Vocabulary</option><option value="matra">Matra & Spelling</option><option value="grammar">Grammar</option><option value="listening">Listening</option><option value="reading">Reading</option><option value="writing">Writing</option><option value="speaking">Speaking</option><option value="literature">Literature</option></select></div>' +
          '<div><label>Activity Type</label><select id="dhmNewType"><option value="vocab_challenge">Vocabulary Challenge</option><option value="matra_mission">Matra Mission</option><option value="fill_blanks">Fill in the Blanks</option><option value="translation_te_hi">Telugu to Hindi</option><option value="translation_hi_te">Hindi to Telugu</option><option value="find_the_error">Find the Error</option><option value="idiom_proverb">Idiom / Proverb</option><option value="word_puzzle_riddle">Hindi Riddle</option></select></div>' +
          '<div><label>Difficulty (1-5)</label><input type="number" id="dhmNewDiff" min="1" max="5" value="2" /></div>' +
        '</div>' +
        '<div class="grid-2">' +
          '<div><label>Hindi Title</label><input id="dhmNewTitle" class="hindi" placeholder="e.g. पर्यायवाची शब्द अभ्यास" /></div>' +
          '<div><label>Telugu Instruction</label><input id="dhmNewTe" placeholder="e.g. సరైన పర్యాయపదాన్ని ఎంచుకోండి." /></div>' +
        '</div>' +
        '<label>Hindi Question Prompt</label>' +
        '<input id="dhmNewPrompt" class="hindi" placeholder="e.g. \'सूर्य\' का सही पर्यायवाची शब्द चुनें:" />' +
        '<div class="grid-4">' +
          '<div><label>Option 1 (Correct Answer)</label><input id="dhmNewOpt1" class="hindi" placeholder="रवि" /></div>' +
          '<div><label>Option 2</label><input id="dhmNewOpt2" class="hindi" placeholder="शशि" /></div>' +
          '<div><label>Option 3</label><input id="dhmNewOpt3" class="hindi" placeholder="जल" /></div>' +
          '<div><label>Option 4</label><input id="dhmNewOpt4" class="hindi" placeholder="पवन" /></div>' +
        '</div>' +
        '<label>Telugu Explanation (Shown After Answering)</label>' +
        '<input id="dhmNewExp" placeholder="e.g. सूर्य అంటే సూర్యుడు, దానికి పర్యాయపదం रवि." />' +
        '<button type="button" class="btn btn-primary" onclick="DHM_DASH.createOwnerContentItem()">✅ Validate Uniqueness & Publish</button>' +
      '</div>' +

      '<div class="card">' +
        '<h3 style="margin-bottom:10px;">📚 Content Bank Items (Preview / Approve / Pause)</h3>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Class</th><th>Format & Skill</th><th>Title</th><th>Status</th><th>Actions</th></tr></thead>' +
            '<tbody>' + contentRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<h3 style="margin-bottom:10px;">🛡️ System Audit Logs</h3>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Details</th></tr></thead>' +
            '<tbody>' + (logsHtml || '<tr><td colspan="4">No audit events recorded yet.</td></tr>') + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  function copyNotebookPromptForDhm() {
    var clsEl = document.getElementById('dhmBulkCls');
    var topEl = document.getElementById('dhmAiBatchTopic');
    var cntEl = document.getElementById('dhmAiBatchCount');
    var cls = (clsEl && clsEl.value) || '8';
    var topic = (topEl && topEl.value.trim()) || 'SCERT Hindi Textbook Chapter / Grammar';
    var cnt = (cntEl && cntEl.value) || '10';
    var promptTxt =
      'Generate ' + cnt + ' unique, age-appropriate Hindi multiple-choice questions for Class ' + cls +
      ' (Telangana/Andhra Pradesh SCERT level) on the topic: "' + topic + '".\n' +
      'Output ONLY pipe-separated lines with NO numbering, NO markdown, and NO extra text.\n' +
      'Use this exact 7-column format per line:\n' +
      'Hindi Question | Option A | Option B | Option C | Option D | Correct Letter (A/B/C/D) | Short Telugu Explanation\n' +
      'Example:\n' +
      'सूर्य का पर्यायवाची शब्द कौन-सा है? | रवि | शशि | जल | पवन | A | सूर्य అంటే సూర్యుడు, దానికి పర్యాయపదం रवि.';

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(promptTxt).then(function () {
        toast('📋 NotebookLM prompt copied! Paste it into NotebookLM.');
      });
    } else {
      document.getElementById('dhmBulkTextarea').value = promptTxt;
      toast('Prompt placed in box below — copy and paste into NotebookLM.');
    }
  }

  async function callGeminiDirectWithKey(apiKey, promptText) {
    var cleanKey = String(apiKey || '').trim();
    var models = ['gemini-3.5-flash-lite', 'gemini-2.0-flash'];
    var lastErr = 'Gemini API request failed';
    for (var m = 0; m < models.length; m++) {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + models[m] + ':generateContent';
      var resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': cleanKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }]
        })
      });
      var j = await resp.json();
      if (resp.ok) {
        var txt = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0].text) || '';
        if (txt) return txt;
      } else {
        lastErr = (j.error && j.error.message) || lastErr;
      }
    }
    throw new Error(lastErr);
  }

  async function generateAiBatch() {
    var topEl = document.getElementById('dhmAiBatchTopic');
    var topic = topEl ? topEl.value.trim() : '';
    if (!topic) {
      toast('Please enter a Hindi topic or chapter name first.');
      return;
    }
    var cls = (document.getElementById('dhmBulkCls') && document.getElementById('dhmBulkCls').value) || '8';
    var cnt = (document.getElementById('dhmAiBatchCount') && document.getElementById('dhmAiBatchCount').value) || '10';
    var btn = document.getElementById('dhmAiBatchBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Generating ' + cnt + ' Qs...'; }

    var inlineKeyEl = document.getElementById('dhmInlineApiKey');
    var apiKey = (inlineKeyEl && inlineKeyEl.value.trim()) || (await resolveOwnerGeminiKey());
    if (apiKey) localStorage.setItem(DHM_KEY_STORAGE, apiKey);

    var fullPrompt =
      'Create ' + cnt + ' unique, grammatically accurate Hindi MCQ questions for Class ' + cls +
      ' (Telangana & Andhra Pradesh SCERT curriculum) on the topic: "' + topic + '".\n' +
      'Return ONLY pipe-separated lines with NO numbering and NO markdown:\n' +
      'Hindi Question | Option A | Option B | Option C | Option D | Correct Letter (A/B/C/D) | Short Telugu Explanation';

    try {
      var rawText = '';
      if (apiKey) {
        rawText = await callGeminiDirectWithKey(apiKey, fullPrompt);
      } else if (typeof window.callGeminiBackend === 'function') {
        rawText = await window.callGeminiBackend({
          action: 'generate_quiz',
          topic: topic + ' (Class ' + cls + ' SCERT. Format: Hindi Question | Option A | Option B | Option C | Option D | Correct Letter A/B/C/D | Short Telugu Explanation)',
          className: 'Class ' + cls,
          count: cnt
        });
      } else {
        throw new Error('Paste your Gemini API key (AQ... or AIza...) in the yellow box above and click Save Key.');
      }

      var cleaned = String(rawText || '').replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();
      if (!cleaned) throw new Error('Empty response from AI');
      document.getElementById('dhmBulkTextarea').value = cleaned;
      previewBulkLines();
      toast('✨ AI batch generated! Review preview below and click Publish.');
    } catch (err) {
      toast('⚠️ ' + err.message);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '✨ Generate Batch with AI'; }
    }
  }

  function parseBulkLinesFromTextarea() {
    var ta = document.getElementById('dhmBulkTextarea');
    var raw = ta ? ta.value.trim() : '';
    var cls = parseInt((document.getElementById('dhmBulkCls') && document.getElementById('dhmBulkCls').value) || '8', 10);
    var dom = (document.getElementById('dhmBulkDom') && document.getElementById('dhmBulkDom').value) || 'vocab';
    var actType = (document.getElementById('dhmBulkType') && document.getElementById('dhmBulkType').value) || 'vocab_challenge';
    var diff = parseInt((document.getElementById('dhmBulkDiff') && document.getElementById('dhmBulkDiff').value) || '2', 10) || 2;
    var isBackup = (document.getElementById('dhmBulkBackup') && document.getElementById('dhmBulkBackup').value) === 'true';
    var topEl = document.getElementById('dhmAiBatchTopic');
    var topicHint = topEl ? topEl.value.trim() : '';

    var letterMap = { A: 0, B: 1, C: 2, D: 3 };
    var lines = raw.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
    var valid = [];
    var errors = [];

    lines.forEach(function (line, idx) {
      var cleanLine = line.replace(/^\d+[\).\-\s]+/, '');
      var cols = cleanLine.split('|').map(function (c) { return c.trim(); });
      if (cols.length < 6) {
        errors.push('Line ' + (idx + 1) + ': Needs at least 6 pipe-separated parts.');
        return;
      }
      var promptHi = cols[0];
      var opts = [cols[1], cols[2], cols[3], cols[4]].filter(Boolean);
      var ansToken = (cols[5] || '').toUpperCase().replace(/[^A-D]/g, '');
      var ansIdx = letterMap[ansToken];
      if (!promptHi || opts.length < 4 || ansIdx === undefined) {
        errors.push('Line ' + (idx + 1) + ': Invalid options or answer letter (' + esc(cols[5]) + ').');
        return;
      }
      var correctText = opts[ansIdx];
      var expTe = cols[6] || ('సరైన సమాధానం: ' + correctText);
      var titleHi = topicHint ? (topicHint + ' — ' + promptHi.slice(0, 32)) : promptHi.slice(0, 48);

      valid.push({
        class_level: cls,
        activity_type: actType,
        skill_domain: dom,
        difficulty: diff,
        is_backup: isBackup,
        title_hi: titleHi,
        instruction_te: 'సరైన సమాధానాన్ని ఎంచుకోండి (Choose the correct answer).',
        payload: { prompt_hi: promptHi, options: opts, speak: promptHi },
        answer_key: { correct: correctText, explanation_te: expTe }
      });
    });

    return { valid: valid, errors: errors };
  }

  function previewBulkLines() {
    var mount = document.getElementById('dhmBulkPreviewArea');
    if (!mount) return;
    var res = parseBulkLinesFromTextarea();

    var errHtml = res.errors.length
      ? '<div style="background:#fef2f2; border:1px solid #fca5a5; border-radius:10px; padding:10px; margin-bottom:10px; font-size:0.82rem; color:#991b1b;">' +
          '<strong>⚠️ Skipped Lines (' + res.errors.length + '):</strong><br>' + res.errors.slice(0, 5).map(esc).join('<br>') +
        '</div>'
      : '';

    var prevRows = res.valid.slice(0, 15).map(function (it, i) {
      return '<tr><td>' + (i + 1) + '</td><td class="hindi">' + esc(it.payload.prompt_hi) + '</td><td class="hindi"><strong>' + esc(it.answer_key.correct) + '</strong></td><td>' + esc(it.answer_key.explanation_te) + '</td></tr>';
    }).join('');

    mount.innerHTML = errHtml + (res.valid.length
      ? '<div style="background:#ffffff; border:1.5px solid #86efac; border-radius:12px; padding:12px;">' +
          '<div style="font-weight:700; color:#166534; margin-bottom:8px;">✅ Ready to Publish: ' + res.valid.length + ' valid unique-format questions for Class ' + res.valid[0].class_level + '</div>' +
          '<div class="table-wrap"><table><thead><tr><th>#</th><th>Hindi Question</th><th>Correct Answer</th><th>Telugu Explanation</th></tr></thead><tbody>' + prevRows + '</tbody></table></div>' +
        '</div>'
      : '<p style="font-size:0.84rem; color:#64748b;">No valid rows parsed yet. Check the pipe (<code>|</code>) format above.</p>');
  }

  async function publishBulkBatch() {
    var res = parseBulkLinesFromTextarea();
    if (!res.valid.length) {
      toast('Please generate or paste at least 1 valid question line first.');
      return;
    }

    var btn = document.getElementById('dhmBulkPublishBtn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Checking Duplicates & Publishing...'; }

    try {
      var rpcRes = await sb.rpc('dhm_owner_bulk_import', {
        p_owner_uid: OWNER_UID,
        p_owner_pass: OWNER_PASS,
        p_items: res.valid
      });
      if (rpcRes.error) throw rpcRes.error;
      if (!rpcRes.data || !rpcRes.data.ok) throw new Error((rpcRes.data && rpcRes.data.error) || 'Bulk import failed');

      toast('✅ Added ' + rpcRes.data.inserted + ' new questions! (' + rpcRes.data.duplicates_skipped + ' duplicates skipped)');
      document.getElementById('dhmBulkTextarea').value = '';
      loadOwnerDhmControl();
    } catch (err) {
      toast('⚠️ ' + err.message);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '🚀 Publish Validated Batch to 365-Day Bank'; }
    }
  }

  async function saveOwnerSettings() {
    try {
      var holidays = document.getElementById('dhmSetHolidays').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var exams = [];
      try { exams = JSON.parse(document.getElementById('dhmSetExams').value || '[]'); } catch (e) { throw new Error('Invalid Exam Periods JSON format'); }
      var diffObj = {};
      [6, 7, 8, 9, 10].forEach(function (c) {
        diffObj[String(c)] = parseInt(document.getElementById('dhmDiff' + c).value, 10) || (c - 5);
      });

      var rpcRes = await sb.rpc('dhm_owner_update_settings', {
        p_owner_uid: OWNER_UID,
        p_owner_pass: OWNER_PASS,
        p_academic_year: document.getElementById('dhmSetYear').value.trim(),
        p_start_date: document.getElementById('dhmSetStart').value,
        p_end_date: document.getElementById('dhmSetEnd').value,
        p_publish_time: document.getElementById('dhmSetTime').value + ':00',
        p_duration_sec: (parseInt(document.getElementById('dhmSetMins').value, 10) || 5) * 60,
        p_include_sundays: document.getElementById('dhmSetSundays').value === 'true',
        p_exam_mode: document.getElementById('dhmSetExamMode').value,
        p_holidays: holidays,
        p_exam_periods: exams,
        p_class_difficulty: diffObj
      });
      if (rpcRes.error) throw rpcRes.error;
      if (!rpcRes.data || !rpcRes.data.ok) throw new Error((rpcRes.data && rpcRes.data.error) || 'Failed to save settings');
      toast('✅ 365-Day Scheduler Settings Saved!');
      loadOwnerDhmControl();
    } catch (err) {
      toast('⚠️ ' + err.message);
    }
  }

  async function promoteNewAcademicYear() {
    var newYr = prompt('Enter New Academic Year (e.g. 2027-2028):', '2027-2028');
    if (!newYr) return;
    var startDt = prompt('Enter Start Date (YYYY-MM-DD):', '2027-06-01');
    var endDt = prompt('Enter End Date (YYYY-MM-DD):', '2028-05-31');
    if (!startDt || !endDt) return;

    try {
      var rpcRes = await sb.rpc('dhm_owner_promote_academic_year', {
        p_owner_uid: OWNER_UID,
        p_owner_pass: OWNER_PASS,
        p_new_academic_year: newYr.trim(),
        p_new_start_date: startDt.trim(),
        p_new_end_date: endDt.trim()
      });
      if (rpcRes.error) throw rpcRes.error;
      if (!rpcRes.data || !rpcRes.data.ok) throw new Error((rpcRes.data && rpcRes.data.error) || 'Promotion failed');
      toast('🎓 Promoted ' + rpcRes.data.promoted + ' students & graduated ' + rpcRes.data.graduated + ' Class 10 students!');
      loadOwnerDhmControl();
    } catch (err) {
      toast('⚠️ ' + err.message);
    }
  }

  async function createOwnerContentItem() {
    var opt1 = document.getElementById('dhmNewOpt1').value.trim();
    var opts = [
      opt1,
      document.getElementById('dhmNewOpt2').value.trim(),
      document.getElementById('dhmNewOpt3').value.trim(),
      document.getElementById('dhmNewOpt4').value.trim()
    ].filter(Boolean);

    var promptHi = document.getElementById('dhmNewPrompt').value.trim();
    var newItem = {
      class_level: parseInt(document.getElementById('dhmNewCls').value, 10),
      skill_domain: document.getElementById('dhmNewDom').value,
      activity_type: document.getElementById('dhmNewType').value,
      difficulty: parseInt(document.getElementById('dhmNewDiff').value, 10) || 2,
      title_hi: document.getElementById('dhmNewTitle').value.trim(),
      instruction_te: document.getElementById('dhmNewTe').value.trim(),
      payload: { prompt_hi: promptHi, options: opts.sort(function () { return Math.random() - 0.5; }), speak: promptHi },
      answer_key: { correct: opt1, explanation_te: document.getElementById('dhmNewExp').value.trim() }
    };

    try {
      var rpcRes = await sb.rpc('dhm_owner_manage_content', {
        p_owner_uid: OWNER_UID,
        p_owner_pass: OWNER_PASS,
        p_action: 'create',
        p_new_item: newItem
      });
      if (rpcRes.error) throw rpcRes.error;
      if (!rpcRes.data || !rpcRes.data.ok) throw new Error((rpcRes.data && rpcRes.data.error) || 'Failed to add question');
      toast('✅ Unique question validated & published!');
      ['dhmNewTitle', 'dhmNewTe', 'dhmNewPrompt', 'dhmNewOpt1', 'dhmNewOpt2', 'dhmNewOpt3', 'dhmNewOpt4', 'dhmNewExp'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      loadOwnerDhmControl();
    } catch (err) {
      toast('⚠️ ' + err.message);
    }
  }

  async function setItemStatus(itemId, action) {
    try {
      var rpcRes = await sb.rpc('dhm_owner_manage_content', {
        p_owner_uid: OWNER_UID,
        p_owner_pass: OWNER_PASS,
        p_action: action,
        p_item_id: itemId
      });
      if (rpcRes.error) throw rpcRes.error;
      toast('✅ Activity ' + action + 'd!');
      loadOwnerDhmControl();
    } catch (err) {
      toast('⚠️ ' + err.message);
    }
  }

  async function resolveOwnerAlert(alertId) {
    await sb.rpc('dhm_owner_manage_content', {
      p_owner_uid: OWNER_UID,
      p_owner_pass: OWNER_PASS,
      p_action: 'resolve_alert',
      p_new_item: { alert_id: alertId }
    });
    loadOwnerDhmControl();
  }

  function previewOwnerItem(itemId) {
    var it = ownerDhmItems.find(function (x) { return x.item_id === itemId; });
    if (!it) return;
    document.getElementById('modalTitle').textContent = '👁️ Class ' + it.class_level + ' • ' + it.title_hi;
    document.getElementById('modalBody').innerHTML =
      '<div class="dhm-prompt-box">' +
        '<div class="dhm-prompt-hi">' + esc((it.payload && it.payload.prompt_hi) || it.title_hi) + '</div>' +
        '<div class="dhm-hint-te">💡 ' + esc(it.instruction_te) + '</div>' +
      '</div>' +
      '<pre style="background:#f8fafc; padding:12px; border-radius:10px; overflow:auto; font-size:0.82rem;">' +
        esc(JSON.stringify({ payload: it.payload, answer_key: it.answer_key }, null, 2)) +
      '</pre>';
    document.getElementById('viewerModal').classList.remove('hidden');
  }

  function startDashboardWatchers() {
    ensureTeacherTabInjected();
    ensureOwnerTabInjected();
    setInterval(function () {
      ensureTeacherTabInjected();
      ensureOwnerTabInjected();
    }, 800);
  }

  window.DHM_DASH = {
    loadStudentInsightsPanel: loadStudentInsightsPanel,
    startFreshWeakPractice: startFreshWeakPractice,
    startRemedialById: startRemedialById,
    renderTeacherDhm: renderTeacherDhmDashboard,
    assignTeacherRemedial: assignTeacherRemedial,
    saveDhmInlineApiKey: saveDhmInlineApiKey,
    copyNotebookPromptForDhm: copyNotebookPromptForDhm,
    generateAiBatch: generateAiBatch,
    previewBulkLines: previewBulkLines,
    publishBulkBatch: publishBulkBatch,
    saveOwnerSettings: saveOwnerSettings,
    promoteNewAcademicYear: promoteNewAcademicYear,
    createOwnerContentItem: createOwnerContentItem,
    setItemStatus: setItemStatus,
    resolveOwnerAlert: resolveOwnerAlert,
    previewOwnerItem: previewOwnerItem
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startDashboardWatchers);
  } else {
    startDashboardWatchers();
  }
})();
// === END OF FILE ===

// HM / Admin helper: assign a teacher to (udise_code, class, section, subject)
window.assignTeacherSubject = async function assignTeacherSubject({
  udiseCode,
  schoolName,
  teacherId,
  teacherName,
  className,
  section = "A",
  subject,
  isPrimary = true,
  assignedByRole = "hm"
}) {
  const client = window.supabaseClient || window.sb || null;
  const cleanUdise = String(udiseCode || "").replace(/\D/g, "").trim();
  const cleanSubject = String(subject || "hindi").trim().toLowerCase();

  if (!cleanUdise || !teacherId || !className || !cleanSubject) {
    return { ok: false, error: "UDISE code, teacher, class, and subject are required." };
  }

  const row = {
    udise_code: cleanUdise,
    school_name: schoolName || null,
    teacher_id: Number(teacherId),
    class_name: String(className).trim(),
    section: String(section || "A").trim().toUpperCase(),
    subject: cleanSubject,
    is_primary: Boolean(isPrimary),
    assigned_by_role: String(assignedByRole || "hm").toLowerCase()
  };
  if (teacherName) row.teacher_name = String(teacherName).trim();

  if (!client || typeof client.from !== "function") {
    return { ok: false, error: "Supabase client not found on window." };
  }

  const { data, error } = await client
    .from("teacher_assignments")
    .upsert([row], {
      onConflict: "udise_code,teacher_id,class_name,section,subject"
    })
    .select();

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, data };
};

// Render a tap-friendly HM Teacher Assignment panel using Teacher Full Name
// with MULTI-select pills for Classes, Sections, and Subjects
window.renderHmAssignmentPanel = function renderHmAssignmentPanel(containerId = "savy-hm-assign-panel", defaults = {}) {
  const host = document.getElementById(containerId);
  if (!host) return;

  const classes = ["6", "7", "8", "9", "10"];
  const sections = ["A", "B", "C", "D", "E"];
  const subjects = Array.isArray(window.APP_SUBJECTS) && window.APP_SUBJECTS.length
    ? window.APP_SUBJECTS
    : [{ id: "hindi", label: "Hindi", icon: "🇮🇳" }];

  const selClasses = new Set([String(defaults.className || "10")]);
  const selSections = new Set([String(defaults.section || "A").toUpperCase()]);
  const selSubjects = new Set([String(defaults.subject || "hindi").toLowerCase()]);

  let teachersList = [];

  function pillHtml(group, val, label, isOn) {
    const border = isOn ? "2px solid #0f766e" : "1px solid #cbd5e1";
    const bg = isOn ? "#ccfbf1" : "#f8fafc";
    const weight = isOn ? "700" : "500";
    return `<button type="button" data-group="${group}" data-val="${val}"
      style="padding:6px 12px;border-radius:999px;border:${border};background:${bg};font-weight:${weight};font-size:0.85rem;cursor:pointer;color:#0f172a;">
      ${isOn ? "✓ " : ""}${label}
    </button>`;
  }

  function renderPills() {
    const cBox = document.getElementById(`${containerId}-classes`);
    const secBox = document.getElementById(`${containerId}-sections`);
    const subBox = document.getElementById(`${containerId}-subjects`);
    const summary = document.getElementById(`${containerId}-summary`);

    if (cBox) {
      cBox.innerHTML = classes.map((c) => pillHtml("class", c, `Class ${c}`, selClasses.has(c))).join("");
    }
    if (secBox) {
      secBox.innerHTML = sections.map((s) => pillHtml("section", s, s, selSections.has(s))).join("");
    }
    if (subBox) {
      subBox.innerHTML = subjects
        .map((s) => pillHtml("subject", s.id, `${s.icon ? s.icon + " " : ""}${s.label}`, selSubjects.has(s.id)))
        .join("");
    }
    if (summary) {
      const total = selClasses.size * selSections.size * selSubjects.size;
      summary.textContent = `${selClasses.size} class(es) × ${selSections.size} section(s) × ${selSubjects.size} subject(s) = ${total} assignment(s)`;
    }
  }

  async function loadTeachersForUdise(udiseVal) {
    const selectEl = document.getElementById(`${containerId}-teacher-select`);
    const statusEl = document.getElementById(`${containerId}-status`);
    const client = window.supabaseClient || window.sb || null;
    const cleanUdise = String(udiseVal || "").replace(/\D/g, "").trim();

    if (!selectEl) return;
    if (!client || typeof client.from !== "function" || !cleanUdise) return;

    try {
      const { data, error } = await client
        .from("teachers")
        .select("*")
        .eq("udise_code", cleanUdise)
        .limit(200);

      if (error || !Array.isArray(data) || !data.length) {
        teachersList = [];
        return;
      }

      teachersList = data.map((t, idx) => {
        const fullName =
          t.full_name || t.teacher_name || t.name || t.display_name || `Teacher #${t.id || idx + 1}`;
        const numericId = Number(t.id || t.teacher_id || idx + 1);
        return { id: numericId, fullName: String(fullName).trim() };
      });

      teachersList.sort((a, b) => a.fullName.localeCompare(b.fullName));
      selectEl.innerHTML =
        `<option value="">-- Select Teacher Full Name --</option>` +
        teachersList
          .map((t) => `<option value="${t.id}" data-name="${t.fullName.replace(/"/g, "&quot;")}">${t.fullName}</option>`)
          .join("");

      if (statusEl) {
        statusEl.textContent = `Loaded ${teachersList.length} teacher(s) for UDISE ${cleanUdise}.`;
        statusEl.style.color = "#0f766e";
      }
    } catch (_) {
      // Keep manual Teacher Full Name input usable if lookup fails
    }
  }

  host.innerHTML = `
    <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:14px;padding:14px;margin:12px 0;max-width:760px;">
      <div style="font-weight:700;font-size:1rem;color:#0f172a;margin-bottom:10px;">
        🏫 Assign Teacher to Multiple Classes, Sections &amp; Subjects
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;">
        <label style="font-size:0.82rem;color:#334155;">
          UDISE Code
          <input id="${containerId}-udise" type="text" inputmode="numeric" placeholder="e.g. 36231101204"
            value="${defaults.udiseCode || ""}"
            style="width:100%;margin-top:4px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;" />
        </label>
        <label style="font-size:0.82rem;color:#334155;">
          School Name (optional)
          <input id="${containerId}-school" type="text" placeholder="School name"
            value="${defaults.schoolName || ""}"
            style="width:100%;margin-top:4px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;" />
        </label>
        <label style="font-size:0.82rem;color:#334155;">
          Teacher Full Name (list or type)
          <select id="${containerId}-teacher-select"
            style="width:100%;margin-top:4px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;">
            <option value="">-- Type full name below or load UDISE --</option>
          </select>
          <input id="${containerId}-teacher-name" type="text" placeholder="e.g. Savyasachi / Udaysree Reddy"
            value="${defaults.teacherName || ""}"
            style="width:100%;margin-top:6px;padding:8px;border:1px solid #cbd5e1;border-radius:8px;" />
        </label>
      </div>

      <div style="margin-bottom:10px;">
        <div style="font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:6px;">
          Classes (tap to select multiple)
        </div>
        <div id="${containerId}-classes" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
      </div>

      <div style="margin-bottom:10px;">
        <div style="font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:6px;">
          Sections (tap to select multiple)
        </div>
        <div id="${containerId}-sections" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
      </div>

      <div style="margin-bottom:12px;">
        <div style="font-size:0.82rem;font-weight:700;color:#334155;margin-bottom:6px;">
          Subjects (tap to select multiple)
        </div>
        <div id="${containerId}-subjects" style="display:flex;flex-wrap:wrap;gap:8px;"></div>
      </div>

      <div id="${containerId}-summary" style="font-size:0.82rem;color:#475569;margin-bottom:10px;"></div>

      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <button id="${containerId}-save" type="button"
          style="padding:9px 18px;border:none;border-radius:8px;background:#0f766e;color:#ffffff;font-weight:700;cursor:pointer;">
          Save Assignments
        </button>
        <span id="${containerId}-status" style="font-size:0.85rem;color:#334155;"></span>
      </div>
    </div>
  `;

  renderPills();

  const udiseInput = document.getElementById(`${containerId}-udise`);
  const selectEl = document.getElementById(`${containerId}-teacher-select`);
  const nameInput = document.getElementById(`${containerId}-teacher-name`);

  if (udiseInput) {
    if (udiseInput.value.trim()) loadTeachersForUdise(udiseInput.value);
    udiseInput.addEventListener("change", () => loadTeachersForUdise(udiseInput.value));
    udiseInput.addEventListener("blur", () => loadTeachersForUdise(udiseInput.value));
  }

  if (selectEl && nameInput) {
    selectEl.addEventListener("change", () => {
      const opt = selectEl.selectedOptions && selectEl.selectedOptions[0];
      const chosenName = opt && opt.dataset ? opt.dataset.name : "";
      if (chosenName) nameInput.value = chosenName;
    });
  }

  host.addEventListener("click", function (e) {
    const pill = e.target.closest("button[data-group]");
    if (!pill) return;
    const group = pill.getAttribute("data-group");
    const val = pill.getAttribute("data-val");
    const targetSet = group === "class" ? selClasses : group === "section" ? selSections : selSubjects;

    if (targetSet.has(val)) {
      if (targetSet.size > 1) targetSet.delete(val);
    } else {
      targetSet.add(val);
    }
    renderPills();
  });

  const btn = document.getElementById(`${containerId}-save`);
  const status = document.getElementById(`${containerId}-status`);
  if (!btn || !status) return;

  btn.addEventListener("click", async function () {
    const udiseCode = udiseInput ? udiseInput.value : "";
    const schoolName = document.getElementById(`${containerId}-school`).value;
    const selectedId = selectEl ? Number(selectEl.value) : 0;
    const typedName = nameInput ? nameInput.value.trim() : "";

    const matched = teachersList.find((t) => t.id === selectedId)
      || teachersList.find((t) => t.fullName.toLowerCase() === typedName.toLowerCase());

    const teacherName = matched ? matched.fullName : typedName;
    const teacherId = matched
      ? matched.id
      : (selectedId || (teacherName
          ? Array.from(teacherName.toLowerCase()).reduce((h, ch) => ((h * 31) + ch.charCodeAt(0)) % 900000, 100000)
          : 0));

    const combos = [];
    selClasses.forEach((cls) => {
      selSections.forEach((sec) => {
        selSubjects.forEach((subj) => {
          combos.push({ className: cls, section: sec, subject: subj });
        });
      });
    });

    if (!udiseCode.trim() || !teacherName || !combos.length) {
      status.textContent = "❌ Enter UDISE Code, Teacher Full Name, and select at least one Class, Section & Subject.";
      status.style.color = "#b91c1c";
      return;
    }

    if (typeof window.assignTeacherSubject !== "function") {
      status.textContent = "❌ Assignment helper not loaded.";
      status.style.color = "#b91c1c";
      return;
    }

    btn.disabled = true;
    status.textContent = `⏳ Saving ${combos.length} assignment(s) for ${teacherName}...`;
    status.style.color = "#334155";

    let saved = 0;
    let firstErr = "";

    for (const c of combos) {
      const res = await window.assignTeacherSubject({
        udiseCode,
        schoolName,
        teacherId,
        teacherName,
        className: c.className,
        section: c.section,
        subject: c.subject,
        isPrimary: true,
        assignedByRole: "hm"
      });
      if (res && res.ok) {
        saved++;
      } else if (!firstErr) {
        firstErr = (res && res.error) || "Could not save assignment.";
      }
    }

    btn.disabled = false;
    if (saved === combos.length) {
      status.textContent = `✅ Assigned ${teacherName} (${saved} slot(s))!`;
      status.style.color = "#047857";
    } else if (saved > 0) {
      status.textContent = `⚠️ Saved ${saved}/${combos.length} for ${teacherName}. Error: ${firstErr}`;
      status.style.color = "#b45309";
    } else {
      status.textContent = `❌ ${firstErr || "Could not save assignments."}`;
      status.style.color = "#b91c1c";
    }
  });
};
