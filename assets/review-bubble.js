(() => {
  const cfg = window.__MA_REVIEW;
  if (!cfg || !cfg.token) return;

  const api = (cfg.api || "").replace(/\/+$/, "");
  const headers = {
    Authorization: "Bearer " + cfg.token,
    "Content-Type": "application/json",
  };

  const style = document.createElement("style");
  style.textContent = `
    #ma-review-root { position: fixed; right: 20px; bottom: 20px; z-index: 9999; display: flex; flex-direction: column; align-items: flex-end; font-family: 'Inter', -apple-system, sans-serif; color: #1A1A18; }
    .ma-rv-pill { display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; background: #F5B700; color: #1A1A18; border: 2px solid #1A1A18; box-shadow: 4px 4px 0 #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; cursor: pointer; transition: border-radius 0.15s ease, background 0.15s ease; }
    .ma-rv-pill:hover { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 #1A1A18; }
    .ma-rv-pill.is-recording { border-radius: 999px; background: #FF4F00; color: #1A1A18; padding: 10px 18px; }
    .ma-rv-pill.is-recording .ma-rv-dot { background: #FFFFFF; border-radius: 50%; animation: ma-rv-pulse 1s infinite; }
    @keyframes ma-rv-pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.35); opacity: 0.6; } }
    .ma-rv-dot { width: 8px; height: 8px; background: #FF4F00; border: 1px solid #1A1A18; display: inline-block; }
    .ma-rv-chat { width: 370px; max-width: calc(100vw - 32px); height: 500px; max-height: calc(100vh - 96px); display: none; flex-direction: column; background: #F4F2EC; border: 2px solid #1A1A18; box-shadow: 6px 6px 0 #1A1A18; margin-bottom: 12px; }
    .ma-rv-chat.is-open { display: flex; }
    .ma-rv-head { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: #1A1A18; color: #F4F2EC; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .ma-rv-mic-hero { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 16px 14px; background: #EAE7DF; border-bottom: 2px solid #1A1A18; text-align: center; }
    .ma-rv-mic-big { width: 64px; height: 64px; border-radius: 50%; border: 2px solid #1A1A18; background: #FF4F00; color: #1A1A18; box-shadow: 4px 4px 0 #1A1A18; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; transition: transform 0.1s ease, box-shadow 0.1s ease; }
    .ma-rv-mic-big:hover { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 #1A1A18; background: #F5B700; }
    .ma-rv-mic-label { font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #1A1A18; }
    .ma-rv-mic-sub { font-size: 11px; color: #5B5A55; }
    .ma-rv-messages { flex: 1; padding: 12px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; font-size: 13px; }
    .ma-rv-msg { padding: 9px 11px; background: #FFFFFF; border: 2px solid #1A1A18; box-shadow: 2px 2px 0 #1A1A18; }
    .ma-rv-msg-head { display: flex; justify-content: space-between; align-items: center; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #5B5A55; margin-bottom: 4px; }
    .ma-rv-author { color: #B83700; font-weight: 700; }
    .ma-rv-pin-badge { display: inline-block; margin-top: 6px; padding: 2px 6px; background: #EAE7DF; border: 1px solid #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #1A1A18; cursor: pointer; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ma-rv-pin-badge:hover { background: #F5B700; }
    .ma-rv-msg-imgs { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
    .ma-rv-msg-imgs img { max-width: 100%; max-height: 140px; border: 1.5px solid #1A1A18; object-fit: contain; background: #F4F2EC; }
    .ma-rv-composer { border-top: 2px solid #1A1A18; background: #EAE7DF; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .ma-rv-previews { display: none; flex-wrap: wrap; gap: 6px; }
    .ma-rv-previews.is-visible { display: flex; }
    .ma-rv-thumb { position: relative; width: 52px; height: 52px; border: 2px solid #1A1A18; background: #FFFFFF; }
    .ma-rv-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .ma-rv-thumb button { position: absolute; top: -6px; right: -6px; width: 18px; height: 18px; border-radius: 50%; border: 1.5px solid #1A1A18; background: #FF4F00; color: #1A1A18; font-size: 10px; font-weight: 700; cursor: pointer; line-height: 1; }
    .ma-rv-row { display: flex; gap: 6px; align-items: flex-end; }
    .ma-rv-input { flex: 1; min-height: 38px; max-height: 96px; padding: 8px; border: 2px solid #1A1A18; font-family: inherit; font-size: 13px; resize: none; background: #FFFFFF; color: #1A1A18; }
    .ma-rv-btn { padding: 8px 12px; border: 2px solid #1A1A18; background: #FF4F00; color: #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; cursor: pointer; white-space: nowrap; }
    .ma-rv-err { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #B83700; display: none; }
    .ma-rv-attached { display: none; align-items: center; justify-content: space-between; gap: 6px; padding: 4px 8px; background: #FFFFFF; border: 1.5px solid #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 10px; }
    .ma-rv-attached.is-visible { display: flex; }
    .ma-rv-highlight { outline: 3px solid #FF4F00 !important; outline-offset: 2px !important; }
    .ma-rv-locked { outline: 3px solid #F5B700 !important; outline-offset: 2px !important; }
    .ma-rv-editbar { display: none; align-items: center; gap: 8px; padding: 8px 12px; margin-bottom: 10px; background: #1A1A18; color: #F4F2EC; border: 2px solid #F5B700; box-shadow: 4px 4px 0 #F5B700; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; }
    .ma-rv-editbar.is-visible { display: flex; }
    .ma-rv-editbtn { padding: 4px 9px; border: 1.5px solid #1A1A18; background: #F5B700; color: #1A1A18; font-family: inherit; font-size: 10px; font-weight: 700; text-transform: uppercase; cursor: pointer; }
    .ma-rv-editbtn--save { background: #FF4F00; }
    body.ma-rv-editing main [contenteditable="true"]:hover { outline: 2px dashed #FF4F00; outline-offset: 2px; cursor: text; }
    body.ma-rv-editing main [contenteditable="true"]:focus { outline: 2px solid #FF4F00; outline-offset: 2px; background: rgba(255, 79, 0, 0.06); }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "ma-review-root";
  root.style.display = "none";
  root.innerHTML = `
    <div class="ma-rv-editbar" id="ma-rv-editbar">
      <span id="ma-rv-edit-status">EDIT TEXT (0)</span>
      <button type="button" class="ma-rv-editbtn ma-rv-editbtn--save" id="ma-rv-edit-save">Save</button>
      <button type="button" class="ma-rv-editbtn" id="ma-rv-edit-done">Done</button>
    </div>
    <div class="ma-rv-chat" id="ma-rv-chat">
      <div class="ma-rv-head">
        <span id="ma-rv-whoami">FEEDBACK</span>
        <div style="display:flex;align-items:center;gap:8px;">
          <button type="button" id="ma-rv-edit-toggle" style="background:#F5B700;border:1.5px solid #F4F2EC;color:#1A1A18;padding:3px 8px;cursor:pointer;font-family:inherit;font-size:10px;font-weight:700;text-transform:uppercase;">Edit Text</button>
          <button type="button" id="ma-rv-close" aria-label="Close feedback chat" style="background:none;border:0;color:#F4F2EC;cursor:pointer;font-family:inherit;font-size:18px;font-weight:700;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;margin:-6px -8px -6px 0;">✕</button>
        </div>
      </div>
      <div class="ma-rv-mic-hero">
        <button type="button" class="ma-rv-mic-big" id="ma-rv-mic" title="Click to talk" aria-label="Click to talk">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
        </button>
        <div class="ma-rv-mic-label">Click to talk — no need to type</div>
        <div class="ma-rv-mic-sub">Hover or click elements while talking to highlight them</div>
      </div>
      <div class="ma-rv-messages" id="ma-rv-list"></div>
      <div class="ma-rv-composer">
        <div class="ma-rv-attached" id="ma-rv-attached">
          <span id="ma-rv-target" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
          <button type="button" id="ma-rv-clear-pin" aria-label="Unlock component" style="background:none;border:0;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div class="ma-rv-previews" id="ma-rv-previews"></div>
        <div class="ma-rv-err" id="ma-rv-err"></div>
        <div class="ma-rv-row">
          <textarea class="ma-rv-input" id="ma-rv-input" rows="1" placeholder="Or type / paste an image (Ctrl/Cmd+V)..."></textarea>
          <button type="button" class="ma-rv-btn" id="ma-rv-submit">Send</button>
        </div>
      </div>
    </div>
    <button type="button" class="ma-rv-pill" id="ma-rv-pill">
      <span class="ma-rv-dot"></span>
      <span id="ma-rv-pill-label">FEEDBACK</span>
    </button>
  `;
  document.body.appendChild(root);

  const chat = document.getElementById("ma-rv-chat");
  const pill = document.getElementById("ma-rv-pill");
  const pillLabel = document.getElementById("ma-rv-pill-label");
  const whoami = document.getElementById("ma-rv-whoami");
  const attachedEl = document.getElementById("ma-rv-attached");
  const targetEl = document.getElementById("ma-rv-target");
  const previewsEl = document.getElementById("ma-rv-previews");
  const inputEl = document.getElementById("ma-rv-input");
  const errEl = document.getElementById("ma-rv-err");
  const listEl = document.getElementById("ma-rv-list");
  const micBtn = document.getElementById("ma-rv-mic");
  const editBar = document.getElementById("ma-rv-editbar");
  const editStatus = document.getElementById("ma-rv-edit-status");
  const editToggleBtn = document.getElementById("ma-rv-edit-toggle");

  let state = {
    viewer: null,
    comments: [],
    pastedImages: [],
    picked: null,
    lockedEl: null,
    hovered: null,
    editing: false,
    editTargets: [],
    recording: false,
    recorder: null,
    recTimer: null,
    recStart: 0,
    recHighlights: [],
  };

  function cssPath(el) {
    if (!el || el === document.body) return "body";
    if (el.id) return "#" + el.id;
    const parts = [];
    let cur = el;
    while (cur && cur !== document.body && parts.length < 4) {
      if (cur.id) { parts.unshift("#" + cur.id); break; }
      let seg = cur.tagName.toLowerCase();
      if (cur.classList && cur.classList.length) seg += "." + cur.classList[0];
      parts.unshift(seg);
      cur = cur.parentElement;
    }
    return parts.join(" > ");
  }

  function sectionOf(el) {
    const sec = el ? el.closest("section[id]") : null;
    return sec ? sec.id : "page";
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderPreviews() {
    if (!state.pastedImages.length) {
      previewsEl.innerHTML = "";
      previewsEl.classList.remove("is-visible");
      return;
    }
    previewsEl.classList.add("is-visible");
    previewsEl.innerHTML = state.pastedImages.map((src, idx) => `
      <div class="ma-rv-thumb">
        <img src="${esc(src)}" alt="Pasted screenshot">
        <button type="button" data-idx="${idx}" aria-label="Remove image">✕</button>
      </div>
    `).join("");
    previewsEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pastedImages.splice(Number(btn.getAttribute("data-idx")), 1);
        renderPreviews();
      });
    });
  }

  function render() {
    const v = state.viewer || { author: "Reviewer", is_anon: false, remaining: null };
    const quota = v.is_anon && v.remaining !== null ? ` · ${v.remaining} left` : "";
    whoami.textContent = `FEEDBACK${quota}`;
    pillLabel.textContent = "FEEDBACK";

    if (!state.comments.length) {
      listEl.innerHTML = '<div style="font-size:12px;color:#5B5A55;">No messages yet. Click the mic above to talk, or type / paste an image below.</div>';
    } else {
      listEl.innerHTML = state.comments.map((c) => {
        const badges = [];
        const seen = new Set();
        const seq = Array.isArray(c.highlights) && c.highlights.length ? c.highlights : (c.selector && c.selector !== "body" ? [{ t_ms: 0, section_id: c.section_id, selector: c.selector }] : []);
        for (const h of seq) {
          if (!h.selector || h.selector === "body" || seen.has(h.selector)) continue;
          seen.add(h.selector);
          const sec = Math.floor((h.t_ms || 0) / 1000);
          const tsTag = h.t_ms ? ` @ ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : "";
          badges.push(`<button type="button" class="ma-rv-pin-badge" data-sel="${esc(h.selector)}">⌖ ${esc(h.section_id || "page")} · ${esc(h.selector)}${tsTag}</button>`);
          if (badges.length >= 4) break;
        }
        const imgs = Array.isArray(c.images) && c.images.length
          ? `<div class="ma-rv-msg-imgs">${c.images.map((u) => `<img src="${esc(u.startsWith("http") ? u : api + u)}" alt="Attached feedback image">`).join("")}</div>`
          : "";
        const ackTag = c.addressed ? ' <span style="color:#236355;font-weight:700;">✓ ADDRESSED</span>' : "";
        return `
          <div class="ma-rv-msg">
            <div class="ma-rv-msg-head">
              <span class="ma-rv-author">${esc(c.author)}${ackTag}</span>
              <span>${esc((c.ts || "").slice(11, 16))}</span>
            </div>
            ${c.comment ? `<div style="white-space:pre-wrap;">${esc(c.comment)}</div>` : ""}
            ${imgs}
            ${badges.length ? `<div style="display:flex;flex-wrap:wrap;gap:4px;">${badges.join("")}</div>` : ""}
          </div>
        `;
      }).join("");
      listEl.scrollTop = listEl.scrollHeight;
    }

    listEl.querySelectorAll(".ma-rv-pin-badge").forEach((badge) => {
      badge.addEventListener("click", () => {
        const sel = badge.getAttribute("data-sel");
        if (!sel) return;
        const target = document.querySelector(sel);
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.classList.add("ma-rv-highlight");
        setTimeout(() => target.classList.remove("ma-rv-highlight"), 1600);
      });
    });
  }

  function setLocked(el) {
    if (state.lockedEl) {
      state.lockedEl.classList.remove("ma-rv-locked");
      state.lockedEl = null;
    }
    if (!el) {
      state.picked = null;
      targetEl.textContent = "";
      attachedEl.classList.remove("is-visible");
      return;
    }
    state.lockedEl = el;
    state.lockedEl.classList.add("ma-rv-locked");
    state.picked = {
      section_id: sectionOf(el),
      selector: cssPath(el),
      text_snippet: (el.innerText || el.alt || "").trim().slice(0, 120),
    };
    targetEl.textContent = `⌖ ${state.picked.section_id} · ${state.picked.selector}`;
    attachedEl.classList.add("is-visible");
  }

  function recordHighlight(el, eventType) {
    const sel = cssPath(el);
    const last = state.recHighlights[state.recHighlights.length - 1];
    if (eventType === "hover" && last && last.selector === sel && last.event === "hover") return;
    state.recHighlights.push({
      t_ms: Math.max(0, Date.now() - state.recStart),
      event: eventType,
      section_id: sectionOf(el),
      selector: sel,
      text_snippet: (el.innerText || el.alt || "").trim().slice(0, 120),
    });
  }

  document.addEventListener("mouseover", (e) => {
    if (state.editing) return;
    const active = state.recording || chat.classList.contains("is-open");
    if (!active || root.contains(e.target)) {
      if (state.hovered) {
        state.hovered.classList.remove("ma-rv-highlight");
        state.hovered = null;
      }
      return;
    }
    if (state.hovered) state.hovered.classList.remove("ma-rv-highlight");
    state.hovered = e.target;
    state.hovered.classList.add("ma-rv-highlight");
    if (state.recording) recordHighlight(e.target, "hover");
  }, true);

  document.addEventListener("click", (e) => {
    if (root.contains(e.target)) return;
    if (state.editing) {
      if (e.target.closest("a")) e.preventDefault();
      return;
    }
    if (state.recording) {
      e.preventDefault();
      e.stopPropagation();
      recordHighlight(e.target, "click");
      return;
    }
    if (chat.classList.contains("is-open")) {
      e.preventDefault();
      e.stopPropagation();
      setLocked(e.target);
      inputEl.focus();
    }
  }, true);

  document.getElementById("ma-rv-clear-pin").addEventListener("click", () => setLocked(null));

  function pendingEdits() {
    const out = [];
    for (const item of state.editTargets) {
      const nowText = (item.el.innerText || "").trim();
      if (nowText && nowText !== item.orig) {
        out.push({ old_text: item.orig, new_text: nowText });
      }
    }
    return out;
  }

  function updateEditStatus() {
    editStatus.textContent = `EDIT TEXT (${pendingEdits().length})`;
  }

  function setEditing(on) {
    state.editing = on;
    document.body.classList.toggle("ma-rv-editing", on);
    editBar.classList.toggle("is-visible", on);
    if (on) {
      setLocked(null);
      chat.classList.remove("is-open");
      state.editTargets = [];
      const nodes = document.querySelectorAll("main h1, main h2, main h3, main p, main li, main a.btn, main .pillar-code, main .fact-val, main .fact-sub, main .fact-label, main .hero-meta-note span, main .callout-bar span:last-child, main .metric-foot span, main .diagram-foot span, main .flow-bar span, main .seq-sub, main .market-remix, main .market-price, main .hw-meta");
      nodes.forEach((el) => {
        const orig = (el.innerText || "").trim();
        if (!orig) return;
        el.setAttribute("contenteditable", "true");
        el.dataset.maOrig = orig;
        el.addEventListener("input", updateEditStatus);
        state.editTargets.push({ el, orig });
      });
      updateEditStatus();
    } else {
      state.editTargets.forEach(({ el }) => {
        el.removeAttribute("contenteditable");
        el.removeEventListener("input", updateEditStatus);
      });
      state.editTargets = [];
    }
  }

  editToggleBtn.addEventListener("click", () => setEditing(!state.editing));
  document.getElementById("ma-rv-edit-done").addEventListener("click", () => setEditing(false));
  document.getElementById("ma-rv-edit-save").addEventListener("click", async () => {
    const edits = pendingEdits();
    if (!edits.length) { setEditing(false); return; }
    editStatus.textContent = "SAVING...";
    try {
      const resp = await fetch(`${api}/inline-edits`, {
        method: "POST",
        headers,
        body: JSON.stringify({ page: location.pathname, edits }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        editStatus.textContent = data.error || `ERR ${resp.status}`;
        return;
      }
      editStatus.textContent = `SAVED ${data.applied} -> REBUILDING`;
      state.editTargets.forEach((item) => { item.orig = (item.el.innerText || "").trim(); });
      setTimeout(() => setEditing(false), 800);
    } catch {
      editStatus.textContent = "SAVE FAILED";
    }
  });

  pill.addEventListener("click", () => {
    if (state.recording && state.recorder) {
      stopRecordingAndSend();
      return;
    }
    chat.classList.toggle("is-open");
    if (chat.classList.contains("is-open")) inputEl.focus();
  });

  document.getElementById("ma-rv-close").addEventListener("click", () => {
    if (state.hovered) {
      state.hovered.classList.remove("ma-rv-highlight");
      state.hovered = null;
    }
    chat.classList.remove("is-open");
  });

  chat.addEventListener("paste", (e) => {
    const items = (e.clipboardData && e.clipboardData.items) || [];
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        e.preventDefault();
        const file = item.getAsFile();
        if (!file || state.pastedImages.length >= 4) continue;
        const reader = new FileReader();
        reader.onload = () => {
          state.pastedImages.push(String(reader.result));
          renderPreviews();
        };
        reader.readAsDataURL(file);
      }
    }
  });

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || "");
        const idx = res.indexOf(",");
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  function stopRecordingAndSend() {
    if (!state.recorder || state.recorder.state === "inactive") return;
    state.recording = false;
    if (state.hovered) {
      state.hovered.classList.remove("ma-rv-highlight");
      state.hovered = null;
    }
    clearInterval(state.recTimer);
    pillLabel.textContent = "TRANSCRIBING...";
    state.recorder.stop();
  }

  micBtn.addEventListener("click", async () => {
    if (state.recording) {
      stopRecordingAndSend();
      return;
    }
    errEl.style.display = "none";
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      errEl.textContent = "Microphone not supported in this browser.";
      errEl.style.display = "block";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const rec = new MediaRecorder(stream);
      state.recorder = rec;
      state.recording = true;
      state.recStart = Date.now();
      state.recHighlights = [];
      chat.classList.remove("is-open");
      pill.classList.add("is-recording");
      pillLabel.textContent = "RECORDING... 0:00 · SEND";
      state.recTimer = setInterval(() => {
        const sec = Math.floor((Date.now() - state.recStart) / 1000);
        const m = Math.floor(sec / 60);
        const s = String(sec % 60).padStart(2, "0");
        pillLabel.textContent = `RECORDING... ${m}:${s} · SEND`;
      }, 500);

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        pill.classList.remove("is-recording");
        try {
          const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
          const audio_b64 = await blobToBase64(blob);
          const body = {
            ...(state.picked || { section_id: "page", selector: "body", text_snippet: "" }),
            audio_b64,
            mime_type: blob.type || "audio/webm",
            highlights: state.recHighlights,
            theme: "light",
            viewport: `${window.innerWidth}x${window.innerHeight}`,
          };
          const resp = await fetch(`${api}/voice`, { method: "POST", headers, body: JSON.stringify(body) });
          const data = await resp.json();
          if (!resp.ok) {
            errEl.textContent = data.error || `Error ${resp.status}`;
            errEl.style.display = "block";
            chat.classList.add("is-open");
            render();
            return;
          }
          state.comments.push(data.comment);
          setLocked(null);
          render();
          chat.classList.add("is-open");
        } catch (err) {
          errEl.textContent = "Voice upload failed.";
          errEl.style.display = "block";
          render();
          chat.classList.add("is-open");
        }
      };
      rec.start();
    } catch (err) {
      errEl.textContent = "Microphone permission denied.";
      errEl.style.display = "block";
    }
  });

  async function submitComment() {
    const comment = inputEl.value.trim();
    if (!comment && !state.pastedImages.length) return;
    errEl.style.display = "none";
    const body = {
      ...(state.picked || { section_id: "page", selector: "body", text_snippet: "" }),
      comment,
      images: state.pastedImages,
      theme: "light",
      viewport: `${window.innerWidth}x${window.innerHeight}`,
    };
    try {
      const resp = await fetch(`${api}/comments`, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await resp.json();
      if (!resp.ok) {
        errEl.textContent = data.error || `Error ${resp.status}`;
        errEl.style.display = "block";
        return;
      }
      state.comments.push(data.comment);
      inputEl.value = "";
      state.pastedImages = [];
      setLocked(null);
      renderPreviews();
      render();
    } catch (err) {
      errEl.textContent = "Review server unreachable.";
      errEl.style.display = "block";
    }
  }

  document.getElementById("ma-rv-submit").addEventListener("click", submitComment);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitComment();
    }
  });

  fetch(`${api}/comments`, { headers })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((data) => {
      state.viewer = data.viewer;
      state.comments = data.comments || [];
      root.style.display = "flex";
      render();
    })
    .catch(() => {
      root.remove();
    });
})();
