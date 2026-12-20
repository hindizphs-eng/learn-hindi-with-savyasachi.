function renderDevaKeyboardHtml(handlerName) {
  const keys = [
    'अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ',
    'क','ख','ग','घ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण',
    'त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व',
    'श','ष','स','ह','ा','ि','ी','ु','ू','ृ','े','ै','ो','ौ','ं','ः','्','।'
  ];
  const rows = [keys.slice(0, 11), keys.slice(11, 25), keys.slice(25, 39), keys.slice(39)];
  const rowsHtml = rows.map(row =>
    `<div class="ha-kbd-row">${row.map(k =>
      `<button type="button" class="ha-key hindi" onclick="${handlerName}('${k}')">${k}</button>`
    ).join('')}</div>`
  ).join('');

  return `
    <div class="ha-kbd">
      ${rowsHtml}
      <div class="ha-kbd-row">
        <button type="button" class="ha-key ha-key-wide" onclick="${handlerName}('BACKSPACE')">⌫ Backspace</button>
        <button type="button" class="ha-key ha-key-wide" onclick="${handlerName}('CLEAR')">Clear</button>
      </div>
    </div>
  `;
}
function splitAksharas(word) {
  const s = String(word || '');
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const seg = new Intl.Segmenter('hi', { granularity: 'grapheme' });
    return Array.from(seg.segment(s), part => part.segment);
  }
  return Array.from(s);
}

