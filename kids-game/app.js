(function () {
  "use strict";

  /* ============ Navigation ============ */
  const screens = document.querySelectorAll(".screen");
  const gameTitle = document.getElementById("gameTitle");
  const homeBtn = document.getElementById("homeBtn");
  const resetBtn = document.getElementById("resetBtn");
  const titles = {
    home: "✨ Play Studio ✨",
    pizza: "🍕 Pizza Maker",
    dressup: "👗 Dress Up",
    makeup: "💄 Makeup Studio",
    coloring: "🎨 Coloring Book",
  };
  const resetHandlers = {};
  let currentGame = "home";

  function showScreen(name) {
    screens.forEach((s) => (s.hidden = s.id !== name));
    currentGame = name;
    gameTitle.textContent = titles[name] || "";
    homeBtn.hidden = name === "home";
    resetBtn.hidden = name === "home";
  }

  document.querySelectorAll(".game-card").forEach((btn) => {
    btn.addEventListener("click", () => showScreen(btn.dataset.game));
  });
  homeBtn.addEventListener("click", () => showScreen("home"));
  resetBtn.addEventListener("click", () => {
    if (resetHandlers[currentGame]) resetHandlers[currentGame]();
  });

  /* ============ Generic drag engine ============ */
  // Makes `sourceEl` draggable. On drop over an element matching
  // `dropSelector`, calls onDrop(dropTarget, clientX, clientY).
  // The ghost content is produced by `renderGhost(ghostEl)`.
  function enableDrag(sourceEl, { dropSelector, onDrop, renderGhost, ghostClass }) {
    sourceEl.style.touchAction = "none";
    sourceEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost" + (ghostClass ? " " + ghostClass : "");
      if (renderGhost) renderGhost(ghost);
      else ghost.textContent = sourceEl.textContent;
      document.body.appendChild(ghost);
      positionGhost(ghost, e.clientX, e.clientY);

      let lastHover = null;

      function onMove(ev) {
        positionGhost(ghost, ev.clientX, ev.clientY);
        ghost.style.display = "none";
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        ghost.style.display = "";
        const target = el ? el.closest(dropSelector) : null;
        if (target !== lastHover) {
          if (lastHover) lastHover.classList.remove("drop-hover");
          if (target) target.classList.add("drop-hover");
          lastHover = target;
        }
      }

      function onUp(ev) {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("pointercancel", onCancel);
        if (lastHover) lastHover.classList.remove("drop-hover");
        ghost.style.display = "none";
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        ghost.remove();
        const target = el ? el.closest(dropSelector) : null;
        if (target && onDrop) onDrop(target, ev.clientX, ev.clientY);
      }

      function onCancel() {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("pointercancel", onCancel);
        if (lastHover) lastHover.classList.remove("drop-hover");
        ghost.remove();
      }

      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
      document.addEventListener("pointercancel", onCancel);
    });
  }

  function positionGhost(ghost, x, y) {
    ghost.style.left = x + "px";
    ghost.style.top = y + "px";
  }

  function relativePos(container, clientX, clientY) {
    const r = container.getBoundingClientRect();
    return {
      xPct: ((clientX - r.left) / r.width) * 100,
      yPct: ((clientY - r.top) / r.height) * 100,
    };
  }

  /* ================= PIZZA MAKER ================= */
  function initPizza() {
    const palette = document.getElementById("pizzaPalette");
    const base = document.getElementById("pizzaBase");
    const toppingsLayer = document.getElementById("toppingsLayer");
    const sauceLayer = document.getElementById("sauceLayer");
    const cheeseLayer = document.getElementById("cheeseLayer");
    const bakedOverlay = document.getElementById("bakedOverlay");
    const sauceBtn = document.getElementById("sauceBtn");
    const cheeseBtn = document.getElementById("cheeseToggleBtn");
    const bakeBtn = document.getElementById("bakeBtn");

    const TOPPINGS = [
      { type: "pepperoni", shape: true },
      { type: "mushroom", emoji: "🍄" },
      { type: "olive", emoji: "🫒" },
      { type: "pepper", emoji: "🫑" },
      { type: "pineapple", emoji: "🍍" },
      { type: "basil", emoji: "🌿" },
      { type: "cheesebit", shape: true },
    ];

    TOPPINGS.forEach((t) => {
      const item = document.createElement("div");
      item.className = "palette-item";
      if (t.shape) {
        const dot = document.createElement("div");
        dot.className = "topping top-" + t.type;
        dot.style.position = "static";
        dot.style.transform = "none";
        item.appendChild(dot);
      } else {
        item.textContent = t.emoji;
      }
      palette.appendChild(item);

      enableDrag(item, {
        dropSelector: "#pizzaBase",
        renderGhost: (ghost) => {
          if (t.shape) {
            const dot = document.createElement("div");
            dot.className = "topping top-" + t.type;
            dot.style.position = "static";
            dot.style.transform = "none";
            ghost.appendChild(dot);
          } else {
            ghost.textContent = t.emoji;
          }
        },
        onDrop: (target, x, y) => {
          const pos = relativePos(target, x, y);
          if (pos.xPct < -5 || pos.xPct > 105 || pos.yPct < -5 || pos.yPct > 105) return;
          const dx = pos.xPct - 50, dy = pos.yPct - 50;
          if (dx * dx + dy * dy > 50 * 50) return; // keep inside circle
          const el = document.createElement("div");
          el.className = "topping" + (t.shape ? " top-" + t.type : "");
          if (!t.shape) el.textContent = t.emoji;
          el.style.left = pos.xPct + "%";
          el.style.top = pos.yPct + "%";
          el.style.setProperty("--rot", Math.random() * 40 - 20 + "deg");
          el.style.transform = "translate(-50%, -50%) rotate(" + (Math.random() * 40 - 20) + "deg)";
          toppingsLayer.appendChild(el);
        },
      });
    });

    sauceBtn.addEventListener("click", () => {
      sauceLayer.classList.toggle("on");
      sauceBtn.classList.toggle("active-toggle", sauceLayer.classList.contains("on"));
    });
    cheeseBtn.addEventListener("click", () => {
      cheeseLayer.classList.toggle("on");
      cheeseBtn.classList.toggle("active-toggle", cheeseLayer.classList.contains("on"));
    });
    bakeBtn.addEventListener("click", () => {
      const baked = base.classList.toggle("baked");
      bakedOverlay.classList.toggle("on", baked);
      bakeBtn.textContent = baked ? "😋 Yum!" : "🔥 Bake!";
    });

    resetHandlers.pizza = () => {
      toppingsLayer.innerHTML = "";
      sauceLayer.classList.remove("on");
      cheeseLayer.classList.remove("on");
      bakedOverlay.classList.remove("on");
      base.classList.remove("baked");
      sauceBtn.classList.remove("active-toggle");
      cheeseBtn.classList.remove("active-toggle");
      bakeBtn.textContent = "🔥 Bake!";
    };
  }

  /* ================= DRESS UP ================= */
  function initDressUp() {
    const tabsEl = document.getElementById("dressupTabs");
    const paletteEl = document.getElementById("dressupPalette");
    const slotHat = document.getElementById("slotHat");
    const slotAccessory = document.getElementById("slotAccessory");
    const slotTop = document.getElementById("slotTop");
    const slotBottom = document.getElementById("slotBottom");
    const slotShoes = document.getElementById("slotShoes");

    const CATS = [
      { key: "hat", label: "🎩 Hats" },
      { key: "top", label: "👕 Tops" },
      { key: "bottom", label: "🩳 Bottoms" },
      { key: "shoes", label: "👟 Shoes" },
      { key: "accessory", label: "🎀 Extras" },
    ];

    const ITEMS = {
      hat: [
        { emoji: "🎩" }, { emoji: "🧢" }, { emoji: "👑" }, { emoji: "🌼" }, { emoji: "🎀" },
      ],
      accessory: [
        { emoji: "🕶️" }, { emoji: "🧣" }, { emoji: "📿" }, { emoji: "🦋" },
      ],
      shoes: [
        { emoji: "👟" }, { emoji: "👠" }, { emoji: "🥾" }, { emoji: "🩴" }, { emoji: "⛸️" },
      ],
      top: [
        { color: "#ff8fc0", shape: "shirt", label: "Pink Shirt" },
        { color: "#4dabf7", shape: "shirt", label: "Blue Shirt" },
        { color: "#ffd43b", shape: "shirt", label: "Yellow Shirt" },
        { color: "#69db7c", shape: "shirt", label: "Green Shirt" },
        { color: "#e64980", shape: "dress", isDress: true, label: "Pink Dress" },
        { color: "linear-gradient(135deg,#ff8fc0,#a78bfa,#4dabf7)", shape: "dress", isDress: true, label: "Rainbow Dress" },
      ],
      bottom: [
        { color: "#495057", shape: "pants", label: "Black Pants" },
        { color: "#4263eb", shape: "pants", label: "Blue Jeans" },
        { color: "#ff922b", shape: "skirt", label: "Orange Skirt" },
        { color: "#b197fc", shape: "skirt", label: "Purple Skirt" },
      ],
    };

    const SHAPE_CLASSES = ["shape-shirt", "shape-dress", "shape-pants", "shape-skirt"];
    function renderShape(el, item) {
      el.classList.remove(...SHAPE_CLASSES);
      el.classList.add("shape-" + item.shape);
      el.innerHTML = "";
      if (item.shape === "pants") {
        el.style.background = "";
        const l = document.createElement("div");
        const r = document.createElement("div");
        l.className = r.className = "leg";
        l.style.background = r.style.background = item.color;
        el.appendChild(l);
        el.appendChild(r);
      } else {
        el.style.background = item.color;
      }
    }

    let activeCat = "hat";
    function renderTabs() {
      tabsEl.innerHTML = "";
      CATS.forEach((c) => {
        const b = document.createElement("button");
        b.className = "tab-btn" + (c.key === activeCat ? " active" : "");
        b.textContent = c.label;
        b.addEventListener("click", () => {
          activeCat = c.key;
          renderTabs();
          renderPalette();
        });
        tabsEl.appendChild(b);
      });
    }

    function renderPalette() {
      paletteEl.innerHTML = "";
      ITEMS[activeCat].forEach((item) => {
        const wrap = document.createElement("div");
        wrap.className = "palette-item";
        wrap.style.position = "relative";
        if (item.emoji) {
          wrap.textContent = item.emoji;
        } else {
          const swatch = document.createElement("div");
          swatch.style.width = "70%";
          swatch.style.height = "70%";
          renderShape(swatch, item);
          swatch.style.borderRadius = "6px";
          swatch.style.pointerEvents = "none";
          wrap.appendChild(swatch);
        }
        paletteEl.appendChild(wrap);

        enableDrag(wrap, {
          dropSelector: '.char-slot[data-slot="' + activeCat + '"]',
          renderGhost: (ghost) => {
            if (item.emoji) {
              ghost.textContent = item.emoji;
            } else {
              ghost.style.width = "40px";
              ghost.style.height = "40px";
              ghost.style.borderRadius = "6px";
              renderShape(ghost, item);
            }
          },
          onDrop: (target) => {
            applyItem(activeCat, item, target);
          },
        });
      });
    }

    function applyItem(cat, item, target) {
      target.classList.add("filled");
      if (item.emoji) {
        target.innerHTML = "";
        target.textContent = item.emoji;
        target.style.background = "";
        return;
      }
      target.innerHTML = "";
      target.style.background = "";
      renderShape(target, item);
      if (cat === "top") {
        target.classList.toggle("is-dress", !!item.isDress);
        slotBottom.style.display = item.isDress ? "none" : "";
      }
    }

    renderTabs();
    renderPalette();

    resetHandlers.dressup = () => {
      [slotHat, slotAccessory, slotTop, slotBottom, slotShoes].forEach((s) => {
        s.classList.remove("filled", "is-dress", ...SHAPE_CLASSES);
        s.innerHTML = "";
        s.style.background = "";
        s.style.display = "";
      });
    };
  }

  /* ================= MAKEUP STUDIO ================= */
  function initMakeup() {
    const tabsEl = document.getElementById("makeupTabs");
    const paletteEl = document.getElementById("makeupPalette");
    const faceSkin = document.getElementById("faceSkin");
    const hair = document.getElementById("hair");
    const mouth = document.getElementById("mouth");
    const stickerLayer = document.getElementById("stickerLayer");
    const skinTonesEl = document.getElementById("skinTones");

    const SKIN_TONES = ["#ffe0bd", "#ffd9ad", "#f1c27d", "#c68642", "#8d5524"];
    SKIN_TONES.forEach((tone, i) => {
      const b = document.createElement("button");
      b.style.background = tone;
      if (i === 1) b.classList.add("active");
      b.addEventListener("click", () => {
        faceSkin.style.background = tone;
        document.querySelectorAll(".ear").forEach((e) => (e.style.background = tone));
        skinTonesEl.querySelectorAll("button").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
      });
      skinTonesEl.appendChild(b);
    });

    const CATS = [
      { key: "lips", label: "💋 Lips" },
      { key: "eyes", label: "✨ Eyes" },
      { key: "cheeks", label: "🌸 Cheeks" },
      { key: "hair", label: "💇 Hair" },
      { key: "stickers", label: "⭐ Stickers" },
    ];

    const ITEMS = {
      lips: ["#e64980", "#ff8fab", "#ff922b", "#9c36b6", "#d9a86c"],
      eyes: ["#74c0fc", "#b197fc", "#63e6be", "#ffd43b", "#ffa8cc"],
      cheeks: ["#ffb3c6", "#ffc9a3", "#ff9baa"],
      hair: ["#6b4226", "#2b2b2b", "#f5c34d", "#e64980", "#845ef7"],
      stickers: ["⭐", "💫", "❤️", "✨", "🦋", "💎", "🌸"],
    };

    const ZONE_FOR_CAT = { lips: "mouth", eyes: "eyelid", cheeks: "cheek", stickers: "sticker" };

    let activeCat = "lips";
    function renderTabs() {
      tabsEl.innerHTML = "";
      CATS.forEach((c) => {
        const b = document.createElement("button");
        b.className = "tab-btn" + (c.key === activeCat ? " active" : "");
        b.textContent = c.label;
        b.addEventListener("click", () => {
          activeCat = c.key;
          renderTabs();
          renderPalette();
        });
        tabsEl.appendChild(b);
      });
    }

    function renderPalette() {
      // The sticker layer covers the whole face, so it must stay
      // click-through except while actually placing stickers, or it
      // would swallow every drop meant for the mouth/eyelid/cheek zones.
      stickerLayer.style.pointerEvents = activeCat === "stickers" ? "auto" : "none";
      paletteEl.innerHTML = "";
      ITEMS[activeCat].forEach((val) => {
        const item = document.createElement("div");
        item.className = "palette-item";
        const isEmoji = activeCat === "stickers";
        if (isEmoji) {
          item.textContent = val;
        } else {
          item.style.background = val;
          item.style.borderRadius = "50%";
        }
        paletteEl.appendChild(item);

        if (activeCat === "hair") {
          item.addEventListener("click", () => {
            hair.style.background = val;
          });
          return;
        }

        const zone = ZONE_FOR_CAT[activeCat];
        enableDrag(item, {
          dropSelector: '.face-zone[data-zone="' + zone + '"]',
          ghostClass: isEmoji ? "" : "swatch-ghost",
          renderGhost: (ghost) => {
            if (isEmoji) ghost.textContent = val;
            else ghost.style.background = val;
          },
          onDrop: (target, x, y) => {
            if (zone === "sticker") {
              const pos = relativePos(target, x, y);
              const el = document.createElement("div");
              el.className = "sticker";
              el.textContent = val;
              el.style.left = pos.xPct + "%";
              el.style.top = pos.yPct + "%";
              stickerLayer.appendChild(el);
              return;
            }
            const group = target.dataset.zone;
            document.querySelectorAll('.face-zone[data-zone="' + group + '"]').forEach((z) => {
              z.style.background = val;
              z.style.opacity = "0.85";
            });
          },
        });
      });
    }

    renderTabs();
    renderPalette();

    resetHandlers.makeup = () => {
      faceSkin.style.background = "";
      document.querySelectorAll(".ear").forEach((e) => (e.style.background = ""));
      skinTonesEl.querySelectorAll("button").forEach((x, i) => x.classList.toggle("active", i === 1));
      hair.style.background = "";
      document.querySelectorAll(".face-zone").forEach((z) => {
        z.style.background = "transparent";
        z.style.opacity = "";
      });
      mouth.style.background = "transparent";
      stickerLayer.innerHTML = "";
    };
  }

  /* ================= COLORING BOOK ================= */
  function initColoring() {
    const canvas = document.getElementById("coloringCanvas");
    const paletteEl = document.getElementById("colorPalette");
    const pageLabel = document.getElementById("pageLabel");
    const prevBtn = document.getElementById("prevPage");
    const nextBtn = document.getElementById("nextPage");
    const clearBtn = document.getElementById("clearColoring");

    const COLORS = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#38d9a9", "#4dabf7", "#748ffc", "#b197fc", "#f783ac", "#a97155", "#495057", "#ffffff"];

    const PAGES = [
      {
        name: "Sunny Sky",
        svg: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <rect data-fillable="true" x="0" y="0" width="400" height="300" fill="#ffffff"/>
          <circle data-fillable="true" cx="335" cy="55" r="32" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <g stroke="#343a40" stroke-width="3" pointer-events="none">
            <line x1="335" y1="10" x2="335" y2="0"/>
            <line x1="380" y1="55" x2="392" y2="55"/>
            <line x1="365" y1="20" x2="372" y2="12"/>
            <line x1="365" y1="90" x2="372" y2="98"/>
            <line x1="305" y1="20" x2="298" y2="12"/>
          </g>
          <g>
            <circle data-fillable="true" data-group="cloud1" cx="70" cy="60" r="20" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
            <circle data-fillable="true" data-group="cloud1" cx="95" cy="55" r="26" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
            <circle data-fillable="true" data-group="cloud1" cx="120" cy="65" r="18" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          </g>
          <g>
            <circle data-fillable="true" data-group="cloud2" cx="220" cy="40" r="14" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
            <circle data-fillable="true" data-group="cloud2" cx="238" cy="36" r="18" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
            <circle data-fillable="true" data-group="cloud2" cx="254" cy="42" r="12" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          </g>
          <path data-fillable="true" data-fillmode="stroke" d="M -40 300 A 190 190 0 0 1 350 300" fill="none" stroke="#e9ecef" stroke-width="16"/>
          <path data-fillable="true" data-fillmode="stroke" d="M -20 300 A 170 170 0 0 1 330 300" fill="none" stroke="#e9ecef" stroke-width="16"/>
          <path data-fillable="true" data-fillmode="stroke" d="M 0 300 A 150 150 0 0 1 310 300" fill="none" stroke="#e9ecef" stroke-width="16"/>
          <path data-fillable="true" data-fillmode="stroke" d="M 20 300 A 130 130 0 0 1 290 300" fill="none" stroke="#e9ecef" stroke-width="16"/>
          <path data-fillable="true" d="M0,300 L0,255 Q100,225 200,255 T400,255 L400,300 Z" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <g>
            <circle data-fillable="true" data-group="flower1petals" cx="80" cy="270" r="10" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
            <circle data-fillable="true" data-group="flower1petals" cx="96" cy="270" r="10" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
            <circle data-fillable="true" data-group="flower1petals" cx="88" cy="258" r="10" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
            <circle data-fillable="true" data-group="flower1petals" cx="88" cy="282" r="10" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
          </g>
          <circle data-fillable="true" data-group="flower1center" cx="88" cy="270" r="7" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
          <g>
            <circle data-fillable="true" data-group="flower2petals" cx="300" cy="278" r="9" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
            <circle data-fillable="true" data-group="flower2petals" cx="315" cy="278" r="9" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
            <circle data-fillable="true" data-group="flower2petals" cx="307.5" cy="267" r="9" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
            <circle data-fillable="true" data-group="flower2petals" cx="307.5" cy="289" r="9" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
          </g>
          <circle data-fillable="true" data-group="flower2center" cx="307.5" cy="278" r="6" fill="#ffffff" stroke="#343a40" stroke-width="2"/>
          <g>
            <ellipse data-fillable="true" data-group="butterflyWings" cx="180" cy="140" rx="16" ry="22" fill="#ffffff" stroke="#343a40" stroke-width="2.5" transform="rotate(-20 180 140)"/>
            <ellipse data-fillable="true" data-group="butterflyWings" cx="212" cy="140" rx="16" ry="22" fill="#ffffff" stroke="#343a40" stroke-width="2.5" transform="rotate(20 212 140)"/>
          </g>
          <ellipse cx="196" cy="140" rx="4" ry="20" fill="#343a40" pointer-events="none"/>
        </svg>`,
      },
      {
        name: "Happy Cat",
        svg: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <rect data-fillable="true" x="0" y="0" width="400" height="300" fill="#ffffff"/>
          <circle data-fillable="true" cx="345" cy="45" r="26" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <rect data-fillable="true" x="0" y="250" width="400" height="50" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <path data-fillable="true" d="M120,200 Q90,150 130,120 Q160,140 155,175 Z" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <ellipse data-fillable="true" cx="200" cy="205" rx="85" ry="65" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <circle data-fillable="true" cx="200" cy="120" r="62" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          <g>
            <polygon data-fillable="true" data-group="catEars" points="155,75 170,25 195,70" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
            <polygon data-fillable="true" data-group="catEars" points="245,75 230,25 205,70" fill="#ffffff" stroke="#343a40" stroke-width="3"/>
          </g>
          <g pointer-events="none">
            <circle cx="178" cy="115" r="7" fill="#343a40"/>
            <circle cx="222" cy="115" r="7" fill="#343a40"/>
            <polygon points="196,132 204,132 200,140" fill="#ff9baa"/>
            <path d="M200,140 Q200,148 192,150" fill="none" stroke="#343a40" stroke-width="2"/>
            <path d="M200,140 Q200,148 208,150" fill="none" stroke="#343a40" stroke-width="2"/>
            <g stroke="#343a40" stroke-width="1.5">
              <line x1="150" y1="130" x2="115" y2="122"/>
              <line x1="150" y1="138" x2="113" y2="138"/>
              <line x1="150" y1="146" x2="115" y2="154"/>
              <line x1="250" y1="130" x2="285" y2="122"/>
              <line x1="250" y1="138" x2="287" y2="138"/>
              <line x1="250" y1="146" x2="285" y2="154"/>
            </g>
          </g>
          <g>
            <ellipse data-fillable="true" data-group="catPaws" cx="165" cy="258" rx="16" ry="12" fill="#ffffff" stroke="#343a40" stroke-width="2.5"/>
            <ellipse data-fillable="true" data-group="catPaws" cx="235" cy="258" rx="16" ry="12" fill="#ffffff" stroke="#343a40" stroke-width="2.5"/>
          </g>
        </svg>`,
      },
    ];

    let pageIndex = 0;

    COLORS.forEach((c) => {
      const item = document.createElement("div");
      item.className = "palette-item";
      item.style.background = c;
      item.style.borderRadius = "50%";
      item.style.border = c === "#ffffff" ? "3px solid #dee2e6" : "3px solid #fff";
      paletteEl.appendChild(item);

      item.addEventListener("click", () => {
        paletteEl.querySelectorAll(".palette-item").forEach((p) => p.classList.remove("selected"));
        item.classList.add("selected");
        selectedColor = c;
      });

      enableDrag(item, {
        dropSelector: "[data-fillable]",
        ghostClass: "swatch-ghost",
        renderGhost: (ghost) => {
          ghost.style.background = c;
        },
        onDrop: (target) => fillTarget(target, c),
      });
    });

    let selectedColor = COLORS[0];

    function fillTarget(target, color) {
      const group = target.dataset.group;
      const svgRoot = target.closest("svg");
      const els = group ? svgRoot.querySelectorAll('[data-group="' + group + '"]') : [target];
      els.forEach((el) => {
        if (el.dataset.fillmode === "stroke") el.setAttribute("stroke", color);
        else el.setAttribute("fill", color);
      });
    }

    canvas.addEventListener("click", (e) => {
      const target = e.target.closest("[data-fillable]");
      if (target) fillTarget(target, selectedColor);
    });

    function renderPage() {
      const page = PAGES[pageIndex];
      canvas.innerHTML = page.svg;
      pageLabel.textContent = page.name;
    }
    prevBtn.addEventListener("click", () => {
      pageIndex = (pageIndex - 1 + PAGES.length) % PAGES.length;
      renderPage();
    });
    nextBtn.addEventListener("click", () => {
      pageIndex = (pageIndex + 1) % PAGES.length;
      renderPage();
    });
    clearBtn.addEventListener("click", () => renderPage());

    renderPage();
    resetHandlers.coloring = renderPage;
  }

  /* ============ Init ============ */
  showScreen("home");
  initPizza();
  initDressUp();
  initMakeup();
  initColoring();
})();
