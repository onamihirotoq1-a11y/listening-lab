:root {
  --bg: #0f172a;
  --panel: #1e293b;
  --panel-2: #273449;
  --text: #e2e8f0;
  --muted: #94a3b8;
  --accent: #38bdf8;
  --accent-2: #0ea5e9;
  --good: #22c55e;
  --bad: #ef4444;
  --warn: #f59e0b;
  --border: #334155;
  --radius: 12px;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Kaku Gothic ProN",
    "Noto Sans JP", Meiryo, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.6;
}

header {
  text-align: center;
  padding: 28px 16px 8px;
}

header h1 {
  margin: 0;
  font-size: 1.6rem;
  background: linear-gradient(90deg, var(--accent), #a78bfa);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.subtitle {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 0.9rem;
}

main {
  max-width: 760px;
  margin: 0 auto;
  padding: 16px;
}

.card {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
  margin-bottom: 16px;
}

.card h2 { margin-top: 0; font-size: 1.15rem; }
.card h3 { font-size: 0.95rem; color: var(--muted); margin: 18px 0 8px; }

.hidden { display: none !important; }

/* ---------- buttons ---------- */
.btn {
  background: var(--accent-2);
  color: #04202f;
  border: none;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: filter 0.15s, transform 0.05s;
}
.btn:hover { filter: brightness(1.08); }
.btn:active { transform: translateY(1px); }
.btn.ghost {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

/* ---------- quiz list ---------- */
.part-group { margin-bottom: 8px; }
.quiz-list { display: flex; flex-direction: column; gap: 8px; }

.quiz-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
  cursor: pointer;
  transition: border-color 0.15s;
}
.quiz-item:hover { border-color: var(--accent); }
.quiz-item .q-title { font-weight: 600; }
.quiz-item .q-meta { font-size: 0.8rem; color: var(--muted); }

.badge {
  display: inline-block;
  font-size: 0.72rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--border);
  color: var(--text);
  white-space: nowrap;
}
.badge.level { background: #3b2f5e; }

#new-quiz-btn { margin-top: 14px; }

/* ---------- player ---------- */
.player-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
}
.player-head h2 { margin: 0; }

.controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 14px;
}
.rate {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--muted);
}
.rate input { accent-color: var(--accent); }

.now-speaking {
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 10px;
  background: var(--panel-2);
  border: 1px solid var(--accent);
}
.now-speaking .ns-name { font-weight: 700; color: var(--accent); }
.now-speaking .ns-text { color: var(--muted); font-size: 0.9rem; }

.voices { margin-top: 14px; }
.voices summary { cursor: pointer; color: var(--accent); font-size: 0.9rem; }
.hint { font-size: 0.8rem; color: var(--muted); }
.voice-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
  flex-wrap: wrap;
}
.voice-row label { min-width: 90px; font-weight: 600; }
.voice-row select { flex: 1; min-width: 180px; }
.voice-row .try { padding: 6px 10px; font-size: 0.8rem; }

select, input[type="text"], textarea {
  background: var(--panel-2);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 0.9rem;
  font-family: inherit;
}
textarea { width: 100%; resize: vertical; }

/* ---------- questions ---------- */
.question {
  border-top: 1px solid var(--border);
  padding-top: 16px;
  margin-top: 16px;
}
.question:first-child { border-top: none; padding-top: 0; margin-top: 0; }
.q-prompt { font-weight: 600; margin-bottom: 4px; }
.q-type { font-size: 0.72rem; color: var(--muted); margin-bottom: 10px; }

.choice {
  display: block;
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px 12px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.choice:hover { border-color: var(--accent); }
.choice input { margin-right: 8px; accent-color: var(--accent); }
.choice.correct { border-color: var(--good); background: rgba(34,197,94,0.12); }
.choice.wrong { border-color: var(--bad); background: rgba(239,68,68,0.12); }

.explanation {
  margin-top: 6px;
  font-size: 0.85rem;
  color: var(--muted);
  background: var(--bg);
  border-left: 3px solid var(--accent);
  padding: 8px 12px;
  border-radius: 0 8px 8px 0;
}

.player-foot {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.result {
  margin-top: 16px;
  padding: 14px;
  border-radius: 10px;
  background: var(--panel-2);
  border: 1px solid var(--border);
}
.result h3 { margin: 0 0 8px; color: var(--text); }
.result .score-big { font-size: 1.4rem; font-weight: 700; }

.script {
  margin-top: 16px;
  padding: 14px;
  border-radius: 10px;
  background: var(--panel-2);
  border: 1px solid var(--border);
  font-size: 0.9rem;
}
.script .line { margin-bottom: 6px; }
.script .line b { color: var(--accent); }

/* ---------- analysis ---------- */
.analysis-empty { color: var(--muted); font-size: 0.9rem; }
.type-bar { margin-bottom: 12px; }
.type-bar .tb-head {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 4px;
}
.type-bar .tb-track {
  height: 10px;
  background: var(--panel-2);
  border-radius: 999px;
  overflow: hidden;
}
.type-bar .tb-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--good);
}
.type-bar.weak .tb-fill { background: var(--warn); }
.type-bar.bad .tb-fill { background: var(--bad); }
.weak-note {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: rgba(245,158,11,0.12);
  border: 1px solid var(--warn);
  font-size: 0.88rem;
}
#reset-stats { margin-top: 12px; font-size: 0.8rem; padding: 6px 12px; }

/* ---------- editor ---------- */
.field { display: block; margin-bottom: 12px; }
.field > :not(:first-child) { margin-top: 4px; }
.field input, .field select, .field textarea { width: 100%; }
.row { display: flex; gap: 12px; }
.row .field { flex: 1; }

.ed-q {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 12px;
  background: var(--panel-2);
}
.ed-q .ed-q-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.ed-q .choice-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.ed-q .choice-row input[type="radio"] { accent-color: var(--good); }
.ed-q .choice-row input[type="text"] { flex: 1; }
.remove-q { font-size: 0.78rem; padding: 4px 10px; }

.warning {
  color: var(--warn);
  text-align: center;
  font-size: 0.9rem;
}

@media (max-width: 520px) {
  .row { flex-direction: column; gap: 0; }
  header h1 { font-size: 1.3rem; }
}