function hEsc(str) {
  return String(str ?? '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const hSay = typeof window.speakHindi === 'function' ? window.speakHindi : () => {};
const hToast = typeof window.showToast === 'function' ? window.showToast : () => {};
const hSfx = typeof window.playSfx === 'function' ? window.playSfx : () => {};
const hConfetti = typeof window.triggerCelebrationConfetti === 'function' ? window.triggerCelebrationConfetti : () => {};
const hAwardXp = typeof window.awardArcadeXp === 'function' ? window.awardArcadeXp : () => {};
function injectStyles() {
    if (document.getElementById('hindiArcadeStyles')) return;
    const style = document.createElement('style');
    style.id = 'hindiArcadeStyles';
    style.textContent = `
      .ha-hub-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(215px,1fr)); gap:12px; margin-bottom:16px; }
      .ha-hub-card {
        border:2px solid #e2e8f0; border-radius:14px; padding:14px; background:#fff; cursor:pointer;
        transition:transform .15s, border-color .15s, box-shadow .15s; text-align:left;
      }
      .ha-hub-card:hover { transform:translateY(-2px); border-color:#059669; box-shadow:0 8px 20px rgba(5,150,105,.12); }
      .ha-hub-card .ha-icon { font-size:1.7rem; margin-bottom:4px; display:block; }
      .ha-hub-card .ha-count { font-size:0.73rem; font-weight:700; color:#047857; background:#d1fae5; padding:2px 8px; border-radius:999px; display:inline-block; margin-top:6px; }
      .ha-topbar { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px; padding-bottom:10px; border-bottom:1.5px solid #e2e8f0; }
      .ha-wordle-grid { display:grid; gap:7px; justify-content:center; margin:12px auto; }
      .ha-wordle-row { display:flex; gap:7px; justify-content:center; }
      .ha-wcell {
        width:56px; height:56px; border:2px solid #cbd5e1; border-radius:10px; display:flex;
        align-items:center; justify-content:center; font-size:1.45rem; font-weight:700; background:#fff;
      }
      .ha-wcell.green { background:#16a34a; border-color:#16a34a; color:#fff; }
      .ha-wcell.yellow { background:#f59e0b; border-color:#f59e0b; color:#fff; }
      .ha-wcell.gray { background:#64748b; border-color:#64748b; color:#fff; }
      .ha-kbd { background:#f8fafc; border:1px solid #cbd5e1; border-radius:12px; padding:8px; margin-top:10px; }
      .ha-kbd-row { display:flex; flex-wrap:wrap; justify-content:center; gap:4px; margin-bottom:4px; }
      .ha-key {
        min-width:34px; height:36px; padding:0 7px; border:1px solid #cbd5e1; border-radius:8px;
        background:#fff; font-size:1.05rem; font-weight:600; cursor:pointer; color:#0f172a;
      }
      .ha-key:hover { background:#ecfdf5; border-color:#059669; }
      .ha-key-wide { min-width:90px; font-size:0.84rem; background:#e2e8f0; }
      .ha-ws-table { border-collapse:collapse; margin:10px auto; user-select:none; }
      .ha-ws-table td {
        width:40px; height:40px; text-align:center; border:1.5px solid #94a3b8;
        font-size:1.15rem; font-weight:700; cursor:pointer; background:#f8fafc;
      }
      .ha-ws-table td.sel { background:#bfdbfe; border-color:#2563eb; }
      .ha-ws-table td.found { background:#bbf7d0; color:#14532d; }
      .ha-num-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(95px,1fr)); gap:7px; max-height:420px; overflow-y:auto; padding:4px; }
      .ha-num-tile {
        border:1.5px solid #cbd5e1; border-radius:10px; padding:8px 6px; text-align:center;
        background:#fff; cursor:pointer; transition:.12s;
      }
      .ha-num-tile:hover { border-color:#059669; background:#ecfdf5; transform:translateY(-1px); }
      .ha-flashcard {
        min-height:220px; border-radius:18px; padding:24px; text-align:center; cursor:pointer;
        display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px;
        background:linear-gradient(135deg,#ffffff,#f0fdf4); border:2px solid #86efac;
        box-shadow:0 10px 24px rgba(5,150,105,.1); transition:transform .2s;
      }
      .ha-flashcard.flipped { background:linear-gradient(135deg,#fffbeb,#fef3c7); border-color:#f59e0b; }
      .ha-type-display { font-size:1.45rem; font-weight:700; letter-spacing:1px; padding:12px; background:#f8fafc; border-radius:12px; border:1px solid #cbd5e1; margin-bottom:10px; }
      .ha-ch-ok { color:#16a34a; }
      .ha-ch-bad { color:#dc2626; background:#fee2e2; border-radius:4px; }
      .ha-ch-rem { color:#64748b; }
      .ha-bucket-grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:12px; }
      .ha-bucket-btn { padding:18px 12px; border-radius:14px; border:2px solid #cbd5e1; background:#fff; font-size:1.1rem; font-weight:700; cursor:pointer; }
      .ha-bucket-btn:hover { border-color:#4f46e5; background:#eef2ff; }
    `;
    document.head.appendChild(style);
  }

  // -------------------- ACTIVITY CATALOG --------------------
  const ACTIVITIES = [
    { id: 'wordle', icon: '🟩', title: 'Hindi Wordle', hi: 'हिंदी वर्डल', count: '50 Words', desc: 'Guess the 3-akshara Hindi word in 6 tries with color clues.' },
    { id: 'hangman', icon: '🎈', title: 'Hindi Hangman', hi: 'शब्द बचाओ', count: '50 Words', desc: 'Save the figure by picking the right Hindi aksharas from clues.' },
    { id: 'wordsearch', icon: '🔍', title: 'Word Search', hi: 'शब्द खोज पहेली', count: '50 Levels', desc: 'Find hidden Hindi words inside a 7×7 Devanagari grid.' },
    { id: 'dictation', icon: '🎧', title: 'Dictation', hi: 'श्रुतलेख (सुनकर लिखें)', count: '50 Items', desc: 'Listen to Hindi audio (Normal/Slow) and type what you hear.' },
    { id: 'typing', icon: '⌨️', title: 'Devanagari Typing', hi: 'देवनागरी टाइपिंग', count: '50 Prompts', desc: 'Practice Hindi typing with a full on-screen Devanagari keyboard.' },
    { id: 'numbers', icon: '🔢', title: 'Numbers 1–100', hi: 'गिनती १ से १००', count: '100 Questions', desc: 'Interactive 1–100 audio chart plus 100-question mastery quiz.' },
    { id: 'time', icon: '🕒', title: 'Telling Time', hi: 'समय बताना', count: '50 Clocks', desc: 'Read live analog clocks in Hindi (बजे, सवा, साढ़े, पौने).' },
    { id: 'money', icon: '🛍️', title: 'Money & Shopping', hi: 'रुपये और बाज़ार', count: '50 Problems', desc: 'Solve real Indian market ₹ bill and change word problems.' },
    { id: 'sorter', icon: '⚖️', title: 'Gender & Plural Sorters', hi: 'लिंग व वचन छाँटें', count: '100 Items', desc: 'Sort 50 nouns by Gender (पुल्लिंग/स्त्रीलिंग) & 50 by Plural.' },
    { id: 'postposition', icon: '✍️', title: 'Postpositions (ने, को, से)', hi: 'कारक चिह्न अभ्यास', count: '50 Sentences', desc: 'Fill in ने, को, or से with instant grammar rule explanations.' },
    { id: 'flashcards', icon: '🃏', title: 'SRS Flashcards', hi: 'स्मृति कार्ड (SRS)', count: '50 Cards', desc: 'Spaced-repetition flashcards with Hindi, English & Telugu.' },
    { id: 'twisters', icon: '🌪️', title: 'Tongue Twisters', hi: 'टंग ट्विस्टर्स', count: '50 Twisters', desc: 'Listen at Slow/Normal/Fast speed and test your voice!' }
  ];

  let activeStageId = 'haStage';
  function getHaStage() {
    return document.getElementById(activeStageId) || document.getElementById('haStage') || document.getElementById('haOwnerStage');
  }

  // -------------------- HUB & NAVIGATION --------------------
  window.haOpenHub = function () {
    const mount = getHaStage();
    if (!mount) return;
    mount.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
          <div>
            <h3>🎮 12 Interactive Hindi Activities (700+ Questions)</h3>
            <p style="font-size:0.84rem; color:#64748b;">Choose any game or lab below. Every activity includes Hindi audio and earns XP!</p>
          </div>
          <span class="badge badge-amber">12 Activities • 50–100 Qs Each</span>
        </div>
        <div class="ha-hub-grid">
          ${ACTIVITIES.map(a => `
            <button type="button" class="ha-hub-card" onclick="haStartActivity('${a.id}')">
              <span class="ha-icon">${a.icon}</span>
              <strong style="font-size:1rem; color:#0f172a;">${a.title}</strong>
              <div class="hindi" style="font-size:0.86rem; color:#047857; font-weight:600;">${a.hi}</div>
              <p style="font-size:0.78rem; color:#64748b; margin-top:4px;">${a.desc}</p>
              <span class="ha-count">${a.count}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  };

  function topBarHtml(title, badgeText) {
    return `
      <div class="ha-topbar">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" style="padding:5px 11px; font-size:0.82rem;" onclick="haOpenHub()">← All 12 Games</button>
          <h3 class="hindi" style="font-size:1.12rem;">${title}</h3>
        </div>
        <span class="badge badge-blue">${badgeText}</span>
      </div>
    `;
  }

  window.haStartActivity = function (id) {
    if (id === 'wordle') startWordle(0);
    else if (id === 'hangman') startHangman(0);
    else if (id === 'wordsearch') startWordSearch(0);
    else if (id === 'dictation') startDictation(0);
    else if (id === 'typing') startTyping(0);
    else if (id === 'numbers') startNumbers('chart');
    else if (id === 'time') startTime(0);
    else if (id === 'money') startMoney(0);
    else if (id === 'sorter') startSorter('gender', 0);
    else if (id === 'postposition') startPostposition(0);
    else if (id === 'flashcards') startFlashcards();
    else if (id === 'twisters') startTwisters(0);
  };

  // ==================== 1. HINDI WORDLE (50 WORDS) ====================
  let wState = null;
  function startWordle(idx) {
    const item = WORDLE_DATA[idx % WORDLE_DATA.length];
    const target = splitAksharas(item[0]);
    wState = { idx: idx % WORDLE_DATA.length, word: item[0], meaning: item[1], te: item[2], target, guesses: [], input: '', done: false, won: false };
    renderWordle();
  }
  function renderWordle() {
    const s = wState;
    const len = s.target.length;
    let rowsHtml = '';
    for (let r = 0; r < 6; r++) {
      let cells = '';
      if (r < s.guesses.length) {
        const g = s.guesses[r];
        cells = g.aksharas.map((ak, i) => `<div class="ha-wcell hindi ${g.colors[i]}">${hEsc(ak)}</div>`).join('');
      } else if (r === s.guesses.length && !s.done) {
        const cur = splitAksharas(s.input);
        for (let c = 0; c < len; c++) cells += `<div class="ha-wcell hindi">${hEsc(cur[c] || '')}</div>`;
      } else {
        for (let c = 0; c < len; c++) cells += `<div class="ha-wcell"></div>`;
      }
      rowsHtml += `<div class="ha-wordle-row">${cells}</div>`;
    }
    const hintPool = shuffle(Array.from(new Set([...s.target, 'क','म','ल','र','न','स','प','ब','त','द','ा','ि','ी','ु','ू']))).slice(0, 12);
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🟩 हिंदी वर्डल (Hindi Wordle)', `Word ${s.idx + 1} / ${WORDLE_DATA.length}`)}
        <p style="font-size:0.85rem; color:#475569; text-align:center;">
          💡 Clue: <strong>${hEsc(s.meaning)}</strong> (${hEsc(s.te)}) • <strong>${len} अक्षर</strong>
          <button type="button" class="btn btn-outline" style="padding:3px 9px; font-size:0.78rem; margin-left:6px;" onclick="haWordleSpeak()">🔊 Audio Hint</button>
        </p>
        <div class="ha-wordle-grid">${rowsHtml}</div>
        ${!s.done ? `
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin:10px 0;">
            <input id="haWordleInp" class="hindi" value="${hEsc(s.input)}" oninput="haWordleInput(this.value)" placeholder="यहाँ ${len} अक्षर का शब्द लिखें..." style="max-width:260px; margin:0; text-align:center; font-size:1.15rem;" />
            <button type="button" class="btn btn-primary" onclick="haWordleSubmit()">Check ✓</button>
          </div>
          <div style="text-align:center; margin-bottom:6px;">
            <small style="color:#64748b;">Quick Akshara Hints:</small><br>
            ${hintPool.map(ak => `<button type="button" class="ha-key hindi" style="margin:2px;" onclick="haWordleKey('${ak}')">${ak}</button>`).join('')}
          </div>
          ${renderDevaKeyboardHtml('haWordleKey')}
        ` : `
          <div class="feedback-bar ${s.won ? 'ok' : 'err'}" style="text-align:center;">
            ${s.won ? `🎉 शाबाश! सही शब्द: <strong>${hEsc(s.word)}</strong> (+20 XP)` : `सही शब्द था: <strong>${hEsc(s.word)}</strong> (${hEsc(s.meaning)})`}
          </div>
          <div style="text-align:center; margin-top:12px; display:flex; gap:8px; justify-content:center;">
            <button type="button" class="btn btn-primary" onclick="haWordleNext()">Next Word (${s.idx + 2}/${WORDLE_DATA.length}) ▶</button>
            <button type="button" class="btn btn-outline" onclick="haWordleRand()">🎲 Random Word</button>
          </div>
        `}
      </div>
    `;
  }
  window.haWordleSpeak = () => hSay(wState.word, 0.85);
  window.haWordleInput = v => { wState.input = v; };
  window.haWordleKey = ch => {
    if (!wState || wState.done) return;
    if (ch === 'CLEAR') wState.input = '';
    else if (ch === 'BACKSPACE') {
      const a = Array.from(wState.input); a.pop(); wState.input = a.join('');
    } else if (ch !== ' ') {
      wState.input += ch;
    }
    renderWordle();
  };
  window.haWordleSubmit = () => {
    const s = wState;
    const guessAk = splitAksharas(s.input);
    if (guessAk.length !== s.target.length) {
      hToast(`कृपया ठीक ${s.target.length} अक्षर का शब्द लिखें।`);
      return;
    }
    const colors = guessAk.map((ak, i) => ak === s.target[i] ? 'green' : s.target.includes(ak) ? 'yellow' : 'gray');
    s.guesses.push({ aksharas: guessAk, colors });
    s.input = '';
    if (colors.every(c => c === 'green')) {
      s.done = true; s.won = true;
      hSfx('fanfare'); hConfetti(); hSay(s.word, 0.9);
      hAwardXp(20, 'Hindi Wordle', s.word, 1, 1);
    } else if (s.guesses.length >= 6) {
      s.done = true; s.won = false;
      hSfx('wrong'); hSay(s.word, 0.85);
    } else {
      hSfx('correct');
    }
    renderWordle();
  };
  window.haWordleNext = () => startWordle(wState.idx + 1);
  window.haWordleRand = () => startWordle(Math.floor(Math.random() * WORDLE_DATA.length));

  // ==================== 2. HINDI HANGMAN (50 WORDS) ====================
  let hmState = null;
  function startHangman(idx) {
    const item = HANGMAN_DATA[idx % HANGMAN_DATA.length];
    const aks = splitAksharas(item[0]);
    const unique = Array.from(new Set(aks));
    const distractors = shuffle(['क','ख','ग','च','ज','ट','त','द','न','प','ब','भ','म','य','र','ल','व','स','ह','कि','मी','रा','ता','नी','पु','सु'].filter(x => !unique.includes(x)));
    const pool = shuffle([...unique, ...distractors.slice(0, Math.max(6, 16 - unique.length))]);
    hmState = { idx: idx % HANGMAN_DATA.length, word: item[0], cat: item[1], hint: item[2], aks, pool, picked: [], wrong: 0, maxWrong: 6, done: false, won: false };
    renderHangman();
  }
  function hangmanSvg(w) {
    return `<svg viewBox="0 0 180 150" width="160" height="135" style="display:block;margin:0 auto;">
      <line x1="20" y1="140" x2="100" y2="140" stroke="#334155" stroke-width="4"/>
      <line x1="50" y1="140" x2="50" y2="15" stroke="#334155" stroke-width="4"/>
      <line x1="50" y1="15" x2="120" y2="15" stroke="#334155" stroke-width="4"/>
      <line x1="120" y1="15" x2="120" y2="35" stroke="#334155" stroke-width="3"/>
      ${w >= 1 ? '<circle cx="120" cy="48" r="13" fill="none" stroke="#dc2626" stroke-width="3"/>' : ''}
      ${w >= 2 ? '<line x1="120" y1="61" x2="120" y2="98" stroke="#dc2626" stroke-width="3"/>' : ''}
      ${w >= 3 ? '<line x1="120" y1="70" x2="98" y2="86" stroke="#dc2626" stroke-width="3"/>' : ''}
      ${w >= 4 ? '<line x1="120" y1="70" x2="142" y2="86" stroke="#dc2626" stroke-width="3"/>' : ''}
      ${w >= 5 ? '<line x1="120" y1="98" x2="102" y2="124" stroke="#dc2626" stroke-width="3"/>' : ''}
      ${w >= 6 ? '<line x1="120" y1="98" x2="138" y2="124" stroke="#dc2626" stroke-width="3"/>' : ''}
    </svg>`;
  }
  function renderHangman() {
    const s = hmState;
    const blanks = s.aks.map(ak =>
      `<span class="ha-wcell hindi ${s.picked.includes(ak) ? 'green' : ''}" style="width:46px;height:46px;font-size:1.25rem;">${s.picked.includes(ak) || s.done ? hEsc(ak) : '_'}</span>`
    ).join('');
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🎈 शब्द बचाओ (Hindi Hangman)', `Word ${s.idx + 1} / ${HANGMAN_DATA.length} • ❤️ ${s.maxWrong - s.wrong} left`)}
        <div style="text-align:center;">
          <span class="badge badge-amber">श्रेणी: ${hEsc(s.cat)}</span>
          <p class="hindi" style="margin:6px 0 10px; font-weight:600; color:#334155;">💡 ${hEsc(s.hint)}</p>
          ${hangmanSvg(s.wrong)}
          <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:6px; margin:12px 0;">${blanks}</div>
        </div>
        ${!s.done ? `
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:6px; margin-top:12px;">
            ${s.pool.map(ak => {
              const used = s.picked.includes(ak);
              return `<button type="button" class="ha-key hindi" style="min-width:44px;height:42px;font-size:1.15rem;${used ? 'opacity:0.35;' : ''}" ${used ? 'disabled' : ''} onclick="haHmPick('${ak}')">${ak}</button>`;
            }).join('')}
          </div>
        ` : `
          <div class="feedback-bar ${s.won ? 'ok' : 'err'}" style="text-align:center;">
            ${s.won ? `🎉 शाबाश! आपने शब्द बचा लिया: <strong>${hEsc(s.word)}</strong> (+15 XP)` : `😢 सही शब्द था: <strong>${hEsc(s.word)}</strong>`}
          </div>
          <div style="text-align:center; margin-top:10px; display:flex; gap:8px; justify-content:center;">
            <button type="button" class="btn btn-outline" onclick="hSay('${hEsc(s.word)}')">🔊 सुनें</button>
            <button type="button" class="btn btn-primary" onclick="haHmNext()">Next Word ▶</button>
          </div>
        `}
      </div>
    `;
  }
  window.haHmPick = ak => {
    const s = hmState;
    if (s.done || s.picked.includes(ak)) return;
    s.picked.push(ak);
    if (s.aks.includes(ak)) {
      hSfx('correct');
      if (s.aks.every(x => s.picked.includes(x))) {
        s.done = true; s.won = true;
        hSfx('fanfare'); hConfetti(); hSay(s.word, 0.9);
        hAwardXp(15, 'Hindi Hangman', s.word, 1, 1);
      }
    } else {
      s.wrong++;
      hSfx('wrong');
      if (s.wrong >= s.maxWrong) { s.done = true; s.won = false; hSay(s.word, 0.85); }
    }
    renderHangman();
  };
  window.haHmNext = () => startHangman(hmState.idx + 1);

  // ==================== 3. WORD SEARCH (50 LEVELS) ====================
  let wsState = null;
  function startWordSearch(idx) {
    const lv = WORDSEARCH_LEVELS[idx % WORDSEARCH_LEVELS.length];
    const words = lv[1].split(',').map(w => w.trim()).filter(Boolean);
    const N = 7;
    const filler = ['क','ख','ग','च','ज','ट','त','द','न','प','ब','म','य','र','ल','व','स','ह'];
    const grid = Array.from({ length: N }, () => Array(N).fill(''));
    const placed = [];
    words.forEach(w => {
      const aks = splitAksharas(w);
      for (let t = 0; t < 80; t++) {
        const horiz = Math.random() < 0.55;
        const r = Math.floor(Math.random() * (horiz ? N : N - aks.length + 1));
        const c = Math.floor(Math.random() * (horiz ? N - aks.length + 1 : N));
        let ok = true;
        for (let k = 0; k < aks.length; k++) {
          const nr = r + (horiz ? 0 : k), nc = c + (horiz ? k : 0);
          if (grid[nr][nc] && grid[nr][nc] !== aks[k]) { ok = false; break; }
        }
        if (ok) {
          const coords = [];
          for (let k = 0; k < aks.length; k++) {
            const nr = r + (horiz ? 0 : k), nc = c + (horiz ? k : 0);
            grid[nr][nc] = aks[k];
            coords.push(nr + ',' + nc);
          }
          placed.push({ word: w, coords, found: false });
          break;
        }
      }
    });
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = filler[Math.floor(Math.random() * filler.length)];
    wsState = { idx: idx % WORDSEARCH_LEVELS.length, theme: lv[0], grid, placed, selected: [], foundCells: {} };
    renderWordSearch();
  }
  function renderWordSearch() {
    const s = wsState;
    const allFound = s.placed.every(p => p.found);
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🔍 शब्द खोज पहेली (Word Search)', `Level ${s.idx + 1} / ${WORDSEARCH_LEVELS.length}`)}
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <strong class="hindi" style="color:#065f46;">${hEsc(s.theme)}</strong>
          <select onchange="haWsJump(this.value)" style="width:auto; margin:0; padding:5px 8px; font-size:0.82rem;">
            ${WORDSEARCH_LEVELS.map((l, i) => `<option value="${i}" ${i === s.idx ? 'selected' : ''}>${hEsc(l[0])}</option>`).join('')}
          </select>
        </div>
        <table class="ha-ws-table">
          ${s.grid.map((row, r) => `<tr>${row.map((cell, c) => {
            const k = r + ',' + c;
            const cls = s.foundCells[k] ? 'found' : s.selected.includes(k) ? 'sel' : '';
            return `<td class="hindi ${cls}" onclick="haWsTap('${k}')">${hEsc(cell)}</td>`;
          }).join('')}</tr>`).join('')}
        </table>
        <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin:12px 0;">
          ${s.placed.map(p => `<span class="badge ${p.found ? '' : 'badge-amber'} hindi" style="font-size:0.95rem; ${p.found ? 'text-decoration:line-through;' : ''}">${p.found ? '✅' : '🔎'} ${hEsc(p.word)}</span>`).join('')}
        </div>
        <div style="text-align:center;">
          <button type="button" class="btn btn-outline" onclick="haWsClear()">Clear Selection</button>
          ${allFound ? `<button type="button" class="btn btn-primary" onclick="haWsJump(${s.idx + 1})">Next Level ▶</button>` : ''}
        </div>
      </div>
    `;
  }
  window.haWsJump = i => startWordSearch(parseInt(i, 10) || 0);
  window.haWsClear = () => { wsState.selected = []; renderWordSearch(); };
  window.haWsTap = key => {
    const s = wsState;
    const pos = s.selected.indexOf(key);
    if (pos !== -1) s.selected.splice(pos, 1); else s.selected.push(key);
    const sig = s.selected.slice().sort().join('|');
    s.placed.forEach(p => {
      if (!p.found && p.coords.slice().sort().join('|') === sig) {
        p.found = true;
        p.coords.forEach(k => { s.foundCells[k] = true; });
        s.selected = [];
        hSfx('correct'); hSay(p.word, 0.9);
        if (s.placed.every(x => x.found)) {
          hSfx('fanfare'); hConfetti();
          hAwardXp(20, 'Word Search', s.theme, s.placed.length, s.placed.length);
        }
      }
    });
    renderWordSearch();
  };

  // ==================== 4. DICTATION — LISTEN & TYPE (50 ITEMS) ====================
  let dictState = null;
  function startDictation(idx) {
    dictState = { idx: idx % DICTATION_DATA.length, input: '', checked: false, ok: false, score: dictState ? dictState.score : 0 };
    renderDictation(true);
  }
  function renderDictation(autoSpeak) {
    const s = dictState;
    const item = DICTATION_DATA[s.idx];
    if (autoSpeak) setTimeout(() => hSay(item[0], 0.85), 200);
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🎧 श्रुतलेख (Listen & Type Dictation)', `Item ${s.idx + 1} / ${DICTATION_DATA.length} • Score: ${s.score}`)}
        <div style="text-align:center; background:#f0fdf4; border:1px solid #86efac; border-radius:12px; padding:16px; margin-bottom:12px;">
          <p style="font-size:0.86rem; color:#166534; margin-bottom:10px;">💡 Meaning Hint: <strong>${hEsc(item[1])}</strong></p>
          <button type="button" class="btn btn-primary" onclick="haDictSay(0.88)">🔊 सुनें (Normal)</button>
          <button type="button" class="btn btn-outline" onclick="haDictSay(0.62)">🐢 धीरे सुनें (Slow)</button>
        </div>
        <input id="haDictInp" class="hindi" value="${hEsc(s.input)}" oninput="haDictInput(this.value)" placeholder="जो सुना वह यहाँ देवनागरी में लिखें..." style="font-size:1.25rem; text-align:center;" />
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-bottom:8px;">
          <button type="button" class="btn btn-primary" onclick="haDictCheck()">✅ जाँचें (Check)</button>
          <button type="button" class="btn btn-secondary" onclick="haDictNext()">Next ▶</button>
        </div>
        ${s.checked ? `
          <div class="feedback-bar ${s.ok ? 'ok' : 'err'}">
            ${s.ok ? '🎉 बिल्कुल सही श्रुतलेख! (+10 XP)' : `❌ सही वर्तनी: <strong class="hindi">${hEsc(item[0])}</strong>`}
          </div>
        ` : ''}
        ${renderDevaKeyboardHtml('haDictKey')}
      </div>
    `;
  }
  window.haDictSay = r => hSay(DICTATION_DATA[dictState.idx][0], r);
  window.haDictInput = v => { dictState.input = v; };
  window.haDictKey = ch => {
    if (ch === 'CLEAR') dictState.input = '';
    else if (ch === 'BACKSPACE') { const a = Array.from(dictState.input); a.pop(); dictState.input = a.join(''); }
    else dictState.input += ch;
    renderDictation(false);
  };
  window.haDictCheck = () => {
    const clean = x => String(x || '').replace(/[।.,!?]/g, '').replace(/\s+/g, ' ').trim();
    const target = DICTATION_DATA[dictState.idx][0];
    dictState.checked = true;
    dictState.ok = clean(dictState.input) === clean(target);
    if (dictState.ok) {
      dictState.score++;
      hSfx('correct'); hAwardXp(10, 'Hindi Dictation', target, 1, 1);
    } else { hSfx('wrong'); }
    renderDictation(false);
  };
  window.haDictNext = () => {
    dictState.idx = (dictState.idx + 1) % DICTATION_DATA.length;
    dictState.input = ''; dictState.checked = false; dictState.ok = false;
    renderDictation(true);
  };

  // ==================== 5. DEVANAGARI TYPING PRACTICE (50 PROMPTS) ====================
  let typState = null;
  function startTyping(idx) {
    typState = { idx: idx % TYPING_DATA.length, typed: '', startTime: 0, done: false, wpm: 0, acc: 100 };
    renderTyping();
  }
  function renderTyping() {
    const s = typState;
    const item = TYPING_DATA[s.idx];
    const targetChars = Array.from(item[0]);
    const typedChars = Array.from(s.typed);
    const preview = targetChars.map((ch, i) => {
      if (i >= typedChars.length) return `<span class="ha-ch-rem">${hEsc(ch)}</span>`;
      return `<span class="${typedChars[i] === ch ? 'ha-ch-ok' : 'ha-ch-bad'}">${hEsc(ch)}</span>`;
    }).join('');
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('⌨️ देवनागरी टाइपिंग अभ्यास (Devanagari Typing)', `Prompt ${s.idx + 1} / ${TYPING_DATA.length}`)}
        <p style="font-size:0.84rem; color:#475569; margin-bottom:8px;">
          Meaning: <strong>${hEsc(item[1])}</strong>
          <button type="button" class="btn btn-outline" style="padding:3px 9px; font-size:0.78rem; margin-left:6px;" onclick="hSay('${hEsc(item[0])}',0.85)">🔊 सुनें</button>
        </p>
        <div class="ha-type-display hindi">${preview}</div>
        <input id="haTypInp" class="hindi" value="${hEsc(s.typed)}" oninput="haTypInput(this.value)" placeholder="ऊपर लिखा हिंदी पाठ टाइप करें या नीचे कीबोर्ड दबाएँ..." style="font-size:1.2rem;" />
        ${s.done ? `
          <div class="feedback-bar ok">
            🎉 शाबाश! पूरा हुआ • गति: <strong>${s.wpm} WPM</strong> • शुद्धता: <strong>${s.acc}%</strong> (+10 XP)
            <button type="button" class="btn btn-primary" style="margin-left:10px;" onclick="haTypNext()">Next Prompt ▶</button>
          </div>
        ` : `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="font-size:0.82rem; color:#64748b;">Typed: ${typedChars.length} / ${targetChars.length} chars</span>
            <button type="button" class="btn btn-outline" style="padding:4px 10px; font-size:0.8rem;" onclick="haTypNext()">Skip ▶</button>
          </div>
        `}
        ${renderDevaKeyboardHtml('haTypKey')}
      </div>
    `;
  }
  function evaluateTyping() {
    const s = typState;
    if (!s.startTime && s.typed.length > 0) s.startTime = Date.now();
    const target = TYPING_DATA[s.idx][0];
    if (s.typed === target && !s.done) {
      s.done = true;
      const mins = Math.max(0.05, (Date.now() - s.startTime) / 60000);
      const words = Math.max(1, target.split(/\s+/).length);
      s.wpm = Math.round(words / mins);
      s.acc = 100;
      hSfx('fanfare'); hSay(target, 0.9);
      hAwardXp(10, 'Devanagari Typing', target, 1, 1);
    }
    renderTyping();
  }
  window.haTypInput = v => { typState.typed = v; evaluateTyping(); };
  window.haTypKey = ch => {
    if (typState.done) return;
    if (ch === 'CLEAR') typState.typed = '';
    else if (ch === 'BACKSPACE') { const a = Array.from(typState.typed); a.pop(); typState.typed = a.join(''); }
    else typState.typed += ch;
    evaluateTyping();
  };
  window.haTypNext = () => startTyping(typState.idx + 1);

  // ==================== 6. NUMBERS 1–100 (100 QUESTIONS) ====================
  let numState = { mode: 'chart', order: [], idx: 0, score: 0, answered: false, ok: false, opts: [] };
  function startNumbers(mode) {
    numState.mode = mode;
    if (mode === 'quiz') {
      numState.order = shuffle(NUMBERS_100);
      numState.idx = 0; numState.score = 0; numState.answered = false;
      buildNumOpts();
    }
    renderNumbers();
  }
  function buildNumOpts() {
    const cur = numState.order[numState.idx];
    const others = shuffle(NUMBERS_100.filter(x => x[0] !== cur[0])).slice(0, 3);
    numState.opts = shuffle([cur, ...others]);
  }
  function renderNumbers() {
    const s = numState;
    let body = '';
    if (s.mode === 'chart') {
      body = `
        <p style="font-size:0.84rem; color:#475569; margin-bottom:10px;">Tap any number from 1 to 100 to hear its Hindi pronunciation:</p>
        <div class="ha-num-grid">
          ${NUMBERS_100.map(n => `
            <div class="ha-num-tile" onclick="hSay('${n[2]}',0.88)">
              <div style="font-size:0.76rem; color:#64748b;">${n[0]}</div>
              <div class="hindi" style="font-size:1.3rem; font-weight:800; color:#065f46;">${n[1]}</div>
              <div class="hindi" style="font-size:0.88rem; font-weight:600;">${n[2]}</div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      const cur = s.order[s.idx];
      body = `
        <div style="text-align:center; background:#f0fdf4; border-radius:14px; padding:18px; margin-bottom:12px;">
          <div style="font-size:0.84rem; color:#475569;">Question ${s.idx + 1} / 100 • Score: ${s.score}</div>
          <div class="hindi" style="font-size:3rem; font-weight:800; color:#047857;">${cur[0]} (${cur[1]})</div>
          <button type="button" class="btn btn-outline" onclick="hSay('${cur[2]}',0.88)">🔊 आवाज़ सुनें</button>
        </div>
        <div class="grid-2">
          ${s.opts.map(o => `<button type="button" class="quiz-option hindi" style="font-size:1.15rem;text-align:center;" ${s.answered ? 'disabled' : ''} onclick="haNumPick(${o[0]})">${o[2]}</button>`).join('')}
        </div>
        ${s.answered ? `
          <div class="feedback-bar ${s.ok ? 'ok' : 'err'}">
            ${s.ok ? `✅ सही! ${cur[0]} = ${cur[2]} (+5 XP)` : `❌ सही उत्तर: ${cur[0]} (${cur[1]}) = <strong>${cur[2]}</strong>`}
          </div>
          <button type="button" class="btn btn-primary" style="margin-top:10px;" onclick="haNumNext()">Next Number ▶</button>
        ` : ''}
      `;
    }
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🔢 हिंदी गिनती १ से १०० (Numbers 1–100)', '100 Numbers & 100 Quiz Qs')}
        <div style="display:flex; gap:8px; margin-bottom:12px; flex-wrap:wrap;">
          <button type="button" class="btn ${s.mode === 'chart' ? 'btn-primary' : 'btn-outline'}" onclick="haNumMode('chart')">📊 1–100 Audio Chart</button>
          <button type="button" class="btn ${s.mode === 'quiz' ? 'btn-primary' : 'btn-outline'}" onclick="haNumMode('quiz')">🎯 100-Question Quiz</button>
        </div>
        ${body}
      </div>
    `;
  }
  window.haNumMode = m => startNumbers(m);
  window.haNumPick = val => {
    const cur = numState.order[numState.idx];
    numState.answered = true;
    numState.ok = val === cur[0];
    if (numState.ok) { numState.score++; hSfx('correct'); hAwardXp(5, null); }
    else hSfx('wrong');
    hSay(cur[2], 0.9);
    renderNumbers();
  };
  window.haNumNext = () => {
    numState.idx = (numState.idx + 1) % 100;
    numState.answered = false;
    buildNumOpts();
    renderNumbers();
  };

  // ==================== 7. TELLING TIME IN HINDI (50 CLOCKS) ====================
  let tmState = null;
  function clockSvg(h, m) {
    const minAng = m * 6;
    const hrAng = ((h % 12) + m / 60) * 30;
    let ticks = '';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 - 90) * Math.PI / 180;
      const x = 90 + 66 * Math.cos(a), y = 90 + 66 * Math.sin(a) + 5;
      ticks += `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${i}</text>`;
    }
    return `<svg viewBox="0 0 180 180" width="175" height="175" style="display:block;margin:0 auto;">
      <circle cx="90" cy="90" r="82" fill="#fffbeb" stroke="#d97706" stroke-width="5"/>
      ${ticks}
      <line x1="90" y1="90" x2="${90 + 42 * Math.sin(hrAng * Math.PI / 180)}" y2="${90 - 42 * Math.cos(hrAng * Math.PI / 180)}" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>
      <line x1="90" y1="90" x2="${90 + 58 * Math.sin(minAng * Math.PI / 180)}" y2="${90 - 58 * Math.cos(minAng * Math.PI / 180)}" stroke="#059669" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="90" cy="90" r="5" fill="#d97706"/>
    </svg>`;
  }
  function startTime(idx) {
    const item = TIME_DATA[idx % TIME_DATA.length];
    tmState = { idx: idx % TIME_DATA.length, h: +item[0], m: +item[1], ans: item[2], opts: shuffle([item[2], item[3], item[4], item[5]]), answered: false, ok: false, score: tmState ? tmState.score : 0 };
    renderTime();
  }
  function renderTime() {
    const s = tmState;
    const digital = `${s.h}:${String(s.m).padStart(2, '0')}`;
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🕒 घड़ी देखकर समय बताएँ (Telling Time in Hindi)', `Clock ${s.idx + 1} / ${TIME_DATA.length} • Score: ${s.score}`)}
        <div style="text-align:center; margin-bottom:12px;">
          ${clockSvg(s.h, s.m)}
          <div style="font-size:1.2rem; font-weight:800; color:#475569; margin-top:6px;">${digital}</div>
          <p class="hindi" style="font-weight:600; margin-top:4px;">घड़ी में कितने बजे हैं?</p>
        </div>
        <div>
          ${s.opts.map(o => `<button type="button" class="quiz-option hindi" ${s.answered ? 'disabled' : ''} data-val="${hEsc(o)}" onclick="haTimePick(this.dataset.val)">${hEsc(o)}</button>`).join('')}
        </div>
        ${s.answered ? `
          <div class="feedback-bar ${s.ok ? 'ok' : 'err'}">
            ${s.ok ? `✅ सही! ${digital} = <strong>${hEsc(s.ans)}</strong> (+10 XP)` : `❌ सही समय: <strong>${hEsc(s.ans)}</strong>`}
          </div>
          <div style="margin-top:10px; display:flex; gap:8px;">
            <button type="button" class="btn btn-outline" onclick="hSay('${hEsc(s.ans)}',0.88)">🔊 सुनें</button>
            <button type="button" class="btn btn-primary" onclick="haTimeNext()">Next Clock ▶</button>
          </div>
        ` : ''}
      </div>
    `;
  }
  window.haTimePick = val => {
    tmState.answered = true;
    tmState.ok = val === tmState.ans;
    if (tmState.ok) { tmState.score++; hSfx('correct'); hAwardXp(10, 'Hindi Time', tmState.ans, 1, 1); }
    else hSfx('wrong');
    hSay(tmState.ans, 0.9);
    renderTime();
  };
  window.haTimeNext = () => startTime(tmState.idx + 1);

  // ==================== 8. MONEY & SHOPPING (50 PROBLEMS) ====================
  let mnState = null;
  function startMoney(idx) {
    const item = MONEY_DATA[idx % MONEY_DATA.length];
    mnState = { idx: idx % MONEY_DATA.length, q: item[0], ans: item[1], opts: shuffle([item[1], item[2], item[3], item[4]]), exp: item[5], answered: false, ok: false, score: mnState ? mnState.score : 0 };
    renderMoney();
  }
  function renderMoney() {
    const s = mnState;
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🛍️ रुपये-पैसे और बाज़ार (Money & Shopping)', `Problem ${s.idx + 1} / ${MONEY_DATA.length} • Score: ${s.score}`)}
        <div style="background:#fffbeb; border:1.5px solid #fcd34d; border-radius:14px; padding:16px; margin-bottom:12px;">
          <p class="hindi" style="font-size:1.15rem; font-weight:700; color:#78350f;">${hEsc(s.q)}</p>
          <button type="button" class="btn btn-outline" style="margin-top:8px; padding:4px 10px; font-size:0.8rem;" data-say="${hEsc(s.q)}" onclick="hSay(this.dataset.say,0.88)">🔊 प्रश्न सुनें</button>
        </div>
        <div class="grid-2">
          ${s.opts.map(o => `<button type="button" class="quiz-option hindi" style="font-size:1.1rem;text-align:center;" ${s.answered ? 'disabled' : ''} data-val="${hEsc(o)}" onclick="haMoneyPick(this.dataset.val)">${hEsc(o)}</button>`).join('')}
        </div>
        ${s.answered ? `
          <div class="feedback-bar ${s.ok ? 'ok' : 'err'}">
            ${s.ok ? `✅ सही उत्तर: <strong>${hEsc(s.ans)}</strong> (+10 XP)` : `❌ सही उत्तर: <strong>${hEsc(s.ans)}</strong>`}
            <div style="font-weight:normal; margin-top:4px;">💡 हल: ${hEsc(s.exp)}</div>
          </div>
          <button type="button" class="btn btn-primary" style="margin-top:10px;" onclick="haMoneyNext()">Next Problem ▶</button>
        ` : ''}
      </div>
    `;
  }
  window.haMoneyPick = val => {
    mnState.answered = true;
    mnState.ok = val === mnState.ans;
    if (mnState.ok) { mnState.score++; hSfx('correct'); hAwardXp(10, 'Money & Shopping', `Q${mnState.idx + 1}`, 1, 1); }
    else hSfx('wrong');
    renderMoney();
  };
  window.haMoneyNext = () => startMoney(mnState.idx + 1);

  // ==================== 9. GENDER & PLURAL SORTERS (50 + 50 = 100 ITEMS) ====================
  let srState = null;
  function startSorter(mode, idx) {
    const bank = mode === 'gender' ? GENDER_DATA : PLURAL_DATA;
    srState = { mode, idx: idx % bank.length, answered: false, ok: false, score: (srState && srState.mode === mode) ? srState.score : 0 };
    renderSorter();
  }
  function renderSorter() {
    const s = srState;
    const bank = s.mode === 'gender' ? GENDER_DATA : PLURAL_DATA;
    const item = bank[s.idx];
    const left = s.mode === 'gender' ? 'पुल्लिंग' : 'एकवचन';
    const right = s.mode === 'gender' ? 'स्त्रीलिंग' : 'बहुवचन';
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('⚖️ लिंग और वचन छाँटें (Gender & Plural Sorters)', `${s.idx + 1} / ${bank.length} • Score: ${s.score}`)}
        <div style="display:flex; gap:8px; margin-bottom:12px;">
          <button type="button" class="btn ${s.mode === 'gender' ? 'btn-primary' : 'btn-outline'}" onclick="haSortMode('gender')">👨👩 लिंग (50 Words)</button>
          <button type="button" class="btn ${s.mode === 'plural' ? 'btn-primary' : 'btn-outline'}" onclick="haSortMode('plural')">1️⃣🔢 वचन (50 Words)</button>
        </div>
        <div style="text-align:center; background:#f8fafc; border:1.5px solid #cbd5e1; border-radius:16px; padding:22px;">
          <div class="hindi" style="font-size:2.4rem; font-weight:800; color:#1e3a8a;">${hEsc(item[0])}</div>
          <button type="button" class="btn btn-outline" style="margin-top:8px; padding:4px 10px; font-size:0.8rem;" onclick="hSay('${hEsc(item[0])}',0.88)">🔊 सुनें</button>
        </div>
        <div class="ha-bucket-grid">
          <button type="button" class="ha-bucket-btn hindi" ${s.answered ? 'disabled' : ''} onclick="haSortPick('${left}')">📂 ${left}</button>
          <button type="button" class="ha-bucket-btn hindi" ${s.answered ? 'disabled' : ''} onclick="haSortPick('${right}')">📂 ${right}</button>
        </div>
        ${s.answered ? `
          <div class="feedback-bar ${s.ok ? 'ok' : 'err'}">
            ${s.ok ? `✅ शाबाश! '${hEsc(item[0])}' — ${hEsc(item[1])} है। (+10 XP)` : `❌ '${hEsc(item[0])}' — <strong>${hEsc(item[1])}</strong> है।`}
            <div class="hindi" style="font-weight:normal; margin-top:4px;">💡 ${hEsc(item[2])}</div>
          </div>
          <button type="button" class="btn btn-primary" style="margin-top:10px;" onclick="haSortNext()">Next Word ▶</button>
        ` : ''}
      </div>
    `;
  }
  window.haSortMode = m => startSorter(m, 0);
  window.haSortPick = bucket => {
    const bank = srState.mode === 'gender' ? GENDER_DATA : PLURAL_DATA;
    const item = bank[srState.idx];
    srState.answered = true;
    srState.ok = bucket === item[1];
    if (srState.ok) { srState.score++; hSfx('correct'); hAwardXp(10, 'Gender/Plural Sorter', item[0], 1, 1); }
    else hSfx('wrong');
    renderSorter();
  };
  window.haSortNext = () => startSorter(srState.mode, srState.idx + 1);

  // ==================== 10. POSTPOSITION FILL-IN-THE-BLANK (50 SENTENCES) ====================
  let ppState = null;
  function startPostposition(idx) {
    ppState = { idx: idx % POSTPOSITION_DATA.length, answered: false, ok: false, score: ppState ? ppState.score : 0 };
    renderPostposition();
  }
  function renderPostposition() {
    const s = ppState;
    const item = POSTPOSITION_DATA[s.idx];
    const full = item[0].replace('___', item[1]);
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('✍️ कारक चिह्न अभ्यास (ने, को, से)', `Sentence ${s.idx + 1} / ${POSTPOSITION_DATA.length} • Score: ${s.score}`)}
        <div style="background:#f0fdf4; border:1.5px solid #86efac; border-radius:14px; padding:18px; text-align:center; margin-bottom:14px;">
          <p class="hindi" style="font-size:1.35rem; font-weight:700; color:#14532d;">${hEsc(s.answered ? full : item[0])}</p>
        </div>
        <div class="grid-3">
          ${['ने', 'को', 'से'].map(opt => `<button type="button" class="ha-bucket-btn hindi" ${s.answered ? 'disabled' : ''} onclick="haPpPick('${opt}')">${opt}</button>`).join('')}
        </div>
        ${s.answered ? `
          <div class="feedback-bar ${s.ok ? 'ok' : 'err'}">
            ${s.ok ? `✅ सही उत्तर: <strong>${hEsc(item[1])}</strong> (+10 XP)` : `❌ सही कारक चिह्न: <strong>${hEsc(item[1])}</strong>`}
            <div class="hindi" style="font-weight:normal; margin-top:4px;">💡 नियम: ${hEsc(item[2])}</div>
          </div>
          <div style="margin-top:10px; display:flex; gap:8px;">
            <button type="button" class="btn btn-outline" data-say="${hEsc(full)}" onclick="hSay(this.dataset.say,0.88)">🔊 पूरा वाक्य सुनें</button>
            <button type="button" class="btn btn-primary" onclick="haPpNext()">Next Sentence ▶</button>
          </div>
        ` : ''}
      </div>
    `;
  }
  window.haPpPick = val => {
    const item = POSTPOSITION_DATA[ppState.idx];
    ppState.answered = true;
    ppState.ok = val === item[1];
    if (ppState.ok) { ppState.score++; hSfx('correct'); hAwardXp(10, 'Postpositions', item[1], 1, 1); }
    else hSfx('wrong');
    hSay(item[0].replace('___', item[1]), 0.9);
    renderPostposition();
  };
  window.haPpNext = () => startPostposition(ppState.idx + 1);

  // ==================== 11. FLASHCARDS WITH SPACED REPETITION (50 CARDS) ====================
  const SRS_KEY = 'lhws_srs_flashcards_v1';
  let fcState = { cardIdx: 0, flipped: false };
  function loadSrs() {
    try { return JSON.parse(localStorage.getItem(SRS_KEY) || '{}'); } catch { return {}; }
  }
  function saveSrs(db) {
    try { localStorage.setItem(SRS_KEY, JSON.stringify(db)); } catch (e) {}
  }
  function pickNextDueCard() {
    const db = loadSrs();
    const now = Date.now();
    for (let i = 0; i < FLASHCARDS_DATA.length; i++) {
      const rec = db[i];
      if (!rec || rec.due <= now) return i;
    }
    let soonest = 0, minDue = Infinity;
    for (let i = 0; i < FLASHCARDS_DATA.length; i++) {
      const d = db[i] ? db[i].due : 0;
      if (d < minDue) { minDue = d; soonest = i; }
    }
    return soonest;
  }
  function startFlashcards() {
    fcState.cardIdx = pickNextDueCard();
    fcState.flipped = false;
    renderFlashcards();
  }
  function renderFlashcards() {
    const db = loadSrs();
    const now = Date.now();
    const dueCount = FLASHCARDS_DATA.filter((_, i) => !db[i] || db[i].due <= now).length;
    const masteredCount = FLASHCARDS_DATA.filter((_, i) => db[i] && db[i].interval >= 6).length;
    const c = FLASHCARDS_DATA[fcState.cardIdx];
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🃏 स्मृति कार्ड — Spaced Repetition Flashcards', `Due: ${dueCount} • Mastered: ${masteredCount}/${FLASHCARDS_DATA.length}`)}
        <div class="ha-flashcard ${fcState.flipped ? 'flipped' : ''}" onclick="haFcFlip()">
          ${!fcState.flipped ? `
            <span class="badge">Card ${fcState.cardIdx + 1} / ${FLASHCARDS_DATA.length}</span>
            <div class="hindi" style="font-size:2.6rem; font-weight:800; color:#065f46;">${hEsc(c[0])}</div>
            <div style="font-size:0.95rem; color:#475569;">(${hEsc(c[1])})</div>
            <small style="color:#64748b; margin-top:8px;">👆 Tap card to reveal English, Telugu & Example</small>
          ` : `
            <div class="hindi" style="font-size:1.8rem; font-weight:800; color:#92400e;">${hEsc(c[0])}</div>
            <div style="font-size:1.15rem; font-weight:700; color:#0f172a;">🇬🇧 ${hEsc(c[2])}</div>
            <div style="font-size:1.05rem; font-weight:600; color:#047857;">🇮🇳 తెలుగు: ${hEsc(c[3])}</div>
            <div class="hindi" style="font-size:1rem; background:#fff; padding:8px 14px; border-radius:10px; border:1px solid #fcd34d; margin-top:6px;">"${hEsc(c[4])}"</div>
          `}
        </div>
        <div style="text-align:center; margin:12px 0;">
          <button type="button" class="btn btn-outline" onclick="hSay('${hEsc(c[0])}। ${hEsc(c[4])}',0.88)">🔊 सुनें (Word & Sentence)</button>
        </div>
        ${fcState.flipped ? `
          <p style="text-align:center; font-size:0.82rem; color:#475569; margin-bottom:8px;">How well did you remember this word? (SM-2 Spaced Repetition)</p>
          <div class="grid-4">
            <button type="button" class="btn btn-danger" style="padding:10px;" onclick="haFcRate(1)">🔁 Again (1m)</button>
            <button type="button" class="btn btn-accent" onclick="haFcRate(3)">😅 Hard (1d)</button>
            <button type="button" class="btn btn-primary" onclick="haFcRate(4)">👍 Good (3d)</button>
            <button type="button" class="btn btn-secondary" onclick="haFcRate(5)">⚡ Easy (7d)</button>
          </div>
        ` : ''}
      </div>
    `;
  }
  window.haFcFlip = () => {
    fcState.flipped = !fcState.flipped;
    if (fcState.flipped) hSay(FLASHCARDS_DATA[fcState.cardIdx][0], 0.9);
    renderFlashcards();
  };
  window.haFcRate = quality => {
    const db = loadSrs();
    const cur = db[fcState.cardIdx] || { reps: 0, interval: 0, ef: 2.5, due: 0 };
    let { reps, interval, ef } = cur;
    if (quality < 3) {
      reps = 0; interval = 0;
      cur.due = Date.now() + 60 * 1000;
    } else {
      if (reps === 0) interval = quality === 5 ? 7 : quality === 4 ? 3 : 1;
      else if (reps === 1) interval = 6;
      else interval = Math.round(interval * ef);
      reps++;
      ef = Math.max(1.3, ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
      cur.due = Date.now() + interval * 86400000;
      hAwardXp(8, 'SRS Flashcards', FLASHCARDS_DATA[fcState.cardIdx][0], 1, 1);
    }
    db[fcState.cardIdx] = { reps, interval, ef, due: cur.due };
    saveSrs(db);
    hSfx('correct');
    startFlashcards();
  };

  // ==================== 12. TONGUE TWISTERS (50 TWISTERS) ====================
  let twState = { idx: 0, mastered: {} };
  function startTwisters(idx) {
    twState.idx = idx % TWISTER_DATA.length;
    renderTwisters();
  }
  function renderTwisters() {
    const item = TWISTER_DATA[twState.idx];
    const doneCount = Object.keys(twState.mastered).length;
    getHaStage().innerHTML = `
      <div class="card">
        ${topBarHtml('🌪️ जीभ घुमाने वाले वाक्य (Hindi Tongue Twisters)', `Twister ${twState.idx + 1} / ${TWISTER_DATA.length} • Mastered: ${doneCount}`)}
        <div style="background:linear-gradient(135deg,#eef2ff,#f0fdf4); border:2px solid #a5b4fc; border-radius:16px; padding:20px; text-align:center; margin-bottom:14px;">
          <span class="badge badge-purple">अभ्यास ध्वनि: ${hEsc(item[1])}</span>
          <p class="hindi" style="font-size:1.45rem; font-weight:800; color:#1e1b4b; margin:12px 0;">"${hEsc(item[0])}"</p>
          <p style="font-size:0.86rem; color:#475569;">💡 ${hEsc(item[2])}</p>
        </div>
        <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
          <button type="button" class="btn btn-outline" onclick="haTwSay(0.65)">🐢 Slow</button>
          <button type="button" class="btn btn-primary" onclick="haTwSay(0.92)">🗣️ Normal</button>
          <button type="button" class="btn btn-accent" onclick="haTwSay(1.22)">⚡ Fast Challenge</button>
          <button type="button" class="btn btn-secondary" id="haTwMicBtn" onclick="haTwSpeakCheck(this)">🎙️ Speak & Check</button>
        </div>
        <div id="haTwPronBox" class="pronounce-box hidden" style="margin-bottom:12px;"></div>
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
          <button type="button" class="btn btn-outline" onclick="haTwGo(${twState.idx - 1})">◀ Previous</button>
          <button type="button" class="btn btn-gold" onclick="haTwMark()">✅ I Said It 3x Fast! (+10 XP)</button>
          <button type="button" class="btn btn-primary" onclick="haTwGo(${twState.idx + 1})">Next ▶</button>
        </div>
      </div>
    `;
  }
  window.haTwSay = r => hSay(TWISTER_DATA[twState.idx][0], r);
  window.haTwGo = i => startTwisters((i + TWISTER_DATA.length) % TWISTER_DATA.length);
  window.haTwMark = () => {
    twState.mastered[twState.idx] = true;
    hSfx('fanfare'); hConfetti();
    hAwardXp(10, 'Tongue Twisters', `Twister #${twState.idx + 1}`, 1, 1);
    renderTwisters();
  };
  window.haTwSpeakCheck = btn => {
    const text = TWISTER_DATA[twState.idx][0];
    if (typeof window.checkPronunciationWithMic === 'function') {
      window.checkPronunciationWithMic(text, 'haTwPronBox', btn, `Tongue Twister #${twState.idx + 1}`);
    } else {
      hToast('Use Chrome/Edge with microphone enabled to check pronunciation.');
    }
  };

  // ==================== MOUNT INTO STUDENT & OWNER DASHBOARDS ====================
  function mountHindiArcade() {
    injectStyles();
    const tabsBar = document.getElementById('stuSubTabsBar');
    const stuView = document.getElementById('studentView');

    if (tabsBar && !tabsBar.querySelector('[data-tab="stu-arcade"]')) {
      const btn = document.createElement('button');
      btn.className = 'sub-tab';
      btn.dataset.tab = 'stu-arcade';
      btn.style.cssText = 'border:1.5px solid #059669; background:#ecfdf5; color:#065f46;';
      btn.textContent = '🎮 12 Hindi Games (700+ Qs)';
      btn.onclick = function () { window.switchStuTab('stu-arcade', this); };
      tabsBar.insertBefore(btn, tabsBar.firstChild);
    }

    if (stuView && !document.getElementById('stu-arcade')) {
      const panel = document.createElement('div');
      panel.id = 'stu-arcade';
      panel.className = 'hidden';
      panel.innerHTML = '<div id="haStage"></div>';
      const duoEl = document.getElementById('stu-duolingo');
      if (duoEl && duoEl.parentElement === stuView) stuView.insertBefore(panel, duoEl);
      else stuView.appendChild(panel);
    }

    const origSwitch = window.switchStuTab;
    window.switchStuTab = function (tabId, tabBtn) {
      const arc = document.getElementById('stu-arcade');
      if (arc) arc.classList.add('hidden');
      if (tabId === 'stu-arcade') {
        if (typeof window.stopLightningChallenge === 'function') window.stopLightningChallenge(false);
        ['stu-duolingo', 'stu-pschool', 'stu-lightning', 'stu-lessons', 'stu-quizzes', 'stu-progress', 'stu-levels', 'stu-funzone'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.add('hidden');
        });
        if (arc) arc.classList.remove('hidden');
        if (tabBtn && tabBtn.parentElement) {
          tabBtn.parentElement.querySelectorAll('.sub-tab').forEach(b => b.classList.remove('active'));
          tabBtn.classList.add('active');
        }
        activeStageId = 'haStage';
        window.haOpenHub();
      } else if (typeof origSwitch === 'function') {
        origSwitch(tabId, tabBtn);
      }
    };

    const origOwnSwitch = window.switchOwnTab;
    window.switchOwnTab = function (tabId, tabBtn) {
      const ownArc = document.getElementById('own-arcade');
      if (ownArc) ownArc.classList.add('hidden');
      if (tabId === 'own-arcade') {
        ['own-analytics', 'own-officials', 'own-teachers', 'own-teacher-share', 'own-queries', 'own-content', 'own-quizzes', 'own-activities', 'own-notebooklm', 'own-funzone'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.add('hidden');
        });
        if (ownArc) ownArc.classList.remove('hidden');
        if (tabBtn && tabBtn.parentElement) {
          tabBtn.parentElement.querySelectorAll('.sub-tab').forEach(b => b.classList.remove('active'));
          tabBtn.classList.add('active');
        }
        activeStageId = 'haOwnerStage';
        window.haOpenHub();
      } else if (typeof origOwnSwitch === 'function') {
        origOwnSwitch(tabId, tabBtn);
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountHindiArcade);
  } else {
    mountHindiArcade();
  }
