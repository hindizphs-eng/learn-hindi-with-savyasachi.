/* ===== दैनिक हिंदी मिशन - Telangana Second Language AI Hindi Tutor Chat ===== */
(function () {
  var CHAT_KEY_STORAGE = 'lhws_dhm_gemini_key_v1';
  var history = [];
  var isSending = false;

  function esc(str) {
    if (typeof window.esc === 'function') return window.esc(str);
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  function isVisible(el) {
    if (!el) return false;
    if (el.classList && el.classList.contains('hidden')) return false;
    var st = window.getComputedStyle ? window.getComputedStyle(el) : null;
    if (st && (st.display === 'none' || st.visibility === 'hidden')) return false;
    return true;
  }

  function findActiveStudentContainer() {
    var candidates = [
      document.getElementById('studentView'),
      document.getElementById('stuView'),
      document.getElementById('studentDashboard'),
      document.getElementById('stuSubTabsBar') && document.getElementById('stuSubTabsBar').parentElement
    ];
    for (var i = 0; i < candidates.length; i++) {
      if (candidates[i] && isVisible(candidates[i])) {
        return candidates[i];
      }
    }
    var byRole = (typeof window.currentUser !== 'undefined' && window.currentUser && window.currentUser.role === 'student');
    if (byRole) {
      var subBar = document.querySelector('#stuSubTabsBar, .sub-tabs, [class*="student"][class*="view"]:not(.hidden)');
      if (subBar) return subBar.parentElement || subBar;
      return document.body;
    }
    return null;
  }

  function getApiKey() {
    var inp = document.getElementById('dhmChatApiKeyInput');
    if (inp && inp.value && inp.value.trim()) return inp.value.trim();
    var localVal = (localStorage.getItem(CHAT_KEY_STORAGE) || '').trim();
    if (localVal) return localVal;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && /gemini|api_key/i.test(k)) {
        var v = (localStorage.getItem(k) || '').trim();
        if (v.startsWith('AQ.') || v.startsWith('AIza')) return v;
      }
    }
    return '';
  }

  function saveChatKey() {
    var inp = document.getElementById('dhmChatApiKeyInput');
    var val = inp ? inp.value.trim() : '';
    if (!val) {
      toast('Please paste your AQ... Gemini API key first.');
      return;
    }
    localStorage.setItem(CHAT_KEY_STORAGE, val);
    toast('✅ API key saved for this browser session.');
  }

  function buildSystemInstruction(classLevel) {
    var cls = classLevel || '8–10';
    return (
      'You are a warm, encouraging Hindi tutor for Telangana Board (TS SCERT) Second Language Hindi students (Class ' + cls + '). ' +
      'Students speak Telugu as their native language and are learning Hindi as a second language. ' +
      'Always reply in clear Hindi (Devanagari) paired with a helpful Telugu explanation (తెలుగు వివరణ) so the student understands grammar, vocabulary, and textbook points easily. ' +
      'Keep explanations concise, student-friendly, and focused on Telangana Second Language Hindi (लिंग, वचन, कारक, काल, विलोम, पर्यायवाची, मुहावरे, and TS SCERT lessons like बरसते बादल, ईदगाह, लोकगीत).'
    );
  }

  async function callGeminiChat(apiKey, userText, classLevel) {
    var contents = history.slice(-8).map(function (msg) {
      return {
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      };
    });

    contents.push({
      role: 'user',
      parts: [{ text: userText }]
    });

    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
    var resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': String(apiKey).trim()
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: buildSystemInstruction(classLevel) }]
        },
        contents: contents
      })
    });

    var data = await resp.json();
    if (!resp.ok) {
      throw new Error((data && data.error && data.error.message) || 'Gemini API request failed');
    }

    var reply =
      (data.candidates &&
        data.candidates[0] &&
        data.candidates[0].content &&
        data.candidates[0].content.parts &&
        data.candidates[0].content.parts[0] &&
        data.candidates[0].content.parts[0].text) ||
      '';

    if (!reply) throw new Error('Empty response from Gemini');
    return reply.trim();
  }

  function renderMessages() {
    var box = document.getElementById('dhmChatMessages');
    if (!box) return;

    if (!history.length) {
      box.innerHTML =
        '<div style="background:#f0fdf4; border:1px solid #86efac; border-radius:12px; padding:14px;">' +
          '<div class="hindi" style="font-weight:700; color:#14532d;">नमस्ते! मैं आपका हिंदी AI मित्र हूँ।</div>' +
          '<div style="font-size:0.88rem; color:#166534; margin-top:4px;">తెలంగాణ ద్వితీయ భాష హిందీ (TS SCERT) గురించి ఏ సందేహమైనా అడగండి—తెలుగు అర్థం, వ్యాకరణం (लिंग, वचन, कारक, मुहावरे), లేదా పాఠ్యభాగాలు!</div>' +
        '</div>';
      return;
    }

    box.innerHTML = history.map(function (m) {
      var isUser = m.role === 'user';
      return (
        '<div style="display:flex; justify-content:' + (isUser ? 'flex-end' : 'flex-start') + '; margin-bottom:10px;">' +
          '<div style="max-width:86%; padding:12px 14px; border-radius:14px; white-space:pre-line; font-size:0.94rem; line-height:1.55; ' +
            (isUser
              ? 'background:#059669; color:#ffffff;'
              : 'background:#f8fafc; border:1px solid #cbd5e1; color:#0f172a;') + '">' +
            esc(m.text) +
          '</div>' +
        '</div>'
      );
    }).join('');

    box.scrollTop = box.scrollHeight;
  }

  async function sendMessage(presetPrompt) {
    if (isSending) return;
    var input = document.getElementById('dhmChatInput');
    var clsSel = document.getElementById('dhmChatClass');
    var promptText = (typeof presetPrompt === 'string' && presetPrompt.trim())
      ? presetPrompt.trim()
      : (input ? input.value.trim() : '');

    if (!promptText) {
      toast('Please type a question or pick a quick topic.');
      return;
    }

    var apiKey = getApiKey();
    if (!apiKey) {
      toast('Please enter your AQ... Gemini API key first.');
      return;
    }

    isSending = true;
    if (input && !presetPrompt) input.value = '';
    history.push({ role: 'user', text: promptText });
    renderMessages();

    var sendBtn = document.getElementById('dhmChatSendBtn');
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = '⏳...';
    }

    try {
      var clsLevel = clsSel ? clsSel.value : '10';
      var reply = await callGeminiChat(apiKey, promptText, clsLevel);
      history.push({ role: 'assistant', text: reply });
      renderMessages();
    } catch (err) {
      toast('⚠️ ' + err.message);
    } finally {
      isSending = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'भेजें ➤';
      }
    }
  }

  function clearChat() {
    history = [];
    renderMessages();
  }

  function mountTutorChat(container) {
    if (!container) return;
    var savedKey = getApiKey();

    container.innerHTML =
      '<div class="card" style="border:2px solid #10b981; border-radius:16px; margin-top:12px;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">' +
          '<div>' +
            '<h3 class="hindi" style="margin:0;">💬 हिंदी AI मित्र (TS Second Language Tutor)</h3>' +
            '<div style="font-size:0.82rem; color:#475569;">తెలుగు వివరణతో హిందీ సంభాషణ, వ్యాకరణం & పాఠాల సహాయం</div>' +
          '</div>' +
          '<div style="display:flex; gap:8px; align-items:center;">' +
            '<select id="dhmChatClass" style="margin:0; width:auto; padding:6px 10px;">' +
              '<option value="6">Class 6</option>' +
              '<option value="7">Class 7</option>' +
              '<option value="8">Class 8</option>' +
              '<option value="9">Class 9</option>' +
              '<option value="10" selected>Class 10</option>' +
            '</select>' +
            '<button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.8rem;" onclick="DHM_CHAT.clear()">🗑️ Clear</button>' +
            '<button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.8rem;" onclick="DHM_CHAT.close()">✕ Close</button>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; background:#fffbeb; border:1px solid #fcd34d; border-radius:10px; padding:8px 10px; margin-bottom:10px;">' +
          '<span style="font-size:0.8rem; font-weight:700; color:#92400e;">🔑 Gemini Key (AQ...):</span>' +
          '<input type="password" id="dhmChatApiKeyInput" value="' + esc(savedKey) + '" placeholder="Paste AQ... API key" style="margin:0; flex:1; min-width:180px; padding:6px 10px;" />' +
          '<button type="button" class="btn btn-secondary" style="padding:6px 12px; font-size:0.8rem;" onclick="DHM_CHAT.saveKey()">Save</button>' +
        '</div>' +

        '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
          '<button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.78rem;" onclick="DHM_CHAT.send(\'मैं स्कूल जाता हूँ और मैं स्कूल जाती हूँ में क्या अंतर है? तेलुगु में समझाएं।\')">लड़का / लड़की वाक्य</button>' +
          '<button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.78rem;" onclick="DHM_CHAT.send(\'बरसते बादल और ईदगाह पाठ के 3 आसान प्रश्न-उत्तर तेलुगु अर्थ सहित बताएं।\')">Class 10 पाठ अभ्यास</button>' +
          '<button type="button" class="btn btn-outline" style="padding:6px 10px; font-size:0.78rem;" onclick="DHM_CHAT.send(\'आँखों का तारा होना और नौ दो ग्यारह होना मुहावरों का अर्थ और वाक्य तेलुगु में बताएं।\')">मुहावरे अभ्यास</button>' +
        '</div>' +

        '<div id="dhmChatMessages" style="max-height:320px; overflow-y:auto; padding:8px; border:1px solid #e2e8f0; border-radius:12px; background:#ffffff; margin-bottom:10px;"></div>' +

        '<div style="display:flex; gap:8px;">' +
          '<input id="dhmChatInput" class="hindi" placeholder="अपना प्रश्न हिंदी या तेलुगु में लिखें..." style="margin:0; flex:1;" onkeydown="if(event.key===\'Enter\'){DHM_CHAT.send();}" />' +
          '<button type="button" id="dhmChatSendBtn" class="btn btn-primary" onclick="DHM_CHAT.send()">भेजें ➤</button>' +
        '</div>' +
      '</div>';

    renderMessages();
  }

  function ensureTutorLauncherInjected() {
    var target = findActiveStudentContainer();
    if (!target) return;

    var row = document.getElementById('dhmAiTutorLaunchRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'dhmAiTutorLaunchRow';
      row.style.cssText = 'display:flex; gap:8px; flex-wrap:wrap; margin:8px 0 12px; position:relative; z-index:5;';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.style.cssText = 'min-height:44px; font-weight:700; display:inline-flex; align-items:center; visibility:visible; opacity:1;';
      btn.textContent = '💬 हिंदी AI मित्र';
      btn.onclick = function (ev) {
        if (ev) ev.preventDefault();
        openTutorChat();
      };
      row.appendChild(btn);
    }

    var bar = document.getElementById('stuSubTabsBar') || target.querySelector('.sub-tabs');
    if (bar && bar.parentNode) {
      if (row.parentNode !== bar.parentNode || row.previousElementSibling !== bar) {
        bar.parentNode.insertBefore(row, bar.nextSibling);
      }
    } else if (row.parentNode !== target) {
      target.insertBefore(row, target.firstChild);
    }

    var box = document.getElementById('dhmAiTutorBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'dhmAiTutorBox';
      box.className = 'hidden';
    }
    if (box.parentNode !== row.parentNode || box.previousElementSibling !== row) {
      row.parentNode.insertBefore(box, row.nextSibling);
    }
  }

  function openTutorChat() {
    ensureTutorLauncherInjected();
    var box = document.getElementById('dhmAiTutorBox');
    if (!box) return;
    box.classList.remove('hidden');
    box.style.display = 'block';
    mountTutorChat(box);
    if (box.scrollIntoView) {
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function closeTutorChat() {
    var box = document.getElementById('dhmAiTutorBox');
    if (box) {
      box.classList.add('hidden');
      box.style.display = '';
    }
  }

  function startChatWatcher() {
    ensureTutorLauncherInjected();
    setInterval(ensureTutorLauncherInjected, 500);
  }

  window.DHM_CHAT = {
    open: openTutorChat,
    close: closeTutorChat,
    mount: mountTutorChat,
    send: sendMessage,
    clear: clearChat,
    saveKey: saveChatKey
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startChatWatcher);
  } else {
    startChatWatcher();
  }
})();
