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
    .ma-rv-pill { display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; background: #F5B700; color: #1A1A18; border: 2px solid #1A1A18; box-shadow: 4px 4px 0 #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; cursor: pointer; }
    .ma-rv-pill:hover { transform: translate(-1px, -1px); box-shadow: 5px 5px 0 #1A1A18; }
    .ma-rv-dot { width: 8px; height: 8px; background: #FF4F00; border: 1px solid #1A1A18; display: inline-block; }
    .ma-rv-chat { width: 360px; max-width: calc(100vw - 32px); height: 460px; max-height: calc(100vh - 96px); display: none; flex-direction: column; background: #F4F2EC; border: 2px solid #1A1A18; box-shadow: 6px 6px 0 #1A1A18; margin-bottom: 12px; }
    .ma-rv-banner { display: none; padding: 8px 12px; margin-bottom: 10px; background: #1A1A18; color: #F4F2EC; border: 2px solid #FF4F00; box-shadow: 4px 4px 0 #FF4F00; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; }
    .ma-rv-banner.is-visible { display: block; }
    [data-theme="dark"] .ma-rv-pill { border-color: #F4F2EC; box-shadow: 4px 4px 0 #FF4F00; }
    [data-theme="dark"] .ma-rv-chat { border-color: #F4F2EC; box-shadow: 6px 6px 0 #FF4F00; }
    .ma-rv-chat.is-open { display: flex; }
    .ma-rv-head { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: #1A1A18; color: #F4F2EC; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .ma-rv-messages { flex: 1; padding: 12px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; font-size: 13px; }
    .ma-rv-msg { padding: 9px 11px; background: #FFFFFF; border: 2px solid #1A1A18; box-shadow: 2px 2px 0 #1A1A18; }
    .ma-rv-msg-head { display: flex; justify-content: space-between; align-items: center; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #5B5A55; margin-bottom: 4px; }
    .ma-rv-author { color: #B83700; font-weight: 700; }
    .ma-rv-pin-badge { display: inline-block; margin-top: 6px; padding: 2px 6px; background: #EAE7DF; border: 1px solid #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #1A1A18; cursor: pointer; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ma-rv-pin-badge:hover { background: #F5B700; }
    .ma-rv-composer { border-top: 2px solid #1A1A18; background: #EAE7DF; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
    .ma-rv-attached { display: none; align-items: center; justify-content: space-between; gap: 6px; padding: 4px 8px; background: #FFFFFF; border: 1.5px solid #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 10px; }
    .ma-rv-attached.is-visible { display: flex; }
    .ma-rv-row { display: flex; gap: 6px; align-items: flex-end; }
    .ma-rv-input { flex: 1; min-height: 38px; max-height: 96px; padding: 8px; border: 2px solid #1A1A18; font-family: inherit; font-size: 13px; resize: none; background: #FFFFFF; color: #1A1A18; }
    .ma-rv-btn { padding: 8px 10px; border: 2px solid #1A1A18; background: #FF4F00; color: #1A1A18; font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; cursor: pointer; white-space: nowrap; }
    .ma-rv-btn--pin { background: #FFFFFF; }
    .ma-rv-btn--pin.is-active { background: #F5B700; }
    .ma-rv-err { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #B83700; display: none; }
    .ma-rv-highlight { outline: 3px solid #FF4F00 !important; outline-offset: 2px !important; }
    body.ma-rv-picking, body.ma-rv-picking * { cursor: crosshair !important; }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "ma-review-root";
  root.innerHTML = `
    <div class="ma-rv-banner" id="ma-rv-banner">PIN MODE: Click any element · Esc to cancel</div>
    <div class="ma-rv-chat" id="ma-rv-chat">
      <div class="ma-rv-head">
        <span id="ma-rv-whoami">REVIEW CHAT</span>
        <button type="button" id="ma-rv-close" aria-label="Close review chat" style="background:none;border:0;color:#F4F2EC;cursor:pointer;font-family:inherit;font-weight:700;">✕</button>
      </div>
      <div class="ma-rv-messages" id="ma-rv-list"></div>
      <div class="ma-rv-composer">
        <div class="ma-rv-attached" id="ma-rv-attached">
          <span id="ma-rv-target" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>
          <button type="button" id="ma-rv-clear-pin" aria-label="Remove pinned element" style="background:none;border:0;cursor:pointer;font-weight:700;">✕</button>
        </div>
        <div class="ma-rv-err" id="ma-rv-err"></div>
        <div class="ma-rv-row">
          <button type="button" class="ma-rv-btn ma-rv-btn--pin" id="ma-rv-pick" title="Click to capture a DOM element">Pin</button>
          <textarea class="ma-rv-input" id="ma-rv-input" rows="1" placeholder="Type feedback (Enter to send)..."></textarea>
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
  const inputEl = document.getElementById("ma-rv-input");
  const errEl = document.getElementById("ma-rv-err");
  const listEl = document.getElementById("ma-rv-list");
  const pickBtn = document.getElementById("ma-rv-pick");
  const bannerEl = document.getElementById("ma-rv-banner");

  let state = { viewer: null, comments: [], picked: null, picking: false, hovered: null };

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

  function render() {
    const v = state.viewer || { author: "Reviewer", is_anon: false, remaining: null };
    const quota = v.is_anon && v.remaining !== null ? ` · ${v.remaining} left` : "";
    whoami.textContent = `${v.author}${quota}`;
    pillLabel.textContent = `FEEDBACK // ${v.author} (${state.comments.length})`;

    if (!state.comments.length) {
      listEl.innerHTML = '<div style="font-size:12px;color:#5B5A55;">No messages yet. Type below or click <strong>Pin</strong> to capture any element on the page.</div>';
    } else {
      listEl.innerHTML = state.comments.map((c) => {
        const hasPin = c.selector && c.selector !== "body";
        const pinHtml = hasPin
          ? `<button type="button" class="ma-rv-pin-badge" data-sel="${esc(c.selector)}">⌖ ${esc(c.section_id || "page")} · ${esc(c.selector)}</button>`
          : "";
        return `
          <div class="ma-rv-msg">
            <div class="ma-rv-msg-head">
              <span class="ma-rv-author">${esc(c.author)}</span>
              <span>${esc((c.ts || "").slice(11, 16))}</span>
            </div>
            <div style="white-space:pre-wrap;">${esc(c.comment)}</div>
            ${pinHtml}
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

  function setPicked(picked) {
    state.picked = picked;
    if (picked) {
      targetEl.textContent = `⌖ ${picked.section_id} · ${picked.selector}`;
      attachedEl.classList.add("is-visible");
    } else {
      targetEl.textContent = "";
      attachedEl.classList.remove("is-visible");
    }
  }

  function stopPicking() {
    state.picking = false;
    pickBtn.classList.remove("is-active");
    bannerEl.classList.remove("is-visible");
    document.body.classList.remove("ma-rv-picking");
    if (state.hovered) {
      state.hovered.classList.remove("ma-rv-highlight");
      state.hovered = null;
    }
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.picking) {
      stopPicking();
      chat.classList.add("is-open");
      inputEl.focus();
    }
  });

  document.addEventListener("mouseover", (e) => {
    if (!state.picking || root.contains(e.target)) return;
    if (state.hovered) state.hovered.classList.remove("ma-rv-highlight");
    state.hovered = e.target;
    state.hovered.classList.add("ma-rv-highlight");
  }, true);

  document.addEventListener("click", (e) => {
    if (!state.picking || root.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    const el = e.target;
    stopPicking();
    setPicked({
      section_id: sectionOf(el),
      selector: cssPath(el),
      text_snippet: (el.innerText || el.alt || "").trim().slice(0, 120),
    });
    chat.classList.add("is-open");
    inputEl.focus();
  }, true);

  pill.addEventListener("click", () => {
    chat.classList.toggle("is-open");
    if (chat.classList.contains("is-open")) inputEl.focus();
  });
  document.getElementById("ma-rv-close").addEventListener("click", () => {
    stopPicking();
    chat.classList.remove("is-open");
  });
  pickBtn.addEventListener("click", () => {
    state.picking = true;
    pickBtn.classList.add("is-active");
    bannerEl.classList.add("is-visible");
    document.body.classList.add("ma-rv-picking");
    chat.classList.remove("is-open");
  });
  document.getElementById("ma-rv-clear-pin").addEventListener("click", () => setPicked(null));

  async function submitComment() {
    const comment = inputEl.value.trim();
    if (!comment) return;
    errEl.style.display = "none";
    const body = {
      ...(state.picked || { section_id: "page", selector: "body", text_snippet: "" }),
      comment,
      theme: document.documentElement.getAttribute("data-theme") || "light",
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
      if (state.viewer && state.viewer.is_anon && data.remaining !== undefined) {
        state.viewer.remaining = data.remaining;
      }
      inputEl.value = "";
      setPicked(null);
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
      render();
    })
    .catch(() => {
      sessionStorage.removeItem("ma_review_token");
      root.remove();
    });
})();
