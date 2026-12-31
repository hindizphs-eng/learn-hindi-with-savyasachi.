/* ===== दैनिक हिंदी मिशन (Daily Hindi Mission) - 32 Interactive Activity Renderers ===== */
(function () {
  const TYPE_META = {
    vocab_challenge: { label: '📖 शब्द ज्ञान (Vocabulary)', mode: 'choice' },
    listening_comprehension: { label: '🎧 श्रवण कौशल (Listening)', mode: 'choice' },
    matra_mission: { label: '✍️ मात्रा व वर्तनी (Matra Mission)', mode: 'choice' },
    picture_vocab: { label: '🖼️ चित्र पहचान (Picture Vocab)', mode: 'choice' },
    reading_comprehension: { label: '📚 गद्यांश पठन (Reading)', mode: 'choice' },
    translation_bridge: { label: '🌉 अनुवाद सेतु (Translation)', mode: 'choice' },
    translation_hi_te: { label: '🔄 हिंदी-तेलुगु अनुवाद', mode: 'choice' },
    translation_te_hi: { label: '🔄 तेलुगु-हिंदी अनुवाद', mode: 'choice' },
    find_the_error: { label: '🔍 अशुद्धि पहचान (Find Error)', mode: 'choice' },
    idiom_proverb: { label: '💎 मुहावरे व लोकोक्तियाँ', mode: 'choice' },
    grammar_sandhi_samas: { label: '🧠 व्याकरण पहेली (Grammar)', mode: 'choice' },
    situational_hindi: { label: '🗣️ व्यावहारिक हिंदी (Situational)', mode: 'choice' },
    literature_pulse: { label: '📜 साहित्य व कवि परिचय', mode: 'choice' },
    literature_note: { label: '📝 साहित्य नोट्स व प्रश्न', mode: 'choice' },
    timed_vocab_blitz: { label: '⚡ त्वरित शब्द चुनौती', mode: 'choice' },
    word_puzzle_riddle: { label: '🧩 हिंदी पहेली (Riddle)', mode: 'choice' },
    editing_proofread: { label: '✏️ संपादन अभ्यास (SSC Editing)', mode: 'choice' },

    word_matching: { label: '🔗 सही जोड़ी मिलाओ (Matching)', mode: 'matching' },
    antonym_synonym_match: { label: '🔗 विलोम-पर्याय मिलान', mode: 'matching' },
    conversation_match: { label: '💬 संवाद मिलान (Dialogue Match)', mode: 'matching' },
    akshar_matra_match: { label: '🔤 वर्ण-मात्रा मिलान', mode: 'matching' },

    sentence_builder: { label: '🧱 वाक्य निर्माण (Sentence Builder)', mode: 'tiles' },
    word_formation: { label: '🔤 अक्षर जोड़ो (Word Formation)', mode: 'tiles' },
    story_sequencer: { label: '📖 कहानी क्रम (Story Order)', mode: 'tiles' },
    upsarg_pratyay_builder: { label: '🧩 उपसर्ग-प्रत्यय निर्माण', mode: 'tiles' },
    dialogue_order: { label: '💬 वार्तालाप क्रम (Dialogue Order)', mode: 'tiles' },

    word_classification: { label: '🏷️ शब्द वर्गीकरण (Classification)', mode: 'classify' },
    true_false_stmt: { label: '⚖️ सत्य या असत्य (True / False)', mode: 'classify' },
    story_cloze: { label: '📝 कथा रिक्त स्थान (Story Cloze)', mode: 'classify' },

    memory_recall: { label: '🃏 स्मृति खेल (Memory Flip)', mode: 'memory' },
    pronunciation_studio: { label: '🎙️ उच्चारण अभ्यास (Speaking)', mode: 'speaking' },
    creative_sentence_craft: { label: '✍️ सृजनात्मक लेखन (Creative)', mode: 'writing' },
    letter_writing_frame: { label: '✉️ पत्र व संवाद लेखन', mode: 'writing' }
  };

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  function esc(str) {
    if (typeof window.esc === 'function') return window.esc(str);
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function normAns(v) {
    return String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
  }

  function looksLikeWritingPrompt(text, type) {
    if (type === 'creative_sentence_craft' || type === 'letter_writing_frame') return true;
    const t = String(text || '');
    return /लिखिए|लिखें|नारे|पत्र लिख|संवाद लिख|निबंध/.test(t);
  }

  function normalizeDhmItem(row) {
    const item = row || {};
    const payload = item.payload || {};
    const answerKey = item.answer_key || {};

    if (Array.isArray(payload.items) && payload.items.length > 0) {
      return {
        mode: 'multi',
        title: item.title_hi || '',
        instructionTe: item.instruction_te || '',
        questions: payload.items.map(function (q, idx) {
          const key = q.id || ('q' + (idx + 1));
          const prompt = q.prompt_hi || q.prompt || q.text || item.title_hi || '';
          const options = Array.isArray(q.options) ? q.options : [];
          const isWriting = options.length === 0 && looksLikeWritingPrompt(prompt, item.activity_type);
          return {
            id: key,
            kind: isWriting ? 'writing' : 'choice',
            prompt: prompt,
            options: options,
            chips: Array.isArray(q.chips) ? q.chips : (Array.isArray(payload.chips) ? payload.chips : []),
            correct: answerKey[key] != null ? answerKey[key] : null,
            explanationTe: q.explanation_te || answerKey.explanation_te || ''
          };
        })
      };
    }

    return {
      mode: 'single',
      title: item.title_hi || '',
      instructionTe: item.instruction_te || '',
      questions: [
        {
          id: 'q1',
          kind: 'choice',
          prompt: payload.prompt_hi || payload.prompt || item.title_hi || '',
          options: Array.isArray(payload.options) ? payload.options : [],
          chips: Array.isArray(payload.chips) ? payload.chips : [],
          correct: answerKey.correct != null ? answerKey.correct : null,
          explanationTe: answerKey.explanation_te || ''
        }
      ]
    };
  }

  function getLabel(type) {
    return (TYPE_META[type] && TYPE_META[type].label) || '🌟 हिंदी अभ्यास';
  }

  function getMode(type) {
    return (TYPE_META[type] && TYPE_META[type].mode) || 'choice';
  }

  function initActivityState(mission) {
    const mode = getMode(mission.activity_type);
    const p = mission.payload || {};
    const extra = {
      mode: mode,
      activeQIdx: 0,
      multiAnswers: {},
      multiDrafts: {},
      multiPhotos: {},
      photoDataUrl: '',
      photoName: '',
      listeningWriteMic: false,
      activeMicQid: ''
    };

    if (mode === 'tiles') {
      const tiles = Array.isArray(p.tiles) ? p.tiles : [];
      extra.tileBank = tiles.map(function (t, i) { return { text: t, used: false, idx: i }; });
      extra.placedIndices = [];
    } else if (mode === 'matching') {
      const pairs = Array.isArray(p.pairs) ? p.pairs : [];
      extra.pairs = pairs;
      extra.selLeft = null;
      extra.matchedMap = {};
      extra.rightOrder = pairs.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
    } else if (mode === 'classify') {
      const items = Array.isArray(p.items) ? p.items : [];
      extra.items = items;
      extra.choices = new Array(items.length).fill('');
    } else if (mode === 'memory') {
      const pairs = Array.isArray(p.pairs) ? p.pairs : [];
      const deck = [];
      pairs.forEach(function (pr, idx) {
        deck.push({ uid: 'L' + idx, pairId: idx, text: pr.left, flipped: false, matched: false });
        deck.push({ uid: 'R' + idx, pairId: idx, text: pr.right, flipped: false, matched: false });
      });
      extra.deck = deck.sort(function () { return Math.random() - 0.5; });
      extra.flippedIndices = [];
      extra.lockFlip = false;
    } else if (mode === 'speaking') {
      extra.spokenText = '';
      extra.listeningMic = false;
    } else if (mode === 'writing') {
      extra.draftText = '';
    }

    return extra;
  }

  function renderPassageOrVisual(p) {
    let html = '';
    // Render a clean tap-based Subject Switcher bar into any container with id="savy-subject-bar"
window.renderSubjectSwitcher = function renderSubjectSwitcher(containerId = "savy-subject-bar") {
  const host = document.getElementById(containerId);
  if (!host || !Array.isArray(window.APP_SUBJECTS)) return;

  const active = typeof window.getActiveSubject === "function"
    ? window.getActiveSubject()
    : "hindi";

  host.innerHTML = "";
  host.style.display = "flex";
  host.style.flexWrap = "wrap";
  host.style.gap = "8px";
  host.style.margin = "10px 0";

  window.APP_SUBJECTS.forEach((subj) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${subj.icon} ${subj.label}`;
    const isSelected = subj.id === active;

    btn.style.padding = "6px 12px";
    btn.style.borderRadius = "999px";
    btn.style.border = isSelected ? "2px solid #0f766e" : "1px solid #cbd5e1";
    btn.style.background = isSelected ? "#ccfbf1" : "#ffffff";
    // Render a clean tap-based Subject Switcher bar into any container with id="savy-subject-bar"
window.renderSubjectSwitcher = function renderSubjectSwitcher(containerId = "savy-subject-bar") {
  const host = document.getElementById(containerId);
  if (!host || !Array.isArray(window.APP_SUBJECTS)) return;

  const active = typeof window.getActiveSubject === "function"
    ? window.getActiveSubject()
    : "hindi";

  host.innerHTML = "";
  host.style.display = "flex";
  host.style.flexWrap = "wrap";
  host.style.gap = "8px";
  host.style.margin = "10px 0";

  window.APP_SUBJECTS.forEach((subj) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${subj.icon} ${subj.label}`;
    const isSelected = subj.id === active;

    btn.style.padding = "6px 12px";
    btn.style.borderRadius = "999px";
    btn.style.border = isSelected ? "2px solid #0f766e" : "1px solid #cbd5e1";
    btn.style.background = isSelected ? "#ccfbf1" : "#ffffff";
    btn.style.fontWeight = isSelected ? "700" : "500";
    btn.style.cursor = "pointer";

    btn.addEventListener("click", () => {
      if (typeof window.setActiveSubject === "function") {
        window.setActiveSubject(subj.id);
      }
      window.renderSubjectSwitcher(containerId);
    });

    host.appendChild(btn);
  });
};
    btn.style.fontWeight = isSelected ? "700" : "500";
    btn.style.cursor = "pointer";

    btn.addEventListener("click", () => {
      if (typeof window.setActiveSubject === "function") {
        window.setActiveSubject(subj.id);
      }
      window.renderSubjectSwitcher(containerId);
    });

    host.appendChild(btn);
  });
};
    if (p.visual) {
      html += '<div style="font-size:3.6rem; text-align:center; background:#ffffff; border:1px solid #cbd5e1; border-radius:12px; padding:12px; margin-bottom:12px;">' + esc(p.visual) + '</div>';
    }
    if (p.passage_hi) {
      const words = String(p.passage_hi).split(/\s+/).filter(Boolean);
      const chips = words.map(function (w) {
        return '<span class="word-chip hindi" style="font-size:1.05rem; padding:4px 10px; margin:3px;" data-text="' + esc(w) + '" onclick="speakHindi(this.dataset.text, 0.85)">' + esc(w) + '</span>';
      }).join('');
      html +=
        '<div style="background:#ffffff; border:1.5px solid #93c5fd; border-radius:12px; padding:14px; margin-bottom:12px;">' +
          '<div style="font-size:0.78rem; font-weight:700; color:#1d4ed8; margin-bottom:6px;">📖 अनुच्छेद (किसी भी शब्द पर टैप करके सुनें):</div>' +
          '<div style="margin-bottom:8px;">' + chips + '</div>' +
          '<button type="button" class="btn btn-outline" style="padding:5px 12px; font-size:0.82rem;" data-speak="' + esc(p.passage_hi) + '" onclick="speakHindi(this.dataset.speak, 0.88)">🔊 पूरा अनुच्छेद सुनें</button>' +
        '</div>';
    }
    return html;
  }

  function renderMicCameraBar(qid, locked, ex, photoUrl, photoName) {
    const isListening = Boolean(ex.listeningWriteMic && (!qid || ex.activeMicQid === qid));
    const inputId = qid ? ('dhmCam_' + qid) : 'dhmCam_main';
    const previewHtml = photoUrl
      ? '<div style="margin-top:8px; padding:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">' +
          '<img src="' + photoUrl + '" alt="Uploaded note" style="width:68px; height:68px; object-fit:cover; border-radius:8px; border:1px solid #94a3b8;" />' +
          '<div style="flex:1; min-width:140px; font-size:0.82rem; color:#334155;">' +
            '<div><strong>📷 फोटो संलग्न है</strong></div>' +
            '<div style="opacity:0.8; word-break:break-all;">' + esc(photoName || 'handwritten-answer.jpg') + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-outline" style="padding:4px 10px; font-size:0.78rem;" ' + (locked ? 'disabled' : '') +
            ' data-qid="' + esc(qid || '') + '" onclick="DHM.actAction(\'removePhoto\',this.dataset.qid)">✕ हटाएँ</button>' +
        '</div>'
      : '';

    return (
      '<div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:8px; align-items:center;">' +
        '<button type="button" class="btn ' + (isListening ? 'btn-secondary' : 'btn-outline') + '" style="min-height:42px; padding:6px 12px; font-size:0.88rem;" ' +
          ((locked || ex.listeningWriteMic) ? 'disabled' : '') +
          ' data-qid="' + esc(qid || '') + '" onclick="DHM.actAction(\'startWriteMic\',this.dataset.qid)">' +
          (isListening ? '🔴 सुन रहा हूँ... बोलिए' : '🎙️ बोलकर लिखें (Mic)') +
        '</button>' +
        '<label class="btn btn-outline" style="min-height:42px; padding:6px 12px; font-size:0.88rem; cursor:' + (locked ? 'not-allowed' : 'pointer') + '; opacity:' + (locked ? '0.6' : '1') + '; margin:0;">' +
          '📷 फोटो अपलोड (Camera)' +
          '<input id="' + esc(inputId) + '" type="file" accept="image/*" capture="environment" style="display:none;" ' +
            (locked ? 'disabled' : '') + ' data-qid="' + esc(qid || '') + '" ' +
            'onchange="DHM_ACTIVITIES.handlePhotoPick(this, this.dataset.qid)" />' +
        '</label>' +
      '</div>' +
      previewHtml
    );
  }

  function renderBody(mission, st, locked) {
    const p = mission.payload || {};
    const ex = st.extra || {};
    const mode = ex.mode || 'choice';
    const norm = normalizeDhmItem(mission);

    if (mode === 'choice') {
      const res = st.lastResult;

      if (norm.mode === 'multi' && norm.questions.length > 0) {
        const qIdx = Math.min(Math.max(ex.activeQIdx || 0, 0), norm.questions.length - 1);
        const q = norm.questions[qIdx];
        const opts = Array.isArray(q.options) ? q.options : [];
        const picked = (ex.multiAnswers && ex.multiAnswers[q.id]) || '';
        const draft = (ex.multiDrafts && ex.multiDrafts[q.id]) || '';
        const photoObj = (ex.multiPhotos && ex.multiPhotos[q.id]) || null;
        const expectedNorm = normAns(q.correct);

        const tabsHtml = norm.questions.map(function (item, idx) {
          const ansVal = (ex.multiAnswers && ex.multiAnswers[item.id]) || (ex.multiDrafts && ex.multiDrafts[item.id]) || '';
          const hasPhoto = Boolean(ex.multiPhotos && ex.multiPhotos[item.id]);
          const done = Boolean(ansVal || hasPhoto);
          const active = idx === qIdx;
          let mark = done ? ' ✓' : '';
          if (res && item.correct) {
            mark = (normAns(ansVal) === normAns(item.correct)) ? ' ✅' : ' ❌';
          }
          return '<button type="button" class="btn ' + (active ? 'btn-primary' : 'btn-outline') + '" style="padding:4px 10px; font-size:0.82rem;" ' +
            'onclick="DHM.actAction(\'selectSubQ\',' + idx + ')">प्रश्न ' + (idx + 1) + mark + '</button>';
        }).join('');

        let innerHtml = '';
        if (q.kind === 'writing' || opts.length === 0) {
          const chips = q.chips || [];
          innerHtml =
            '<div style="margin-bottom:12px;">' +
              (chips.length
                ? '<div style="margin-bottom:8px;"><span style="font-size:0.82rem; color:#475569; font-weight:600;">सहायक शब्द:</span>' +
                    '<div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:6px;">' +
                      chips.map(function (w) {
                        return '<button type="button" class="dhm-tile" style="min-height:38px; padding:5px 10px; font-size:0.95rem;" ' +
                          (locked ? 'disabled' : '') + ' data-qid="' + esc(q.id) + '" data-w="' + esc(w) + '" ' +
                          'onclick="DHM.actAction(\'appendSubChip\',this.dataset.qid,this.dataset.w)">+ ' + esc(w) + '</button>';
                      }).join('') +
                    '</div></div>'
                : '') +
              renderMicCameraBar(q.id, locked, ex, photoObj ? photoObj.dataUrl : '', photoObj ? photoObj.name : '') +
              '<textarea rows="3" class="hindi" style="font-size:1.05rem; width:100%;" ' + (locked ? 'disabled' : '') +
                ' data-qid="' + esc(q.id) + '" placeholder="यहाँ अपना हिंदी उत्तर लिखें, माइक से बोलें, या कॉपी की फोटो अपलोड करें..." ' +
                'oninput="DHM.actAction(\'setSubDraft\',this.dataset.qid,this.value)">' + esc(draft) + '</textarea>' +
            '</div>';
        } else {
          innerHtml = '<div class="dhm-options-list">' + opts.map(function (opt, idx) {
            const letter = LETTERS[idx] || String(idx + 1);
            let cls = '';
            let suffix = '';
            const optNorm = normAns(opt);
            const pickedNorm = normAns(picked);
            if (res && expectedNorm) {
              if (optNorm === expectedNorm) { cls = 'correct'; suffix = ' ✅'; }
              else if (pickedNorm === optNorm && optNorm !== expectedNorm) { cls = 'wrong'; suffix = ' ❌'; }
            } else if (pickedNorm && pickedNorm === optNorm) {
              cls = 'checking'; suffix = ' ✓';
            }
            return (
              '<button type="button" class="dhm-opt-btn ' + cls + '" ' + (locked ? 'disabled' : '') +
                ' data-qid="' + esc(q.id) + '" data-val="' + esc(opt) + '" onclick="DHM.actAction(\'pickSubOpt\',this.dataset.qid,this.dataset.val)">' +
                '<span class="dhm-opt-letter">' + letter + '</span>' +
                '<span style="flex:1;">' + esc(opt) + suffix + '</span>' +
              '</button>'
            );
          }).join('') + '</div>';
        }

        const navHtml = '<div style="display:flex; justify-content:space-between; gap:10px; margin-top:12px;">' +
          '<button type="button" class="btn btn-outline" ' + (qIdx === 0 ? 'disabled' : '') + ' onclick="DHM.actAction(\'selectSubQ\',' + (qIdx - 1) + ')">← पिछला प्रश्न</button>' +
          (qIdx < norm.questions.length - 1
            ? '<button type="button" class="btn btn-primary" onclick="DHM.actAction(\'selectSubQ\',' + (qIdx + 1) + ')">अगला प्रश्न →</button>'
            : '<button type="button" class="btn btn-primary" ' + (locked ? 'disabled' : '') + ' onclick="DHM.submitAnswer()">उत्तर जमा करें</button>') +
        '</div>';

        let wrongNote = '';
        if (res && !res.is_correct) {
          const allHaveKey = norm.questions.every(function (item) { return Boolean(item.correct); });
          if (!allHaveKey && q.kind === 'writing') {
            wrongNote = '<div class="dhm-feedback" style="margin-top:10px; background:#eff6ff; border-color:#93c5fd; color:#1e3a8a;">' +
              '📝 आपका लेखन उत्तर/फ़ोटो दर्ज हो गया है (ऑटो-चेक के बिना)।' +
            '</div>';
          } else {
            const summaryLines = norm.questions.map(function (item, idx) {
              const chosen = (ex.multiAnswers && ex.multiAnswers[item.id]) || (ex.multiDrafts && ex.multiDrafts[item.id]) || '—';
              const keyText = item.correct ? ' (सही: ' + item.correct + ')' : '';
              return '<li>प्रश्न ' + (idx + 1) + ': चुना "' + esc(chosen) + '"' + esc(keyText) + '</li>';
            }).join('');
            wrongNote = '<div class="dhm-feedback err" style="margin-top:10px;">' +
              '❌ सर्वर ने इस सेट को पूर्ण/सही नहीं माना — विवरण देखें:' +
              '<ul style="margin:6px 0 0 18px; font-size:0.88rem;">' + summaryLines + '</ul>' +
              (q.explanationTe ? ' <div style="margin-top:6px;">📘 ' + esc(q.explanationTe) + '</div>' : '') +
            '</div>';
          }
        }

        return '<div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:10px;">' + tabsHtml + '</div>' +
          '<div class="hindi" style="font-size:1.12rem; font-weight:700; margin-bottom:10px; color:#0f172a;">' + esc(q.prompt) + '</div>' +
          innerHtml + wrongNote + navHtml;
      }

      const singleQ = norm.questions[0] || {};
      const opts = Array.isArray(p.options) && p.options.length ? p.options : (singleQ.options || []);
      const resSingle = st.lastResult;
      const expectedSingle = resSingle ? normAns(resSingle.correct_answer || singleQ.correct) : '';
      const wrongBanner = (resSingle && !resSingle.is_correct)
        ? '<div class="dhm-feedback err" style="margin-bottom:12px;">' +
            '❌ आपका उत्तर गलत है।' +
            (expectedSingle ? ' सही उत्तर: <strong>' + esc(expectedSingle) + '</strong>.' : '') +
            (resSingle.explanation_te ? '<div style="margin-top:4px;">📘 ' + esc(resSingle.explanation_te) + '</div>' : '') +
            '<div style="margin-top:8px;"><button type="button" class="btn btn-outline" onclick="DHM.retryCurrent()">🔄 फिर से प्रयास करें (Try Again)</button></div>' +
          '</div>'
        : '';

      return wrongBanner + '<div class="dhm-options-list">' + opts.map(function (opt, idx) {
        const letter = LETTERS[idx] || String(idx + 1);
        let cls = '';
        let suffix = '';
        const optNorm = normAns(opt);
        const selNorm = normAns(st.selectedValue);
        if (resSingle) {
          if (expectedSingle && optNorm === expectedSingle) { cls = 'correct'; suffix = ' ✅'; }
          else if (selNorm === optNorm && !resSingle.is_correct) { cls = 'wrong'; suffix = ' ❌'; }
        } else if (st.isSubmitting && selNorm === optNorm) {
          cls = 'checking'; suffix = ' ⏳';
        }
        return (
          '<button type="button" class="dhm-opt-btn ' + cls + '" ' + (locked ? 'disabled' : '') +
            ' data-val="' + esc(opt) + '" onclick="DHM.pickAndSubmit(this.dataset.val)">' +
            '<span class="dhm-opt-letter">' + letter + '</span>' +
            '<span style="flex:1;">' + esc(opt) + suffix + '</span>' +
          '</button>'
        );
      }).join('') + '</div>';
    }

    if (mode === 'tiles') {
      const isVertical = (mission.activity_type === 'story_sequencer' || mission.activity_type === 'dialogue_order');
      const trayHtml = ex.placedIndices.length
        ? ex.placedIndices.map(function (bankIdx, pos) {
            return '<button type="button" class="dhm-tile in-tray" style="' + (isVertical ? 'width:100%; text-align:left;' : '') + '" ' +
              (locked ? 'disabled' : '') + ' onclick="DHM.actAction(\'removeTile\',' + pos + ')">' +
              (isVertical ? (pos + 1) + '. ' : '') + esc(ex.tileBank[bankIdx].text) + ' ✕</button>';
          }).join('')
        : '<span style="color:#64748b; font-size:0.9rem;">नीचे दिए विकल्पों पर सही क्रम में टैप करें...</span>';

      const bankHtml = ex.tileBank.map(function (tile, idx) {
        return '<button type="button" class="dhm-tile" style="' + (isVertical ? 'width:100%; text-align:left;' : '') + '" ' +
          ((tile.used || locked) ? 'disabled' : '') + ' onclick="DHM.actAction(\'addTile\',' + idx + ')">' +
          esc(tile.text) + '</button>';
      }).join('');

      return '<div class="dhm-tile-tray">' + trayHtml + '</div><div class="dhm-tile-bank">' + bankHtml + '</div>';
    }

    if (mode === 'matching') {
      const pairs = ex.pairs || [];
      const leftCol = pairs.map(function (pr, i) {
        const isDone = Boolean(ex.matchedMap[i]);
        const isSel = ex.selLeft === i;
        return '<button type="button" class="dhm-opt-btn ' + (isDone ? 'correct' : isSel ? 'checking' : '') + '" ' +
          ((isDone || locked) ? 'disabled' : '') + ' onclick="DHM.actAction(\'pickLeft\',' + i + ')">' +
          '<span style="flex:1;">' + esc(pr.left) + (isDone ? ' ✅' : '') + '</span></button>';
      }).join('');

      const rightCol = (ex.rightOrder || []).map(function (origIdx) {
        const rightText = pairs[origIdx].right;
        const isUsed = Object.values(ex.matchedMap).indexOf(rightText) !== -1;
        return '<button type="button" class="dhm-opt-btn ' + (isUsed ? 'correct' : '') + '" ' +
          ((isUsed || locked) ? 'disabled' : '') + ' onclick="DHM.actAction(\'pickRight\',' + origIdx + ')">' +
          '<span style="flex:1;">' + esc(rightText) + '</span></button>';
      }).join('');

      return '<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:14px;">' +
        '<div style="display:flex; flex-direction:column; gap:10px;"><strong>स्तंभ अ (चुनें)</strong>' + leftCol + '</div>' +
        '<div style="display:flex; flex-direction:column; gap:10px;"><strong>स्तंभ ब (मिलान करें)</strong>' + rightCol + '</div>' +
      '</div>';
    }

    if (mode === 'classify') {
      const cats = Array.isArray(p.categories) ? p.categories : ['सही', 'गलत'];
      const items = ex.items || [];
      return '<div style="display:flex; flex-direction:column; gap:14px; margin-bottom:14px;">' +
        items.map(function (it, idx) {
          const picked = ex.choices[idx] || '';
          return '<div style="background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px 14px;">' +
            '<div class="hindi" style="font-size:1.1rem; font-weight:700; margin-bottom:10px;">' + (idx + 1) + '. ' + esc(it.word || it.text) + '</div>' +
            '<div style="display:flex; flex-wrap:wrap; gap:10px;">' +
              cats.map(function (c) {
                const active = picked === c;
                return '<button type="button" class="btn ' + (active ? 'btn-primary' : 'btn-outline') + '" style="min-height:44px;" ' +
                  (locked ? 'disabled' : '') + ' data-cat="' + esc(c) + '" onclick="DHM.actAction(\'pickCat\',' + idx + ',this.dataset.cat)">' +
                  (active ? '✅ ' : '') + esc(c) + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>';
    }

    if (mode === 'memory') {
      const deck = ex.deck || [];
      return '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:12px; margin-bottom:14px;">' +
        deck.map(function (card, idx) {
          const faceUp = card.flipped || card.matched;
          return '<button type="button" class="dhm-opt-btn ' + (card.matched ? 'correct' : faceUp ? 'checking' : '') + '" ' +
            'style="justify-content:center; text-align:center; min-height:74px; font-size:1.05rem;" ' +
            ((card.matched || locked) ? 'disabled' : '') + ' onclick="DHM.actAction(\'flipCard\',' + idx + ')">' +
            (faceUp ? esc(card.text) : '❓ कार्ड ' + (idx + 1)) +
          '</button>';
        }).join('') +
      '</div>';
    }

    if (mode === 'speaking') {
      const target = p.target_hi || '';
      return '<div style="background:#f8fafc; border:1.5px solid #93c5fd; border-radius:14px; padding:16px; margin-bottom:14px;">' +
        '<div class="hindi" style="font-size:1.25rem; font-weight:700; color:#1e3a8a; margin-bottom:12px;">"' + esc(target) + '"</div>' +
        '<div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:12px;">' +
          '<button type="button" class="btn btn-outline" style="min-height:46px;" data-speak="' + esc(target) + '" onclick="speakHindi(this.dataset.speak, 0.88)">🔊 सुनें (Listen)</button>' +
          '<button type="button" class="btn btn-secondary" style="min-height:46px;" ' + ((locked || ex.listeningMic) ? 'disabled' : '') + ' onclick="DHM.actAction(\'startMic\')">' +
            (ex.listeningMic ? '🔴 सुन रहा हूँ... बोलिए' : '🎙️ बोलें (Speak into Mic)') + '</button>' +
        '</div>' +
        '<label style="font-size:0.84rem; color:#475569;">आपकी आवाज़ / या नीचे टाइप करके भी जमा कर सकते हैं:</label>' +
        '<input type="text" class="hindi" style="margin-top:6px; min-height:46px;" ' + (locked ? 'disabled' : '') +
          ' value="' + esc(ex.spokenText || '') + '" placeholder="माइक से बोलें या यहाँ लिखें..." oninput="DHM.actAction(\'setSpoken\',0,this.value)" />' +
      '</div>';
    }

    if (mode === 'writing') {
      const chips = Array.isArray(p.chips) ? p.chips : [];
      return '<div style="margin-bottom:14px;">' +
        (chips.length
          ? '<div style="margin-bottom:10px;"><span style="font-size:0.82rem; color:#475569; font-weight:600;">सहायक शब्द (Tap to insert):</span><div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:6px;">' +
              chips.map(function (w) {
                return '<button type="button" class="dhm-tile" style="min-height:40px; padding:6px 12px; font-size:0.98rem;" ' +
                  (locked ? 'disabled' : '') + ' data-w="' + esc(w) + '" onclick="DHM.actAction(\'appendChip\',0,this.dataset.w)">+ ' + esc(w) + '</button>';
              }).join('') +
            '</div></div>'
          : '') +
        renderMicCameraBar('', locked, ex, ex.photoDataUrl || '', ex.photoName || '') +
        '<textarea rows="3" class="hindi" style="font-size:1.1rem; width:100%;" ' + (locked ? 'disabled' : '') +
          ' placeholder="यहाँ अपना हिंदी वाक्य लिखें, माइक से बोलें, या कॉपी की फोटो अपलोड करें..." oninput="DHM.actAction(\'setDraft\',0,this.value)">' + esc(ex.draftText || '') + '</textarea>' +
      '</div>';
    }

    return '';
  }

  function handlePhotoPick(inputEl, qid) {
    if (!inputEl || !inputEl.files || !inputEl.files[0]) return;
    const file = inputEl.files[0];
    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const maxW = 900;
        const scale = img.width > maxW ? (maxW / img.width) : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (window.DHM && typeof window.DHM.actAction === 'function') {
          window.DHM.actAction('setPhoto', qid || '', { name: file.name, dataUrl: compressed });
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function handleAction(st, action, arg1, arg2, rerenderFn, autoSubmitFn) {
    const ex = st.extra;
    if (!ex) return;

    if (action === 'selectSubQ') {
      ex.activeQIdx = Number(arg1) || 0;
      rerenderFn();
    } else if (action === 'pickSubOpt') {
      ex.multiAnswers = ex.multiAnswers || {};
      ex.multiAnswers[arg1] = arg2;
      st.selectedValue = arg2;
      rerenderFn();
    } else if (action === 'setSubDraft') {
      ex.multiDrafts = ex.multiDrafts || {};
      ex.multiDrafts[arg1] = arg2;
    } else if (action === 'appendSubChip') {
      ex.multiDrafts = ex.multiDrafts || {};
      const cur = ex.multiDrafts[arg1] || '';
      ex.multiDrafts[arg1] = (cur ? cur.trim() + ' ' : '') + arg2;
      rerenderFn();
    } else if (action === 'setPhoto') {
      const qid = arg1 || '';
      const info = arg2 || {};
      if (qid) {
        ex.multiPhotos = ex.multiPhotos || {};
        ex.multiPhotos[qid] = info;
      } else {
        ex.photoDataUrl = info.dataUrl || '';
        ex.photoName = info.name || 'photo.jpg';
      }
      if (typeof showToast === 'function') showToast('📷 फोटो जुड़ गई! अब उत्तर जमा कर सकते हैं।');
      rerenderFn();
    } else if (action === 'removePhoto') {
      const qid = arg1 || '';
      if (qid && ex.multiPhotos) {
        delete ex.multiPhotos[qid];
      } else {
        ex.photoDataUrl = '';
        ex.photoName = '';
      }
      rerenderFn();
    } else if (action === 'startWriteMic') {
      const qid = arg1 || '';
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        if (typeof showToast === 'function') showToast('इस ब्राउज़र में माइक उपलब्ध नहीं है — कृपया कीबोर्ड माइक से बोलें या टाइप करें।');
        return;
      }
      const rec = new SR();
      rec.lang = 'hi-IN';
      rec.interimResults = false;
      ex.listeningWriteMic = true;
      ex.activeMicQid = qid;
      rerenderFn();
      rec.onresult = function (e) {
        const spoken = (e.results[0][0].transcript || '').trim();
        if (spoken) {
          if (qid) {
            ex.multiDrafts = ex.multiDrafts || {};
            const prev = ex.multiDrafts[qid] || '';
            ex.multiDrafts[qid] = (prev ? prev.trim() + ' ' : '') + spoken;
          } else {
            const prevMain = ex.draftText || '';
            ex.draftText = (prevMain ? prevMain.trim() + ' ' : '') + spoken;
          }
        }
        ex.listeningWriteMic = false;
        ex.activeMicQid = '';
        rerenderFn();
      };
      rec.onerror = function () {
        ex.listeningWriteMic = false;
        ex.activeMicQid = '';
        rerenderFn();
        if (typeof showToast === 'function') showToast('आवाज़ स्पष्ट नहीं मिली, फिर से बोलें या टाइप करें।');
      };
      rec.onend = function () {
        ex.listeningWriteMic = false;
        ex.activeMicQid = '';
        rerenderFn();
      };
      rec.start();
    } else if (action === 'addTile') {
      if (!ex.tileBank[arg1] || ex.tileBank[arg1].used) return;
      ex.tileBank[arg1].used = true;
      ex.placedIndices.push(arg1);
      rerenderFn();
    } else if (action === 'removeTile') {
      const bIdx = ex.placedIndices.splice(arg1, 1)[0];
      if (ex.tileBank[bIdx]) ex.tileBank[bIdx].used = false;
      rerenderFn();
    } else if (action === 'clearTiles') {
      ex.placedIndices = [];
      ex.tileBank.forEach(function (t) { t.used = false; });
      rerenderFn();
    } else if (action === 'pickLeft') {
      ex.selLeft = arg1;
      if (typeof speakHindi === 'function') speakHindi(ex.pairs[arg1].left, 0.9);
      rerenderFn();
    } else if (action === 'pickRight') {
      if (ex.selLeft === null) {
        if (typeof showToast === 'function') showToast('पहले बाईं ओर से एक शब्द चुनें।');
        return;
      }
      ex.matchedMap[ex.selLeft] = ex.pairs[arg1].right;
      ex.selLeft = null;
      rerenderFn();
      if (Object.keys(ex.matchedMap).length === ex.pairs.length) {
        autoSubmitFn();
      }
    } else if (action === 'resetMatch') {
      ex.selLeft = null;
      ex.matchedMap = {};
      rerenderFn();
    } else if (action === 'pickCat') {
      ex.choices[arg1] = arg2;
      rerenderFn();
    } else if (action === 'flipCard') {
      if (ex.lockFlip) return;
      const card = ex.deck[arg1];
      if (!card || card.flipped || card.matched) return;
      card.flipped = true;
      ex.flippedIndices.push(arg1);
      rerenderFn();

      if (ex.flippedIndices.length === 2) {
        const i1 = ex.flippedIndices[0];
        const i2 = ex.flippedIndices[1];
        const c1 = ex.deck[i1];
        const c2 = ex.deck[i2];
        if (c1.pairId === c2.pairId) {
          c1.matched = true;
          c2.matched = true;
          ex.flippedIndices = [];
          if (typeof playSfx === 'function') playSfx('correct');
          rerenderFn();
          if (ex.deck.every(function (c) { return c.matched; })) {
            autoSubmitFn();
          }
        } else {
          ex.lockFlip = true;
          setTimeout(function () {
            c1.flipped = false;
            c2.flipped = false;
            ex.flippedIndices = [];
            ex.lockFlip = false;
            rerenderFn();
          }, 700);
        }
      }
    } else if (action === 'startMic') {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        if (typeof showToast === 'function') showToast('माइक उपलब्ध नहीं है — आप नीचे बॉक्स में टाइप कर सकते हैं।');
        return;
      }
      const rec = new SR();
      rec.lang = 'hi-IN';
      rec.interimResults = false;
      ex.listeningMic = true;
      rerenderFn();
      rec.onresult = function (e) {
        ex.spokenText = (e.results[0][0].transcript || '').trim();
        ex.listeningMic = false;
        rerenderFn();
      };
      rec.onerror = function () {
        ex.listeningMic = false;
        rerenderFn();
        if (typeof showToast === 'function') showToast('आवाज़ स्पष्ट नहीं मिली, फिर से बोलें या टाइप करें।');
      };
      rec.onend = function () {
        ex.listeningMic = false;
        rerenderFn();
      };
      rec.start();
    } else if (action === 'setSpoken') {
      ex.spokenText = arg2;
    } else if (action === 'appendChip') {
      ex.draftText = (ex.draftText ? ex.draftText.trim() + ' ' : '') + arg2;
      rerenderFn();
    } else if (action === 'setDraft') {
      ex.draftText = arg2;
    }
  }

  function buildSubmissionPayload(mission, st) {
    const ex = st.extra || {};
    const mode = ex.mode || 'choice';
    const norm = normalizeDhmItem(mission);

    if (mode === 'choice') {
      if (norm.mode === 'multi' && norm.questions.length > 0) {
        const answers = Object.assign({}, ex.multiAnswers || {});
        const drafts = ex.multiDrafts || {};
        const photos = ex.multiPhotos || {};
        const photoMeta = {};
        norm.questions.forEach(function (q) {
          if (!answers[q.id] && drafts[q.id] && String(drafts[q.id]).trim()) {
            answers[q.id] = String(drafts[q.id]).trim();
          }
          if (photos[q.id] && photos[q.id].dataUrl) {
            photoMeta[q.id] = photos[q.id].dataUrl;
            if (!answers[q.id]) answers[q.id] = '[Photo attached]';
          }
        });
        const vals = norm.questions.map(function (q) { return answers[q.id] || ''; }).filter(Boolean);
        if (!vals.length) return null;
        const firstKey = norm.questions[0] && norm.questions[0].id;
        const out = {
          answers: answers,
          value: norm.questions.length === 1 ? (answers[firstKey] || vals[0]) : vals.join(' | ')
        };
        if (Object.keys(photoMeta).length > 0) {
          out.photo_attached = true;
          out.photos = photoMeta;
        }
        return out;
      }
      const val = String(st.selectedValue || '').trim();
      return val ? { value: val } : null;
    }
    if (mode === 'tiles') {
      const joiner = (mission.activity_type === 'word_formation' || mission.activity_type === 'upsarg_pratyay_builder') ? '' : ' ';
      const val = ex.placedIndices.map(function (i) { return ex.tileBank[i].text; }).join(joiner).trim();
      return val ? { value: val } : null;
    }
    if (mode === 'matching') {
      if (Object.keys(ex.matchedMap).length < ex.pairs.length) return null;
      const steps = ex.pairs.map(function (_, i) { return ex.matchedMap[i] || ''; });
      return { steps: steps };
    }
    if (mode === 'classify') {
      if (ex.choices.some(function (c) { return !c; })) return null;
      return { steps: ex.choices };
    }
    if (mode === 'memory') {
      return ex.deck.every(function (c) { return c.matched; }) ? { value: 'MEM_COMPLETE' } : null;
    }
    if (mode === 'speaking') {
      const val = String(ex.spokenText || '').trim();
      return val ? { value: val } : null;
    }
    if (mode === 'writing') {
      const val = String(ex.draftText || '').trim();
      const hasPhoto = Boolean(ex.photoDataUrl);
      if (!val && !hasPhoto) return null;
      const out = { value: val || '[Photo attached]' };
      if (hasPhoto) {
        out.photo_attached = true;
        out.photo_name = ex.photoName || 'photo.jpg';
        out.photo_data_url = ex.photoDataUrl;
      }
      return out;
    }
    return null;
  }

  window.DHM_ACTIVITIES = {
    normalizeDhmItem: normalizeDhmItem,
    getLabel: getLabel,
    getMode: getMode,
    initActivityState: initActivityState,
    renderPassageOrVisual: renderPassageOrVisual,
    renderBody: renderBody,
    handlePhotoPick: handlePhotoPick,
    handleAction: handleAction,
    buildSubmissionPayload: buildSubmissionPayload
  };
})();
// Digital Learning Book reader helper (loads chapters on demand)
window.loadDigitalLearningBook = async function loadDigitalLearningBook(containerId = "savy-book-reader") {
  const host = document.getElementById(containerId);
  if (!host) return;

  host.innerHTML = "<p>Loading Digital Learning Book...</p>";
  try {
    const res = await fetch("books/digital-learning/manifest.json", { cache: "no-store" });
    if (!res.ok) {
      host.innerHTML = "<p>Book chapters are not uploaded yet. Add <code>books/digital-learning/manifest.json</code> to publish.</p>";
      return;
    }
    const manifest = await res.json();
    const chapters = Array.isArray(manifest.chapters) ? manifest.chapters : [];
    if (!chapters.length) {
      host.innerHTML = "<p>No chapters found in manifest.</p>";
      return;
    }

    host.innerHTML = `<h3>${manifest.title || "Digital Learning Book"}</h3>`;
    const list = document.createElement("div");
    list.style.display = "flex";
    list.style.flexDirection = "column";
    list.style.gap = "8px";

    chapters.forEach((ch, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${idx + 1}. ${ch.title || "Chapter"}`;
      btn.style.textAlign = "left";
      btn.style.padding = "8px 12px";
      btn.style.borderRadius = "8px";
      btn.style.border = "1px solid #cbd5e1";
      btn.style.background = "#ffffff";
      btn.style.cursor = "pointer";

      btn.addEventListener("click", async () => {
        const chRes = await fetch(ch.file, { cache: "no-store" });
        const text = chRes.ok ? await chRes.text() : "<p>Could not load chapter.</p>";
        let viewer = document.getElementById(`${containerId}-chapter`);
        if (!viewer) {
          viewer = document.createElement("div");
          viewer.id = `${containerId}-chapter`;
          viewer.style.marginTop = "12px";
          viewer.style.padding = "12px";
          viewer.style.border = "1px solid #e2e8f0";
          viewer.style.borderRadius = "10px";
          viewer.style.background = "#f8fafc";
          host.appendChild(viewer);
        }
        viewer.innerHTML = ch.file.endsWith(".json")
          ? `<pre style="white-space:pre-wrap;">${text}</pre>`
          : text;
      });

      list.appendChild(btn);
    });

    host.appendChild(list);
  } catch (_) {
    host.innerHTML = "<p>Unable to load book right now.</p>";
  }
};
