/* Radiator Control Card: header, runtime pill and on/off toggle. Matches AC Control Card. */
const TAG = "radiator-control-card";
const CARD_VERSION = "0.1.5-beta";
const EDITOR = `${TAG}-editor`;
const HEAT = "255,152,0";
const OFF = "142,142,147";
const BAD = ["unavailable", "unknown"];

const toRgb = (c) => {
  const m = typeof c === "string" && c.trim().match(/^#([0-9a-f]{6})$/i);
  return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(",") : null;
};
const fmt = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);

class RadiatorControlCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `
      <style>
        :host { display: block; container-type: inline-size; }
        ha-card {
          --rgb: ${OFF}; position: relative; overflow: hidden; box-sizing: border-box; padding: 12px;
          background: rgba(var(--rgb), .06); border: none; box-shadow: none;
          -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); transition: background .3s;
        }
        ha-card:not(.off) { background: rgba(var(--rgb), .08); }
        ha-card.active { animation: glow 3s ease-in-out infinite; }
        @keyframes glow {
          0%, 100% { box-shadow: inset 0 0 10px rgba(var(--rgb), .15); }
          50% { box-shadow: inset 0 0 25px rgba(var(--rgb), .38); }
        }
        ha-card.active.static { animation: none; box-shadow: inset 0 0 14px rgba(var(--rgb), .22); }
        @media (prefers-reduced-motion: reduce) {
          ha-card.active { animation: none; box-shadow: inset 0 0 14px rgba(var(--rgb), .22); }
        }
        .head { display: flex; align-items: center; gap: 8px; }
        /* narrow cards: drop the clock icon so the name keeps more room */
        @container (max-width: 380px) {
          .runtime { padding: 5px 8px; font-size: 12.5px; }
          .runtime ha-icon { display: none; }
        }
        .tile {
          flex: none; width: 65px; height: 65px; border-radius: 50%; margin: -18px -4px -18px -18px;
          display: flex; align-items: center; justify-content: center; cursor: pointer;
          color: rgb(var(--rgb)); background: rgba(var(--rgb), .2); transition: color .3s, background .3s, opacity .3s;
          align-self: flex-start; margin-bottom: -4px;
        }
        .tile ha-icon { --mdc-icon-size: 44px; display: flex; }
        ha-card.off .tile { opacity: .5; }
        .info { flex: 1; min-width: 0; cursor: pointer; }
        .name, .sub { line-height: 1.5; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .name { font-size: 14px; font-weight: 500; color: var(--primary-text-color); }
        .sub { font-size: 12px; color: var(--secondary-text-color); }
        .runtime {
          flex: none; display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px 5px 8px;
          border-radius: 999px; font-size: 13.5px; font-weight: 600; line-height: 1;
          color: rgb(var(--rgb)); background: rgba(var(--rgb), .14); font-variant-numeric: tabular-nums;
        }
        .runtime ha-icon { display: flex; --mdc-icon-size: 18px; width: 18px; height: 18px; }
        .runtime[hidden] { display: none; }
        .track {
          flex: none; padding: 4px; border-radius: 16px;
          background: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
        }
        .seg { position: relative; display: grid; grid-template-columns: repeat(2, 46px); }
        .ind {
          position: absolute; top: 0; bottom: 0; left: 0; width: 50%; border-radius: 12px; pointer-events: none;
          background: rgba(var(--rgb), .2); box-shadow: inset 0 0 0 1px rgba(var(--rgb), .4);
          transition: transform .3s cubic-bezier(.4, 0, .2, 1), background .3s;
        }
        .seg.off .ind { transform: translateX(100%); }
        .mbtn {
          all: unset; box-sizing: border-box; position: relative; z-index: 1; cursor: pointer; height: 40px; touch-action: manipulation;
          display: flex; align-items: center; justify-content: center; border-radius: 12px;
          color: var(--secondary-text-color); --mdc-icon-size: 24px; -webkit-tap-highlight-color: transparent;
        }
        .mbtn[aria-pressed="true"] { color: rgb(var(--rgb)); }
        .mbtn:focus-visible { outline: 2px solid rgb(var(--rgb)); outline-offset: -2px; }
        .mbtn:disabled { opacity: .4; cursor: default; }
        .mbtn ha-icon { display: flex; width: var(--mdc-icon-size); height: var(--mdc-icon-size); }
        ha-card.spin .mbtn[data-s="on"][aria-pressed="true"] ha-icon { animation: spin 2s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          ha-card.spin .mbtn[data-s="on"][aria-pressed="true"] ha-icon { animation: none; }
        }
        ha-card.bubble .track { border-radius: 26px; }
        ha-card.bubble .ind, ha-card.bubble .mbtn { border-radius: 22px; }
        ha-card.bubble, ha-card.bubble:not(.off) {
          border-radius: 32px; padding: 8px 12px 8px 8px; backdrop-filter: none; -webkit-backdrop-filter: none;
          background: var(--ha-card-background, var(--card-background-color, #1e1e1e));
        }
        ha-card.bubble .tile { width: 40px; height: 40px; margin: 0; align-self: center; }
        ha-card.bubble .tile ha-icon { --mdc-icon-size: 24px; }
      </style>
      <ha-card>
        <div class="head">
          <div class="tile"><ha-icon></ha-icon></div>
          <div class="info"><div class="name"></div><div class="sub"></div></div>
          <div class="runtime" hidden><ha-icon icon="mdi:progress-clock"></ha-icon><span></span></div>
          <div class="track"><div class="seg"><div class="ind"></div>
            <button class="mbtn" data-s="on" title="Fan" aria-label="Fan"><ha-icon icon="mdi:fan"></ha-icon></button>
            <button class="mbtn" data-s="off" title="Off" aria-label="Off"><ha-icon icon="mdi:power"></ha-icon></button>
          </div></div>
        </div>
      </ha-card>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$ = { card: $("ha-card"), tile: $(".tile ha-icon"), name: $(".name"), sub: $(".sub"),
      run: $(".runtime"), runText: $(".runtime span"), seg: $(".seg") };
    $(".tile").addEventListener("click", () => this._onTap());
    $(".info").addEventListener("click", () => this._onTap());
    this.$.seg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-s]");
      if (b) this._hass.callService("homeassistant", `turn_${b.dataset.s}`, { entity_id: this._config.entity });
    });
  }

  _onTap() {
    const a = this._config.tap_action || { action: "more-info" };
    const entityId = a.entity || this._config.entity;
    switch (a.action) {
      case "navigate":
        if (!a.navigation_path) return;
        history[a.navigation_replace ? "replaceState" : "pushState"](null, "", a.navigation_path);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !!a.navigation_replace } }));
        break;
      case "more-info":
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
        break;
      case "toggle":
        this._hass.callService("homeassistant", "toggle", { entity_id: entityId });
        break;
      case "perform-action":
      case "call-service": {
        const svc = a.perform_action || a.service;
        if (!svc) return;
        const [domain, service] = svc.split(".");
        this._hass.callService(domain, service, a.data || a.service_data || {}, a.target);
        break;
      }
      case "url":
        if (a.url_path) window.open(a.url_path, "_blank");
        break;
    }
  }

  static getConfigElement() { return document.createElement(EDITOR); }
  static getStubConfig(hass) {
    return { entity: Object.keys(hass.states).find((e) => e.startsWith("switch.")) || "switch.radiator" };
  }
  setConfig(config) {
    if (!config?.entity) throw new Error("You need to define an entity");
    this._config = config;
    if (this._hass) this._render();
  }
  set hass(hass) { this._hass = hass; this._render(); }
  connectedCallback() { this._timer = setInterval(() => this._render(), 30000); }
  disconnectedCallback() { clearInterval(this._timer); }
  getCardSize() { return 1; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  _runtime(st) {
    const id = this._config.duration_entity;
    if (!id) return fmt(Math.max(0, Math.floor((Date.now() - new Date(st.last_changed)) / 60000)));
    const s = this._hass.states[id];
    let m = parseFloat(s?.state);
    if (!Number.isFinite(m)) return "";
    const u = s.attributes.unit_of_measurement;
    if (u === "h" || u === "hr") m *= 60;
    else if (u === "s") m /= 60;
    return fmt(Math.round(m));
  }

  _render() {
    if (!this._config || !this._hass) return;
    const c = this._config, el = this.$, st = this._hass.states[c.entity];
    const usable = !!st && !BAD.includes(st.state);
    const on = usable && st.state === "on";
    const p = this._hass.states[c.power_entity];
    const watts = p && !BAD.includes(p.state) ? parseFloat(p.state) : NaN;
    const unit = p?.attributes.unit_of_measurement || "W";

    let sub = !st ? "Entity not found" : !usable ? "Unavailable" : on ? "On" : "Off";
    if (on && Number.isFinite(watts)) sub += ` · ${Math.round(watts * 10) / 10} ${unit}`;

    el.name.textContent = c.name || st?.attributes.friendly_name || c.entity;
    el.sub.textContent = sub;
    el.tile.setAttribute("icon", c.icon || "mdi:radiator");
    el.card.style.setProperty("--rgb", on ? toRgb(c.color) || HEAT : OFF);
    el.card.classList.toggle("off", !on);
    // with a power sensor, glow only while the radiator is actually drawing power
    const drawing = !Number.isFinite(watts) || watts * (unit === "kW" ? 1000 : 1) > 5;
    el.card.classList.toggle("active", on && drawing);
    el.card.classList.toggle("static", c.animation === false);
    el.card.classList.toggle("spin", c.fan_spin !== false);
    el.card.classList.toggle("bubble", c.card_style === "bubble");
    const run = on ? this._runtime(st) : "";
    el.run.hidden = !run;
    el.runText.textContent = run;
    el.seg.classList.toggle("off", !on);
    el.seg.querySelectorAll(".mbtn").forEach((btn) => {
      btn.disabled = !usable;
      btn.setAttribute("aria-pressed", String(usable && (btn.dataset.s === "on") === on));
    });
    el.seg.querySelector(".ind").hidden = !usable;
  }
}

const LABELS = {
  entity: "Plug switch entity", name: "Name", icon: "Icon", power_entity: "Power sensor (optional)",
  duration_entity: "Runtime sensor (optional)", card_style: "Card style",
  color: "Accent color, e.g. #ff9800", animation: "Glow animation", fan_spin: "Spinning fan animation", tap_action: "Tap action (icon and name)",
};
const SCHEMA = [
  { name: "entity", required: true, selector: { entity: { domain: ["switch", "input_boolean"] } } },
  { name: "name", selector: { text: {} } },
  { name: "icon", selector: { icon: {} } },
  { name: "tap_action", selector: { ui_action: {} } },
  { name: "power_entity", selector: { entity: { domain: "sensor", device_class: "power" } } },
  { name: "duration_entity", selector: { entity: { domain: ["sensor", "input_number"] } } },
  { name: "card_style", selector: { select: { mode: "dropdown", options: [
    { value: "mushroom", label: "Mushroom" }, { value: "bubble", label: "Bubble" }] } } },
  { name: "color", selector: { text: {} } },
  { name: "animation", selector: { boolean: {} } },
  { name: "fan_spin", selector: { boolean: {} } },
];

class RadiatorControlCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._sync(); }
  set hass(hass) { this._hass = hass; this._sync(); }
  _sync() {
    if (!this._config || !this._hass) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => LABELS[s.name];
      this._form.addEventListener("value-changed", (e) => {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent("config-changed",
          { detail: { config: e.detail.value }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = SCHEMA;
    this._form.data = { card_style: "mushroom", animation: true, fan_spin: true, ...this._config };
  }
}

if (!customElements.get(TAG)) customElements.define(TAG, RadiatorControlCard);
if (!customElements.get(EDITOR)) customElements.define(EDITOR, RadiatorControlCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: TAG, name: "Radiator Control Card", preview: true,
  description: "On/off radiator card with runtime pill and glow." });
console.info(`%c RADIATOR-CONTROL-CARD %c v${CARD_VERSION} `, "color:white;background:#FF9800;font-weight:700", "color:#FF9800;background:white");
