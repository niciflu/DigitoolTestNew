// frontend/modules/drone-db/AddDrone.js

// --- Config (you can override via setApiBase) ---
let API_BASE = 'http://localhost:8000/api/drones';

/**
 * Optionally override the API endpoint base (e.g., when deploying).
 * @param {string} url - full URL to the drones endpoint (e.g., "https://yourdomain/api/drones")
 */
export function setApiBase(url) {
  API_BASE = url;
}

/**
 * Opens a modal popup to add a drone to the global database.
 * If save succeeds, the popup closes and onSuccess(savedDrone) is called (if provided).
 *
 * @param {(droneObj: object) => void} [onSuccess] optional callback with the saved record
 */
export function openAddDronePopup(onSuccess) {
  // --- helpers ---
  const el = (tag, attrs = {}, html) => {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    if (html !== undefined) e.innerHTML = html;
    return e;
  };

  const backdrop = el('div', {
    style: 'position:fixed;inset:0;background:rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;z-index:99999;'
  });

  const modal = el('div', {
    style: 'background:#fff;border-radius:12px;padding:16px 16px 12px 16px;width:440px;max-width:92vw;box-shadow:0 14px 40px rgba(0,0,0,.28);font-family:Montserrat,system-ui,Segoe UI,Roboto,Helvetica,Arial,sans-serif;'
  });

  modal.innerHTML = `
    <h3 style="margin:0 0 12px 0;font-size:18px;color:#0b1b3a;">Add Drone Type</h3>

    <div style="display:grid;grid-template-columns: 120px 1fr;gap:8px;align-items:center;">
      <label>Brand</label>
      <input id="drn-brand" type="text" placeholder="DJI" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>Model<span style="color:#c00">*</span></label>
      <input id="drn-model" type="text" placeholder="Mavic 3" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>Aircraft type<span style="color:#c00">*</span></label>
      <select id="drn-aircraftType" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">
        <option value="">— choose —</option>
        <option value="rotorcraft">rotorcraft</option>
        <option value="fixedwing">fixedwing</option>
        <option value="VTOL">VTOL</option>
      </select>

      <label>c<sub>d</sub></label>
      <input id="drn-cd" type="number" step="0.001" placeholder="e.g. 1.05" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>v<sub>0</sub> (m/s)</label>
      <input id="drn-v0" type="number" step="0.1" placeholder="cruise speed" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>ROC (m/s)</label>
      <input id="drn-roc" type="number" step="0.1" placeholder="rate of climb" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>ROD (m/s)</label>
      <input id="drn-rod" type="number" step="0.1" placeholder="rate of descent" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>MTOM (kg)</label>
      <input id="drn-mtom" type="number" step="0.01" placeholder="max take-off mass" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">

      <label>Wind resistance (m/s)</label>
      <input id="drn-windres" type="number" step="0.1" placeholder="withstand speed" style="padding:6px 8px;border:1px solid #ddd;border-radius:6px">
    </div>

    <div id="drn-err" style="color:#b00020;margin-top:8px;display:none;font-size:12px;"></div>

    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px;">
      <button id="drn-cancel" style="padding:8px 12px;border:0;border-radius:8px;background:#edf2f7;cursor:pointer">Cancel</button>
      <button id="drn-save" style="padding:8px 12px;border:0;border-radius:8px;background:#004080;color:#fff;cursor:pointer">Save</button>
    </div>
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  const $$ = (id) => modal.querySelector(id);
  const $err = $$('#drn-err');

  function showError(msg) {
    $err.textContent = msg || '';
    $err.style.display = msg ? 'block' : 'none';
  }

  function parseNum(v) {
    if (v === '' || v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  async function save() {
    showError('');

    const payload = {
      brand: $$('#drn-brand').value.trim() || null,
      model: $$('#drn-model').value.trim(),
      aircraftType: $$('#drn-aircraftType').value.trim(),
      cd: parseNum($$('#drn-cd').value),
      v0: parseNum($$('#drn-v0').value),
      roc: parseNum($$('#drn-roc').value),
      rod: parseNum($$('#drn-rod').value),
      mtom: parseNum($$('#drn-mtom').value),
      windresistance: parseNum($$('#drn-windres').value)
    };

    // minimal validation
    if (!payload.model) {
      showError('Model is required.');
      return;
    }
    if (!payload.aircraftType) {
      showError('Aircraft type is required.');
      return;
    }

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`Save failed (${res.status}). ${text}`);
      }
      const saved = await res.json().catch(() => ({}));
      document.body.removeChild(backdrop);
      if (typeof onSuccess === 'function') onSuccess(saved);
    } catch (e) {
      showError(e.message || 'Failed to save.');
    }
  }

  $$('#drn-cancel').addEventListener('click', () => {
    document.body.removeChild(backdrop);
  });
  $$('#drn-save').addEventListener('click', save);

  // submit on Enter
  modal.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      save();
    }
    if (ev.key === 'Escape') {
      ev.preventDefault();
      document.body.removeChild(backdrop);
    }
  });
}
