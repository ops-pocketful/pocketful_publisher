/*!
 * Pocketful Publisher SDK v1.1.0
 * Inspired by Zerodha Kite Publisher
 * License: MIT
 */
(function (global, factory) {
  typeof module !== "undefined" && module.exports
    ? (module.exports = factory())
    : (global.PocketfulPublisher = factory());
})(typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : this, function () {
  "use strict";

  const SDK_VERSION    = "1.1.0";
  const PROXY_ENDPOINT = "/api/orders";

  // ─── Styles ──────────────────────────────────────────────────────────────────
  function injectStyles() {
    if (document.getElementById("pfp-styles")) return;
    const s = document.createElement("style");
    s.id = "pfp-styles";
    s.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

      .pfp-overlay {
        position: fixed; inset: 0;
        background: rgba(0,0,0,0.55);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        z-index: 2147483647;
        display: flex; align-items: center; justify-content: center;
        opacity: 0; transition: opacity 0.2s ease;
        font-family: 'Inter', -apple-system, sans-serif;
        padding: 16px;
      }
      .pfp-overlay.pfp-show { opacity: 1; }

      .pfp-modal {
        background: #fff;
        border-radius: 20px;
        width: 480px;
        max-width: 100%;
        max-height: 90vh;
        overflow-y: auto;
        box-shadow: 0 32px 80px rgba(0,0,0,0.2), 0 0 0 1px rgba(0,0,0,0.06);
        transform: translateY(24px) scale(0.96);
        transition: transform 0.28s cubic-bezier(0.34,1.56,0.64,1);
      }
      .pfp-overlay.pfp-show .pfp-modal { transform: translateY(0) scale(1); }

      /* ── Header ── */
      .pfp-header {
        padding: 18px 22px 14px;
        display: flex; align-items: center; justify-content: space-between;
        border-bottom: 1px solid #f0f0f0;
        position: sticky; top: 0; background: #fff; z-index: 1;
      }
      .pfp-brand { display: flex; align-items: center; gap: 10px; }
      .pfp-logo {
        width: 34px; height: 34px;
        background: linear-gradient(135deg,#6366f1,#8b5cf6);
        border-radius: 10px;
        display: flex; align-items: center; justify-content: center;
        color: #fff; font-weight: 700; font-size: 15px;
        font-family: 'Inter', sans-serif;
      }
      .pfp-brand-name { font-size: 14px; font-weight: 700; color: #111; letter-spacing: -0.01em; }
      .pfp-brand-sub  { font-size: 11px; color: #999; }

      .pfp-header-right { display: flex; align-items: center; gap: 8px; }

      /* Modify toggle button */
      .pfp-modify-btn {
        padding: 6px 12px;
        border-radius: 8px;
        border: 1.5px solid #e0e0ff;
        background: #f8f7ff;
        color: #4f46e5;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        font-family: 'Inter', sans-serif;
        transition: all 0.15s;
        display: flex; align-items: center; gap: 5px;
      }
      .pfp-modify-btn:hover { background: #ede9fe; border-color: #c4b5fd; }
      .pfp-modify-btn.active { background: #4f46e5; color: #fff; border-color: #4f46e5; }

      .pfp-close {
        width: 32px; height: 32px;
        background: #f5f5f5; border: none; border-radius: 8px;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        color: #666; font-size: 15px; transition: all 0.15s; line-height: 1;
      }
      .pfp-close:hover { background: #ebebeb; color: #111; }

      /* ── Body ── */
      .pfp-body { padding: 22px; }

      /* Side banner */
      .pfp-banner {
        border-radius: 14px; padding: 16px 18px; margin-bottom: 18px;
        display: flex; align-items: center; justify-content: space-between;
      }
      .pfp-banner.buy  { background: #f0fdf4; border: 1.5px solid #86efac; }
      .pfp-banner.sell { background: #fff1f2; border: 1.5px solid #fda4af; }
      .pfp-sym {
        font-size: 26px; font-weight: 700; letter-spacing: -0.03em; line-height: 1;
      }
      .pfp-sym.buy  { color: #15803d; }
      .pfp-sym.sell { color: #be123c; }
      .pfp-exch { font-size: 12px; font-family: 'JetBrains Mono', monospace; margin-top: 3px; }
      .pfp-exch.buy  { color: #16a34a; }
      .pfp-exch.sell { color: #e11d48; }
      .pfp-pill {
        font-size: 12px; font-weight: 700; letter-spacing: 0.07em;
        padding: 7px 16px; border-radius: 100px;
        font-family: 'JetBrains Mono', monospace;
      }
      .pfp-pill.buy  { background: #16a34a; color: #fff; }
      .pfp-pill.sell { background: #e11d48; color: #fff; }

      /* ── Review mode: detail tiles ── */
      .pfp-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;
      }
      .pfp-tile {
        background: #fafafa; border: 1px solid #f0f0f0;
        border-radius: 10px; padding: 11px 13px;
        display: flex; flex-direction: column; gap: 4px;
      }
      .pfp-tile-label {
        font-size: 10px; font-weight: 600; text-transform: uppercase;
        letter-spacing: 0.1em; color: #aaa;
      }
      .pfp-tile-value {
        font-size: 16px; font-weight: 600; color: #111;
        font-family: 'JetBrains Mono', monospace;
      }
      .pfp-tile-value.blue { color: #4f46e5; }

      /* ── Edit mode: form fields ── */
      .pfp-edit-grid {
        display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;
      }
      .pfp-field { display: flex; flex-direction: column; gap: 5px; }
      .pfp-field label {
        font-size: 10px; font-weight: 600; text-transform: uppercase;
        letter-spacing: 0.1em; color: #888;
      }
      .pfp-field input,
      .pfp-field select {
        background: #f8f8f8; border: 1.5px solid #e8e8e8;
        border-radius: 8px; color: #111;
        font-family: 'JetBrains Mono', monospace; font-size: 13px;
        padding: 9px 11px; outline: none; width: 100%;
        transition: border-color 0.15s;
        appearance: none; -webkit-appearance: none;
      }
      .pfp-field select {
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
        background-repeat: no-repeat; background-position: right 10px center;
        padding-right: 28px; cursor: pointer;
      }
      .pfp-field input:focus, .pfp-field select:focus {
        border-color: #6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,0.1);
      }
      .pfp-field input[disabled] { opacity: 0.45; cursor: not-allowed; }
      .pfp-field input::placeholder { color: #ccc; }

      /* Apply changes button */
      .pfp-apply-btn {
        width: 100%; padding: 11px; border: none; border-radius: 10px;
        background: #f8f7ff; border: 1.5px solid #e0e0ff;
        color: #4f46e5; font-size: 13px; font-weight: 600;
        cursor: pointer; font-family: 'Inter', sans-serif;
        transition: all 0.15s; margin-bottom: 16px;
      }
      .pfp-apply-btn:hover { background: #ede9fe; }

      /* Total row */
      .pfp-total {
        background: #f8f7ff; border: 1px solid #e0e7ff;
        border-radius: 10px; padding: 13px 16px;
        display: flex; align-items: center; justify-content: space-between;
        margin-bottom: 18px;
      }
      .pfp-total-lbl { font-size: 13px; color: #666; font-weight: 500; }
      .pfp-total-val {
        font-size: 20px; font-weight: 700; color: #4f46e5;
        font-family: 'JetBrains Mono', monospace;
      }

      /* Actions */
      .pfp-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
      .pfp-btn {
        border: none; border-radius: 12px; padding: 14px 18px;
        font-size: 14px; font-weight: 700; cursor: pointer;
        font-family: 'Inter', sans-serif; letter-spacing: -0.01em;
        transition: all 0.16s; display: flex; align-items: center; justify-content: center; gap: 8px;
      }
      .pfp-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }
      .pfp-btn-cancel { background: #f5f5f5; color: #555; }
      .pfp-btn-cancel:hover:not(:disabled) { background: #ebebeb; color: #111; }
      .pfp-btn-buy  { background: #16a34a; color: #fff; box-shadow: 0 4px 14px rgba(22,163,74,0.25); }
      .pfp-btn-buy:hover:not(:disabled)  { background: #15803d; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(22,163,74,0.35); }
      .pfp-btn-sell { background: #e11d48; color: #fff; box-shadow: 0 4px 14px rgba(225,29,72,0.25); }
      .pfp-btn-sell:hover:not(:disabled) { background: #be123c; transform: translateY(-1px); box-shadow: 0 6px 18px rgba(225,29,72,0.35); }
      .pfp-btn:active:not(:disabled) { transform: scale(0.98) !important; }

      /* Spinner */
      .pfp-spinner {
        width: 15px; height: 15px;
        border: 2px solid rgba(255,255,255,0.4); border-top-color: #fff;
        border-radius: 50%; animation: pfp-spin 0.6s linear infinite;
      }
      @keyframes pfp-spin { to { transform: rotate(360deg); } }

      /* Footer */
      .pfp-footer {
        padding: 11px 22px 14px; text-align: center;
        font-size: 11px; color: #ccc; border-top: 1px solid #f0f0f0;
      }
      .pfp-footer a { color: #bbb; text-decoration: none; }
      .pfp-footer a:hover { color: #666; }

      /* Status */
      .pfp-status {
        padding: 36px 24px 28px;
        display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px;
      }
      .pfp-status-icon {
        width: 64px; height: 64px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 30px; margin-bottom: 4px;
      }
      .pfp-status-icon.success { background: #f0fdf4; }
      .pfp-status-icon.error   { background: #fff1f2; }
      .pfp-status-title { font-size: 20px; font-weight: 700; color: #111; letter-spacing: -0.02em; }
      .pfp-status-msg   { font-size: 13px; color: #777; line-height: 1.6; max-width: 300px; }
      .pfp-status-oid   {
        font-size: 11px; font-family: 'JetBrains Mono', monospace;
        color: #999; background: #f5f5f5; padding: 5px 14px;
        border-radius: 100px; margin-top: 2px;
      }
      .pfp-status-close {
        margin-top: 10px; background: #111; color: #fff; border: none;
        border-radius: 12px; padding: 13px 32px; font-size: 14px; font-weight: 600;
        cursor: pointer; font-family: 'Inter', sans-serif; transition: background 0.15s;
      }
      .pfp-status-close:hover { background: #333; }
    `;
    document.head.appendChild(s);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  function fmt(price) {
    return price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  // ─── Class ───────────────────────────────────────────────────────────────────
  class PocketfulPublisher {
    constructor(cfg = {}) {
      if (!cfg.accessToken) throw new Error("[PocketfulPublisher] accessToken is required");
      if (!cfg.clientId)    throw new Error("[PocketfulPublisher] clientId is required");

      this._cfg = {
        accessToken: cfg.accessToken,
        clientId:    cfg.clientId,
        exchange:    cfg.exchange  || "NSE",
        product:     cfg.product   || "CNC",
        validity:    cfg.validity  || "DAY",
        onSuccess:   cfg.onSuccess || null,
        onError:     cfg.onError   || null,
        onCancel:    cfg.onCancel  || null,
      };
      this._order      = null;
      this._overlay    = null;
      this._editMode   = false;
      injectStyles();
    }

    // ── Public ──────────────────────────────────────────────────────────────────

    add(order = {}) {
      ["symbol","qty","side","orderType"].forEach(k => {
        if (order[k] == null || order[k] === "") throw new Error(`[PocketfulPublisher] order.${k} is required`);
      });
      this._order = {
        symbol:          String(order.symbol).toUpperCase(),
        instrumentToken: String(order.instrumentToken || order.symbol),
        qty:             Number(order.qty),
        side:            String(order.side).toUpperCase(),
        orderType:       String(order.orderType).toUpperCase(),
        price:           Number(order.price)        || 0,
        exchange:        order.exchange             || this._cfg.exchange,
        product:         order.product              || this._cfg.product,
        validity:        order.validity             || this._cfg.validity,
        triggerPrice:    Number(order.triggerPrice) || 0,
        disclosedQty:    Number(order.disclosedQty) || 0,
        amo:             order.amo === true,
      };
      return this;
    }

    link(selector) {
      const els = typeof selector === "string"
        ? Array.from(document.querySelectorAll(selector)) : [selector];
      els.forEach(el => el && el.addEventListener("click", e => { e.preventDefault(); this.popup(); }));
      return this;
    }

    popup() {
      if (!this._order) { console.error("[PocketfulPublisher] Call .add() first"); return; }
      this._editMode = false;
      this._render();
      return this;
    }

    execute() { return this._placeOrder(); }

    destroy() {
      if (this._overlay)    { this._overlay.remove(); this._overlay = null; }
      if (this._escHandler) { document.removeEventListener("keydown", this._escHandler); }
    }

    // ── Render ──────────────────────────────────────────────────────────────────

    _render() {
      this.destroy();
      const o = this._order;

      const wrap = document.createElement("div");
      wrap.innerHTML = `
        <div class="pfp-overlay" id="pfp-overlay" role="dialog" aria-modal="true">
          <div class="pfp-modal" id="pfp-modal">
            <div class="pfp-header">
              <div class="pfp-brand">
                <div class="pfp-logo">P</div>
                <div>
                  <div class="pfp-brand-name">Pocketful</div>
                  <div class="pfp-brand-sub">Order Confirmation</div>
                </div>
              </div>
              <div class="pfp-header-right">
                <button class="pfp-modify-btn" id="pfp-mod-btn">✏ Modify</button>
                <button class="pfp-close" id="pfp-close">✕</button>
              </div>
            </div>
            <div class="pfp-body" id="pfp-body"></div>
            <div class="pfp-footer">
              Secured by <a href="https://pocketful.in" target="_blank">Pocketful</a> · v${SDK_VERSION}
            </div>
          </div>
        </div>`;

      document.body.appendChild(wrap);
      this._overlay = wrap.querySelector("#pfp-overlay");

      // Bind static buttons
      wrap.querySelector("#pfp-close").addEventListener("click", () => this._cancel());
      wrap.querySelector("#pfp-mod-btn").addEventListener("click", () => this._toggleEdit());

      this._overlay.addEventListener("click", e => { if (e.target === this._overlay) this._cancel(); });
      this._escHandler = e => { if (e.key === "Escape") this._cancel(); };
      document.addEventListener("keydown", this._escHandler);

      this._renderBody();

      requestAnimationFrame(() => requestAnimationFrame(() => {
        this._overlay.classList.add("pfp-show");
      }));
    }

    _renderBody() {
      const body = document.getElementById("pfp-body");
      if (!body) return;
      body.innerHTML = "";

      const o    = this._order;
      const side = o.side.toLowerCase();
      const isBuy = o.side === "BUY";
      const priceStr = o.orderType === "MARKET" ? "MKT" : "₹" + fmt(o.price);
      const totalStr = o.orderType === "MARKET" ? "Market Price" : "₹" + fmt(o.qty * o.price);

      // Update modify button state
      const modBtn = document.getElementById("pfp-mod-btn");
      if (modBtn) {
        modBtn.textContent = this._editMode ? "✓ Done" : "✏ Modify";
        modBtn.classList.toggle("active", this._editMode);
      }

      if (!this._editMode) {
        // ── REVIEW VIEW ──────────────────────────────────────────────────────
        body.innerHTML = `
          <div class="pfp-banner ${side}">
            <div>
              <div class="pfp-sym ${side}">${o.symbol}</div>
              <div class="pfp-exch ${side}">${o.exchange} · ${o.product} · Token: ${o.instrumentToken}</div>
            </div>
            <span class="pfp-pill ${side}">${o.side}</span>
          </div>

          <div class="pfp-grid">
            <div class="pfp-tile">
              <span class="pfp-tile-label">Quantity</span>
              <span class="pfp-tile-value">${o.qty}</span>
            </div>
            <div class="pfp-tile">
              <span class="pfp-tile-label">Price</span>
              <span class="pfp-tile-value blue">${priceStr}</span>
            </div>
            <div class="pfp-tile">
              <span class="pfp-tile-label">Order Type</span>
              <span class="pfp-tile-value">${o.orderType}</span>
            </div>
            <div class="pfp-tile">
              <span class="pfp-tile-label">Validity</span>
              <span class="pfp-tile-value">${o.validity}</span>
            </div>
          </div>

          <div class="pfp-total">
            <span class="pfp-total-lbl">Estimated Value</span>
            <span class="pfp-total-val">${totalStr}</span>
          </div>

          <div class="pfp-actions">
            <button class="pfp-btn pfp-btn-cancel" id="pfp-cancel">Cancel</button>
            <button class="pfp-btn pfp-btn-${side}" id="pfp-confirm-btn">
              ${isBuy ? "✓ Confirm Buy" : "✓ Confirm Sell"}
            </button>
          </div>`;

        document.getElementById("pfp-cancel").addEventListener("click", () => this._cancel());
        document.getElementById("pfp-confirm-btn").addEventListener("click", () => this._confirm());

      } else {
        // ── EDIT VIEW ────────────────────────────────────────────────────────
        const isPriceLocked = o.orderType === "MARKET" || o.orderType === "SLM";

        body.innerHTML = `
          <div class="pfp-banner ${side}">
            <div>
              <div class="pfp-sym ${side}">${o.symbol}</div>
              <div class="pfp-exch ${side}">${o.exchange} · ${o.product}</div>
            </div>
            <span class="pfp-pill ${side}">${o.side}</span>
          </div>

          <div class="pfp-edit-grid">
            <div class="pfp-field">
              <label>Instrument Token</label>
              <input type="text" id="ef-token" value="${o.instrumentToken}" placeholder="e.g. 3045" />
            </div>
            <div class="pfp-field">
              <label>Quantity</label>
              <input type="number" id="ef-qty" value="${o.qty}" min="1" step="1" />
            </div>
            <div class="pfp-field">
              <label>Order Type</label>
              <select id="ef-ordertype">
                <option value="LIMIT"  ${o.orderType==="LIMIT"  ? "selected":""}>LIMIT</option>
                <option value="MARKET" ${o.orderType==="MARKET" ? "selected":""}>MARKET</option>
                <option value="SL"     ${o.orderType==="SL"     ? "selected":""}>SL</option>
                <option value="SLM"    ${o.orderType==="SLM"    ? "selected":""}>SLM</option>
              </select>
            </div>
            <div class="pfp-field">
              <label>Price (₹)</label>
              <input type="number" id="ef-price" value="${o.price}" min="0" step="0.05"
                ${isPriceLocked ? "disabled" : ""} />
            </div>
            <div class="pfp-field">
              <label>Trigger Price (₹)</label>
              <input type="number" id="ef-trigger" value="${o.triggerPrice}" min="0" step="0.05" />
            </div>
            <div class="pfp-field">
              <label>Product</label>
              <select id="ef-product">
                <option value="CNC"  ${o.product==="CNC"  ? "selected":""}>CNC</option>
                <option value="MIS"  ${o.product==="MIS"  ? "selected":""}>MIS</option>
                <option value="NRML" ${o.product==="NRML" ? "selected":""}>NRML</option>
              </select>
            </div>
            <div class="pfp-field">
              <label>Exchange</label>
              <select id="ef-exchange">
                <option value="NSE" ${o.exchange==="NSE" ? "selected":""}>NSE</option>
                <option value="BSE" ${o.exchange==="BSE" ? "selected":""}>BSE</option>
                <option value="NFO" ${o.exchange==="NFO" ? "selected":""}>NFO</option>
                <option value="BFO" ${o.exchange==="BFO" ? "selected":""}>BFO</option>
                <option value="MCX" ${o.exchange==="MCX" ? "selected":""}>MCX</option>
              </select>
            </div>
            <div class="pfp-field">
              <label>Validity</label>
              <select id="ef-validity">
                <option value="DAY" ${o.validity==="DAY" ? "selected":""}>DAY</option>
                <option value="IOC" ${o.validity==="IOC" ? "selected":""}>IOC</option>
              </select>
            </div>
          </div>

          <button class="pfp-apply-btn" id="pfp-apply">✓ Apply Changes & Review</button>

          <div class="pfp-actions">
            <button class="pfp-btn pfp-btn-cancel" id="pfp-cancel">Cancel</button>
            <button class="pfp-btn pfp-btn-${side}" id="pfp-confirm-btn">
              ${isBuy ? "✓ Confirm Buy" : "✓ Confirm Sell"}
            </button>
          </div>`;

        // Order type change → lock/unlock price
        document.getElementById("ef-ordertype").addEventListener("change", function() {
          const lock = this.value === "MARKET" || this.value === "SLM";
          const priceInput = document.getElementById("ef-price");
          priceInput.disabled = lock;
          if (lock) priceInput.value = "0";
        });

        document.getElementById("pfp-apply").addEventListener("click", () => this._applyEdits());
        document.getElementById("pfp-cancel").addEventListener("click", () => this._cancel());
        document.getElementById("pfp-confirm-btn").addEventListener("click", () => {
          this._applyEdits();
          this._confirm();
        });
      }
    }

    _toggleEdit() {
      this._editMode = !this._editMode;
      this._renderBody();
    }

    _applyEdits() {
      const token    = document.getElementById("ef-token");
      const qty      = document.getElementById("ef-qty");
      const orderType = document.getElementById("ef-ordertype");
      const price    = document.getElementById("ef-price");
      const trigger  = document.getElementById("ef-trigger");
      const product  = document.getElementById("ef-product");
      const exchange = document.getElementById("ef-exchange");
      const validity = document.getElementById("ef-validity");

      if (!token) return; // not in edit mode

      // Validate
      if (!token.value.trim())  { token.focus(); token.style.borderColor = "#e11d48"; return; }
      if (Number(qty.value) < 1) { qty.focus(); qty.style.borderColor = "#e11d48"; return; }

      // Apply to order
      this._order.instrumentToken = token.value.trim();
      this._order.qty             = Number(qty.value);
      this._order.orderType       = orderType.value;
      this._order.price           = Number(price.value) || 0;
      this._order.triggerPrice    = Number(trigger.value) || 0;
      this._order.product         = product.value;
      this._order.exchange        = exchange.value;
      this._order.validity        = validity.value;

      // Switch back to review
      this._editMode = false;
      this._renderBody();
    }

    // ── Order actions ───────────────────────────────────────────────────────────

    _cancel() {
      if (!this._overlay) return;
      this._overlay.classList.remove("pfp-show");
      setTimeout(() => this.destroy(), 220);
      if (typeof this._cfg.onCancel === "function") this._cfg.onCancel();
    }

    async _confirm() {
      const confirmBtn = document.getElementById("pfp-confirm-btn");
      const cancelBtn  = document.getElementById("pfp-cancel");
      if (!confirmBtn) return;
      confirmBtn.disabled = true;
      if (cancelBtn) cancelBtn.disabled = true;
      confirmBtn.innerHTML = `<span class="pfp-spinner"></span> Placing…`;
      try {
        const result = await this._placeOrder();
        this._showStatus("success", result);
      } catch (err) {
        this._showStatus("error", null, err.message);
      }
    }

    async _placeOrder() {
      const o   = this._order;
      const cfg = this._cfg;

      const payload = {
        client_id:          cfg.clientId,
        device:             "WEB",
        disclosed_quantity: o.disclosedQty,
        exchange:           o.exchange,
        execution_type:     "REGULAR",
        instrument_token:   o.instrumentToken,
        order_side:         o.side,
        order_type:         o.orderType,
        price:              o.price,
        product:            o.product,
        quantity:           o.qty,
        trigger_price:      o.triggerPrice,
        user_order_id:      String(Date.now()).slice(-8),
        validity:           o.validity,
        amo:                o.amo,
      };

      console.log("[PocketfulPublisher] payload →", payload);

      const res = await fetch(PROXY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type":  "application/json",
          "Authorization": cfg.accessToken,
          "x-device-type": "WEB",
        },
        body: JSON.stringify(payload),
      });

      const raw = await res.text();
      console.log("[PocketfulPublisher] response →", res.status, raw);

      let data = {};
      try { if (raw) data = JSON.parse(raw); } catch {}

      if (!res.ok || data.status === "error") {
        throw new Error(
          data.message ||
          (data.data && (data.data.message || (Array.isArray(data.data) && data.data[0]))) ||
          raw || `HTTP ${res.status}`
        );
      }

      if (typeof cfg.onSuccess === "function") cfg.onSuccess(data);
      return data;
    }

    _showStatus(type, result, errMsg) {
      const modal = document.getElementById("pfp-modal");
      const body  = document.getElementById("pfp-body");
      if (!modal) return;
      if (body) body.remove();

      // Hide modify button on status screen
      const modBtn = document.getElementById("pfp-mod-btn");
      if (modBtn) modBtn.style.display = "none";

      const o         = this._order;
      const isSuccess = type === "success";
      const orderId   = result && result.data && (result.data.oms_order_id || result.data.order_id);

      const div = document.createElement("div");
      div.innerHTML = `
        <div class="pfp-status">
          <div class="pfp-status-icon ${type}">${isSuccess ? "✅" : "❌"}</div>
          <div class="pfp-status-title">${isSuccess ? "Order Placed!" : "Order Failed"}</div>
          <div class="pfp-status-msg">${
            isSuccess
              ? `${o.side} ${o.qty} share${o.qty > 1 ? "s" : ""} of <strong>${o.symbol}</strong> placed successfully.`
              : (errMsg || "Something went wrong. Please try again.")
          }</div>
          ${orderId ? `<div class="pfp-status-oid">Order ID: ${orderId}</div>` : ""}
          <button class="pfp-status-close" id="pfp-done">Close</button>
        </div>`;

      const footer = modal.querySelector(".pfp-footer");
      modal.insertBefore(div.firstElementChild, footer);

      document.getElementById("pfp-done").addEventListener("click", () => {
        this._overlay.classList.remove("pfp-show");
        setTimeout(() => this.destroy(), 220);
      });

      if (!isSuccess && typeof this._cfg.onError === "function") {
        this._cfg.onError(errMsg);
      }
    }
  }

  return PocketfulPublisher;
});
