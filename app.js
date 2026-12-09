/* ============================================================
 * TOEFL ITP Listening Lab — app logic
 * Web Speech API で話者ごとに声を変える。
 * localStorage に自作問題と成績を保存。
 * AI生成は Cloudflare Worker 経由で Gemini を呼ぶ。
 * ============================================================ */

(function () {
  "use strict";

  // AI生成に使う Cloudflare Worker の URL
  const WORKER_URL = "https://toefl-gen.onami-hiroto-q1.workers.dev/";

  const synth = window.speechSynthesis;
  const ttsSupported = typeof synth !== "undefined" && "SpeechSynthesisUtterance" in window;

  let voices = [];
  let currentQuiz = null;
  let voiceAssign = {};
  let rate = 0.95;
  let speaking = false;

  const STORAGE_CUSTOM = "toefl_itp_custom_quizzes";
  const STORAGE_STATS = "toefl_itp_type_stats";

  const views = {
    picker: document.getElementById("picker"),
    player: document.getElementById("player"),
    editor: document.getElementById("editor"),
  };
  const el = {
    quizListA: document.querySelector('.quiz-list[data-part="A"]'),
    quizListB: document.querySelector('.quiz-list[data-part="B"]'),
    quizListC: document.querySelector('.quiz-list[data-part="C"]'),
    analysis: document.getElementById("analysis"),
    newQuizBtn: document.getElementById("new-quiz-btn"),

    genPart: document.getElementById("gen-part"),
    genLevel: document.getElementById("gen-level"),
    genTopic: document.getElementById("gen-topic"),
    genBtn: document.getElementById("gen-btn"),
    genStatus: document.getElementById("gen-status"),

    quizTitle: document.getElementById("quiz-title"),
    quizPart: document.getElementById("quiz-part"),
    quizLevel: document.getElementById("quiz-level"),
    playBtn: document.getElementById("play-btn"),
    stopBtn: document.getElementById("stop-btn"),
    rate: document.getElementById("rate"),
    rateVal: document.getElementById("rate-val"),
    nowSpeaking: document.getElementById("now-speaking"),
    voiceMap: document.getElementById("voice-map"),
    questions: document.getElementById("questions"),
    checkBtn: document.getElementById("check-btn"),
    showScriptBtn: document.getElementById("show-script-btn"),
    backBtn: document.getElementById("back-btn"),
    result: document.getElementById("result"),
    script: document.getElementById("script"),

    edTitle: document.getElementById("ed-title"),
    edPart: document.getElementById("ed-part"),
    edLevel: document.getElementById("ed-level"),
    edScript: document.getElementById("ed-script"),
    edQuestions: document.getElementById("ed-questions"),
    edAddQ: document.getElementById("ed-add-q"),
    edSave: document.getElementById("ed-save"),
    edCancel: document.getElementById("ed-cancel"),

    ttsWarning: document.getElementById("tts-warning"),
  };

  function loadVoices() {
    const all = synth.getVoices();
    const en = all.filter((v) => /^en(-|_|$)/i.test(v.lang));
    voices = en.length > 0 ? en : all;
  }

  function autoAssignVoices(speakers) {
    const assign = {};
    if (voices.length === 0) return assign;
    speakers.forEach((sp, i) => {
      assign[sp] = voices[i % voices.length].voiceURI;
    });
    assign["Narrator"] = voices[speakers.length % voices.length].voiceURI;
    return assign;
  }

  function voiceByURI(uri) {
    return voices.find((v) => v.voiceURI === uri) || null;
  }

  function speakSequence(items, onDone) {
    if (!ttsSupported) return;
    synth.cancel();
    speaking = true;
    el.playBtn.disabled = true;
    el.nowSpeaking.classList.remove("hidden");

    let i = 0;
    const next = () => {
      if (!speaking || i >= items.length) {
        finishSpeaking();
        if (onDone) onDone();
        return;
      }
      const item = items[i++];
      const u = new SpeechSynthesisUtterance(item.text);
      const v = voiceByURI(voiceAssign[item.speaker]);
      if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = rate;
      u.onstart = () => {
        el.nowSpeaking.innerHTML =
          '<span class="ns-name">' + escapeHtml(item.speaker) + "</span> " +
          '<span class="ns-text">' + escapeHtml(item.text) + "</span>";
      };
      u.onend = next;
      u.onerror = next;
      synth.speak(u);
    };
    next();
  }

  function finishSpeaking() {
    speaking = false;
    el.playBtn.disabled = false;
    el.nowSpeaking.classList.add("hidden");
    el.nowSpeaking.innerHTML = "";
  }

  function stopSpeaking() {
    speaking = false;
    if (ttsSupported) synth.cancel();
    finishSpeaking();
  }

  function show(view) {
    stopSpeaking();
    Object.values(views).forEach((v) => v.classList.add("hidden"));
    views[view].classList.remove("hidden");
    window.scrollTo(0, 0);
  }

  function allQuizzes() {
    return QUIZZES.concat(getCustomQuizzes());
  }

  function renderQuizList() {
    [el.quizListA, el.quizListB, el.quizListC].forEach((n) => (n.innerHTML = ""));
    const map = { A: el.quizListA, B: el.quizListB, C: el.quizListC };
    allQuizzes().forEach((q) => {
      const target = map[q.part];
      if (!target) return;
      const item = document.createElement("div");
      item.className = "quiz-item";
      item.innerHTML =
        '<div><div class="q-title">' + escapeHtml(q.title) + "</div>" +
        '<div class="q-meta">' + q.questions.length + " 問" +
        (q.ai ? " ・ AI生成" : q.custom ? " ・ 自作" : "") + "</div></div>" +
        '<span class="badge level">' + escapeHtml(q.level) + "</span>";
      item.addEventListener("click", () => openQuiz(q));
      target.appendChild(item);
    });
  }

  function openQuiz(quiz) {
    currentQuiz = quiz;
    el.quizTitle.textContent = quiz.title;
    el.quizPart.textContent = "Part " + quiz.part;
    el.quizLevel.textContent = quiz.level;
    el.result.classList.add("hidden");
    el.result.innerHTML = "";
    el.script.classList.add("hidden");
    el.showScriptBtn.textContent = "スクリプトを表示";
    el.checkBtn.disabled = false;

    voiceAssign = autoAssignVoices(quiz.speakers);
    renderVoiceMap(quiz.speakers);
    renderQuestions(quiz);
    show("player");
  }

  function renderVoiceMap(speakers) {
    el.voiceMap.innerHTML = "";
    if (voices.length === 0) {
      el.voiceMap.innerHTML = '<p class="hint">利用できる音声が見つかりませんでした。</p>';
      return;
    }
    const all = speakers.slice();
    all.push("Narrator");
    all.forEach((sp) => {
      const row = document.createElement("div");
      row.className = "voice-row";
      const label = document.createElement("label");
      label.textContent = sp === "Narrator" ? "設問読み上げ" : sp;
      const sel = document.createElement("select");
      voices.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v.voiceURI;
        opt.textContent = v.name + " (" + v.lang + ")";
        if (v.voiceURI === voiceAssign[sp]) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", () => (voiceAssign[sp] = sel.value));
      const tryBtn = document.createElement("button");
      tryBtn.className = "btn ghost try";
      tryBtn.textContent = "試聴";
      tryBtn.addEventListener("click", () => {
        stopSpeaking();
        const u = new SpeechSynthesisUtterance("Hello, this is how I sound.");
        const v = voiceByURI(sel.value);
        if (v) { u.voice = v; u.lang = v.lang; }
        u.rate = rate;
        synth.speak(u);
      });
      row.appendChild(label);
      row.appendChild(sel);
      row.appendChild(tryBtn);
      el.voiceMap.appendChild(row);
    });
  }

  function renderQuestions(quiz) {
    el.questions.innerHTML = "";
    quiz.questions.forEach((q, qi) => {
      const block = document.createElement("div");
      block.className = "question";
      block.dataset.index = qi;
      const typeLabel = (typeof TYPE_LABELS !== "undefined" && TYPE_LABELS[q.type]) || q.type;
      let html =
        '<div class="q-prompt">' + (qi + 1) + ". " + escapeHtml(q.prompt) + "</div>" +
        '<div class="q-type">タイプ: ' + escapeHtml(typeLabel) + "</div>";
      q.choices.forEach((c, ci) => {
        html +=
          '<label class="choice" data-choice="' + ci + '">' +
          '<input type="radio" name="q' + qi + '" value="' + ci + '">' +
          escapeHtml(c) + "</label>";
      });
      block.innerHTML = html;
      el.questions.appendChild(block);
    });
  }

  function checkAnswers() {
    if (!currentQuiz) return;
    let correct = 0;
    const perType = {};

    currentQuiz.questions.forEach((q, qi) => {
      const block = el.questions.querySelector('.question[data-index="' + qi + '"]');
      const picked = block.querySelector('input[name="q' + qi + '"]:checked');
      const pickedVal = picked ? parseInt(picked.value, 10) : -1;

      if (!perType[q.type]) perType[q.type] = { correct: 0, total: 0 };
      perType[q.type].total++;

      block.querySelectorAll(".choice").forEach((ch) => {
        ch.classList.remove("correct", "wrong");
        const ci = parseInt(ch.dataset.choice, 10);
        if (ci === q.answer) ch.classList.add("correct");
        else if (ci === pickedVal) ch.classList.add("wrong");
        ch.querySelector("input").disabled = true;
      });

      if (pickedVal === q.answer) {
        correct++;
        perType[q.type].correct++;
      }

      if (!block.querySelector(".explanation")) {
        const exp = document.createElement("div");
        exp.className = "explanation";
        const mark = pickedVal === q.answer ? "✅ 正解" : "❌ 不正解";
        exp.innerHTML = "<b>" + mark + "</b> — " + escapeHtml(q.explanation || "");
        block.appendChild(exp);
      }
    });

    saveStats(perType);

    const total = currentQuiz.questions.length;
    el.result.classList.remove("hidden");
    el.result.innerHTML =
      "<h3>結果</h3>" +
      '<div class="score-big">' + correct + " / " + total + " 正解</div>" +
      '<p class="hint">成績は端末に記録され、下の「苦手分析」に反映されます。</p>';
    el.checkBtn.disabled = true;
    renderAnalysis();
  }

  function renderScript() {
    if (!currentQuiz) return;
    let html = "";
    currentQuiz.lines.forEach((l) => {
      html += '<div class="line"><b>' + escapeHtml(l.speaker) + ":</b> " + escapeHtml(l.text) + "</div>";
    });
    el.script.innerHTML = html;
  }

  function getStats() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_STATS)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveStats(perType) {
    const stats = getStats();
    Object.keys(perType).forEach((type) => {
      if (!stats[type]) stats[type] = { correct: 0, total: 0 };
      stats[type].correct += perType[type].correct;
      stats[type].total += perType[type].total;
    });
    localStorage.setItem(STORAGE_STATS, JSON.stringify(stats));
  }

  function renderAnalysis() {
    const stats = getStats();
    const types = Object.keys(stats);
    if (types.length === 0) {
      el.analysis.innerHTML =
        '<p class="analysis-empty">まだ記録がありません。問題を解いて「答え合わせ」をすると、設問タイプ別の正答率がここに表示されます。</p>';
      return;
    }

    types.sort((a, b) => rateOf(stats[a]) - rateOf(stats[b]));

    let html = "";
    const weak = [];
    types.forEach((t) => {
      const s = stats[t];
      const pct = Math.round(rateOf(s) * 100);
      const label = (typeof TYPE_LABELS !== "undefined" && TYPE_LABELS[t]) || t;
      let cls = "type-bar";
      if (s.total >= 2 && pct < 50) { cls += " bad"; weak.push(label); }
      else if (s.total >= 2 && pct < 75) { cls += " weak"; weak.push(label); }
      html +=
        '<div class="' + cls + '">' +
        '<div class="tb-head"><span>' + escapeHtml(label) + "</span>" +
        "<span>" + pct + "% (" + s.correct + "/" + s.total + ")</span></div>" +
        '<div class="tb-track"><div class="tb-fill" style="width:' + pct + '%"></div></div>' +
        "</div>";
    });

    if (weak.length > 0) {
      html +=
        '<div class="weak-note">💡 苦手そうなタイプ: <b>' +
        weak.map(escapeHtml).join("、 ") +
        "</b><br>このタイプの設問を重点的に練習しましょう。</div>";
    } else {
      html += '<div class="weak-note">👍 今のところ全タイプで良い正答率です。</div>';
    }

    html += '<button id="reset-stats" class="btn ghost">記録をリセット</button>';
    el.analysis.innerHTML = html;
    const resetBtn = document.getElementById("reset-stats");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("学習記録をすべて削除しますか？")) {
          localStorage.removeItem(STORAGE_STATS);
          renderAnalysis();
        }
      });
    }
  }

  function rateOf(s) {
    return s.total > 0 ? s.correct / s.total : 0;
  }

  function getCustomQuizzes() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CUSTOM)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCustomQuiz(quiz) {
    const list = getCustomQuizzes();
    list.push(quiz);
    localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(list));
  }

  function addEditorQuestion() {
    const idx = el.edQuestions.children.length;
    const wrap = document.createElement("div");
    wrap.className = "ed-q";
    let typeOptions = "";
    Object.keys(TYPE_LABELS).forEach((k) => {
      typeOptions += '<option value="' + k + '">' + TYPE_LABELS[k] + "</option>";
    });
    let choiceRows = "";
    for (let c = 0; c < 4; c++) {
      choiceRows +=
        '<div class="choice-row">' +
        '<input type="radio" name="correct-' + idx + '" value="' + c + '"' + (c === 0 ? " checked" : "") + ">" +
        '<input type="text" class="ed-choice" placeholder="選択肢 ' + (c + 1) + '">' +
        "</div>";
    }
    wrap.innerHTML =
      '<div class="ed-q-head"><b>設問 ' + (idx + 1) + "</b>" +
      '<button class="btn ghost remove-q" type="button">削除</button></div>' +
      '<label class="field">設問文<input type="text" class="ed-prompt" placeholder="What does the man mean?"></label>' +
      '<label class="field">タイプ<select class="ed-type">' + typeOptions + "</select></label>" +
      '<div class="hint">正しい選択肢のラジオボタンを選んでください</div>' +
      choiceRows +
      '<label class="field">解説（任意）<input type="text" class="ed-exp" placeholder="なぜその答えになるか"></label>';
    wrap.querySelector(".remove-q").addEventListener("click", () => {
      wrap.remove();
      renumberEditorQuestions();
    });
    el.edQuestions.appendChild(wrap);
  }

  function renumberEditorQuestions() {
    Array.from(el.edQuestions.children).forEach((w, i) => {
      w.querySelector(".ed-q-head b").textContent = "設問 " + (i + 1);
      w.querySelectorAll('input[type="radio"]').forEach((r) => (r.name = "correct-" + i));
    });
  }

  function openEditor() {
    el.edTitle.value = "";
    el.edPart.value = "A";
    el.edLevel.value = "Beginner";
    el.edScript.value = "";
    el.edQuestions.innerHTML = "";
    addEditorQuestion();
    show("editor");
  }

  function parseScript(text) {
    const lines = [];
    const speakersSet = [];
    text.split("\n").forEach((raw) => {
      const line = raw.trim();
      if (!line) return;
      const m = line.match(/^([^:：]+)[:：]\s*(.+)$/);
      if (m) {
        const sp = m[1].trim();
        lines.push({ speaker: sp, text: m[2].trim() });
        if (!speakersSet.includes(sp)) speakersSet.push(sp);
      } else {
        const sp = lines.length ? lines[lines.length - 1].speaker : "Speaker";
        lines.push({ speaker: sp, text: line });
        if (!speakersSet.includes(sp)) speakersSet.push(sp);
      }
    });
    return { lines, speakers: speakersSet };
  }

  function saveEditorQuiz() {
    const title = el.edTitle.value.trim();
    if (!title) { alert("タイトルを入力してください。"); return; }

    const parsed = parseScript(el.edScript.value);
    if (parsed.lines.length === 0) { alert("スクリプトを入力してください。"); return; }

    const questions = [];
    const qEls = Array.from(el.edQuestions.children);
    for (let i = 0; i < qEls.length; i++) {
      const w = qEls[i];
      const prompt = w.querySelector(".ed-prompt").value.trim();
      if (!prompt) { alert("設問 " + (i + 1) + " の設問文を入力してください。"); return; }
      const choices = Array.from(w.querySelectorAll(".ed-choice")).map((c) => c.value.trim());
      if (choices.some((c) => !c)) { alert("設問 " + (i + 1) + " の選択肢をすべて入力してください。"); return; }
      const correctInput = w.querySelector('input[type="radio"]:checked');
      const answer = correctInput ? parseInt(correctInput.value, 10) : 0;
      const type = w.querySelector(".ed-type").value;
      const exp = w.querySelector(".ed-exp").value.trim();
      questions.push({ prompt, choices, answer, type, explanation: exp });
    }
    if (questions.length === 0) { alert("設問を1つ以上追加してください。"); return; }

    const quiz = {
      id: "custom-" + Date.now(),
      part: el.edPart.value,
      title,
      level: el.edLevel.value,
      speakers: parsed.speakers,
      lines: parsed.lines,
      questions,
      custom: true,
    };
    saveCustomQuiz(quiz);
    renderQuizList();
    openQuiz(quiz);
  }

    function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }


  // AI生成（Cloudflare Worker 経由で Gemini を呼ぶ）
  function setGenStatus(msg, kind) {
    el.genStatus.classList.remove("hidden", "ok", "err");
    if (kind) el.genStatus.classList.add(kind);
    el.genStatus.textContent = msg;
  }

  async function generateQuiz() {
    const part = el.genPart.value;
    const level = el.genLevel.value;
    const topic = el.genTopic.value.trim();

    el.genBtn.disabled = true;
    setGenStatus("生成中… AIが問題を作っています（10〜30秒ほど）", null);

    try {
      const res = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ part, level, topic, count: part === "A" ? 1 : 3 }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setGenStatus("生成に失敗しました: " + (data.error || res.status), "err");
        el.genBtn.disabled = false;
        return;
      }
      if (!data.quiz) {
        setGenStatus("問題が返ってきませんでした。もう一度お試しください。", "err");
        el.genBtn.disabled = false;
        return;
      }

      const quiz = data.quiz;
      quiz.custom = true;
      saveCustomQuiz(quiz);
      renderQuizList();
      setGenStatus("✅ 「" + quiz.title + "」を作成しました。出題画面を開きます。", "ok");
      el.genBtn.disabled = false;
      openQuiz(quiz);
    } catch (e) {
      setGenStatus("通信エラーが発生しました。ネットワークを確認してください。", "err");
      el.genBtn.disabled = false;
    }
  }

  function bindEvents() {
    el.newQuizBtn.addEventListener("click", openEditor);
    el.genBtn.addEventListener("click", generateQuiz);

    el.playBtn.addEventListener("click", () => {
      if (!currentQuiz) return;
      const items = currentQuiz.lines.slice();
      currentQuiz.questions.forEach((q) => {
        items.push({ speaker: "Narrator", text: q.prompt });
      });
      speakSequence(items);
    });
    el.stopBtn.addEventListener("click", stopSpeaking);

    el.rate.addEventListener("input", () => {
      rate = parseFloat(el.rate.value);
      el.rateVal.textContent = rate.toFixed(2) + "x";
    });

    el.checkBtn.addEventListener("click", checkAnswers);
    el.showScriptBtn.addEventListener("click", () => {
      if (el.script.classList.contains("hidden")) {
        renderScript();
        el.script.classList.remove("hidden");
        el.showScriptBtn.textContent = "スクリプトを隠す";
      } else {
        el.script.classList.add("hidden");
        el.showScriptBtn.textContent = "スクリプトを表示";
      }
    });
    el.backBtn.addEventListener("click", () => show("picker"));

    el.edAddQ.addEventListener("click", addEditorQuestion);
    el.edSave.addEventListener("click", saveEditorQuiz);
    el.edCancel.addEventListener("click", () => show("picker"));
  }

  function init() {
    if (!ttsSupported) {
      el.ttsWarning.classList.remove("hidden");
    } else {
      loadVoices();
      if (synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = loadVoices;
      }
      setTimeout(loadVoices, 300);
    }
    bindEvents();
    renderQuizList();
    renderAnalysis();
    el.rateVal.textContent = rate.toFixed(2) + "x";
  }

  document.addEventListener("DOMContentLoaded", init);
})();
