/**
 * CryptoLab — cipher.js
 * Handles all cipher page interactions:
 * - Input collection per cipher type
 * - API calls to /api/process
 * - Step-by-step rendering (Caesar, Vigenère, Affine, Hill, Playfair)
 * - Playfair live table preview
 */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const SLUG = window.CIPHER_SLUG;

  /* ── DOM refs ────────────────────────────────────────────────────────────── */
  const inputText    = document.getElementById('inputText');
  const outputText   = document.getElementById('outputText');
  const processBtn   = document.getElementById('processBtn');
  const clearBtn     = document.getElementById('clearBtn');
  const copyBtn      = document.getElementById('copyBtn');
  const copyFb       = document.getElementById('copyFb');
  const charCount    = document.getElementById('charCount');
  const resultBadge  = document.getElementById('resultBadge');
  const dividerArrow = document.getElementById('dividerArrow');
  const stepsSection = document.getElementById('stepsSection');
  const stepsBody    = document.getElementById('stepsBody');
  const stepsFormula = document.getElementById('stepsFormula');
  const toggleSteps  = document.getElementById('toggleSteps');
  const modeControl  = document.getElementById('modeControl');

  let currentMode = 'encrypt';
  let stepsVisible = true;

  /* ── Mode toggle ─────────────────────────────────────────────────────────── */
  modeControl?.querySelectorAll('.seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      modeControl.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;
      dividerArrow.textContent = currentMode === 'encrypt' ? '→' : '←';
      clearOutput();
    });
  });

  /* ── Hill size toggle ─────────────────────────────────────────────────────── */
  if (SLUG === 'hill') {
    const sizeControl = document.getElementById('sizeControl');
    sizeControl?.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        sizeControl.querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const n = parseInt(btn.dataset.size);
        rebuildHillGrid(n);
      });
    });
  }

  /* ── Caesar shift stepper ────────────────────────────────────────────────── */
  if (SLUG === 'caesar') {
    document.getElementById('shiftDown')?.addEventListener('click', () => adjustShift(-1));
    document.getElementById('shiftUp')?.addEventListener('click',   () => adjustShift(+1));
    document.getElementById('shiftVal')?.addEventListener('input', () => {
      let v = parseInt(document.getElementById('shiftVal').value);
      if (v < 1) document.getElementById('shiftVal').value = 1;
      if (v > 25) document.getElementById('shiftVal').value = 25;
    });
  }

  /* ── Playfair live preview ───────────────────────────────────────────────── */
  if (SLUG === 'playfair') {
    const keyEl = document.getElementById('playfairKey');
    keyEl?.addEventListener('input', () => {
      const key = keyEl.value.trim();
      renderPlayfairPreview(key);
    });
  }

  /* ── Input char counter ──────────────────────────────────────────────────── */
  inputText?.addEventListener('input', () => {
    const n = inputText.value.length;
    charCount.textContent = n === 1 ? '1 char' : `${n.toLocaleString()} chars`;
    inputText.classList.remove('input-error');
  });

  /* ── Steps toggle ────────────────────────────────────────────────────────── */
  toggleSteps?.addEventListener('click', () => {
    stepsVisible = !stepsVisible;
    stepsBody.style.display    = stepsVisible ? '' : 'none';
    toggleSteps.textContent    = stepsVisible ? 'Sembunyikan' : 'Tampilkan';
  });

  /* ── Process ─────────────────────────────────────────────────────────────── */
  processBtn?.addEventListener('click', processInput);

  inputText?.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      processInput();
    }
  });

  async function processInput() {
    const text = inputText?.value.trim();
    if (!text) {
      inputText?.classList.add('input-error');
      showToast('Teks input tidak boleh kosong.', 'error');
      return;
    }

    const payload = buildPayload(text);
    if (!payload) return; // validation failed inside buildPayload

    processBtn.disabled = true;
    processBtn.textContent = '…Memproses';

    try {
      const resp = await fetch('/api/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await resp.json();

      if (!resp.ok || !json.success) {
        showToast(json.error || 'Proses gagal.', 'error');
        return;
      }

      renderResult(json.data);
      updateHistoryDrawer(json.data.history || []);
      showToast(currentMode === 'encrypt' ? '✓ Enkripsi berhasil' : '✓ Dekripsi berhasil');

    } catch (err) {
      showToast('Gagal terhubung. Coba lagi.', 'error');
      console.error(err);
    } finally {
      processBtn.disabled = false;
      processBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg> Proses';
    }
  }

  /* ── Build payload per cipher ────────────────────────────────────────────── */
  function buildPayload(text) {
    const base = { cipher: SLUG, mode: currentMode, text };

    if (SLUG === 'caesar') {
      const shift = parseInt(document.getElementById('shiftVal')?.value);
      if (isNaN(shift) || shift < 1 || shift > 25) {
        showToast('Nilai shift harus antara 1–25.', 'error');
        return null;
      }
      return { ...base, shift };
    }

    if (SLUG === 'vigenere') {
      const key = document.getElementById('vigenereKey')?.value.trim();
      if (!key) {
        document.getElementById('vigenereKey')?.classList.add('input-error');
        showToast('Kata kunci Vigenère tidak boleh kosong.', 'error');
        return null;
      }
      return { ...base, key };
    }

    if (SLUG === 'affine') {
      const a = parseInt(document.getElementById('affineA')?.value);
      const b = parseInt(document.getElementById('affineB')?.value);
      return { ...base, a, b };
    }

    if (SLUG === 'hill') {
      const cells = [...document.querySelectorAll('.matrix-cell')];
      const n     = Math.sqrt(cells.length);
      const vals  = cells.map(c => c.value || '0');
      return { ...base, matrix: vals.join(' '), size: n };
    }

    if (SLUG === 'playfair') {
      const key = document.getElementById('playfairKey')?.value.trim();
      if (!key) {
        document.getElementById('playfairKey')?.classList.add('input-error');
        showToast('Kata kunci Playfair tidak boleh kosong.', 'error');
        return null;
      }
      return { ...base, key };
    }

    return base;
  }

  /* ── Render result ───────────────────────────────────────────────────────── */
  function renderResult(data) {
    outputText.value = data.result;
    resultBadge.textContent = currentMode === 'encrypt' ? 'ENCRYPTED' : 'DECRYPTED';
    resultBadge.className   = 'result-badge ' + currentMode;
    copyBtn.disabled = !data.result;

    dividerArrow.classList.add('pulse');
    setTimeout(() => dividerArrow.classList.remove('pulse'), 2200);

    // Show steps
    stepsSection.style.display = '';
    stepsFormula.textContent   = data.formula_general || '';

    if      (SLUG === 'caesar')   renderCaesarSteps(data);
    else if (SLUG === 'vigenere') renderVigenereSteps(data);
    else if (SLUG === 'affine')   renderAffineSteps(data);
    else if (SLUG === 'hill')     renderHillSteps(data);
    else if (SLUG === 'playfair') renderPlayfairSteps(data);
  }

  /* ── Caesar steps ────────────────────────────────────────────────────────── */
  function renderCaesarSteps(data) {
    const rows = data.steps.map((s, i) => {
      if (s.type === 'non_alpha') {
        return `<tr>
          <td class="td-idx">${s.index}</td>
          <td class="td-orig non-alpha">${esc(s.original)}</td>
          <td class="td-key">—</td>
          <td class="td-res non-alpha">${esc(s.result_char)}</td>
          <td class="td-form non-alpha">preserved</td>
        </tr>`;
      }
      return `<tr>
        <td class="td-idx">${s.index}</td>
        <td class="td-orig">${esc(s.original)} <span style="color:var(--text-3);font-size:10px">(${s.ascii_val})</span></td>
        <td class="td-key">+${s.shift}</td>
        <td class="td-res">${esc(s.result_char)} <span style="color:var(--text-3);font-size:10px">(${s.result_val})</span></td>
        <td class="td-form">${esc(s.formula)}</td>
      </tr>`;
    }).join('');

    stepsBody.innerHTML = `
      <div class="step-table-wrap" style="max-height:340px;overflow-y:auto">
        <table class="step-table">
          <thead><tr>
            <th>#</th><th>ORIGINAL</th><th>SHIFT</th><th>RESULT</th><th>FORMULA</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  /* ── Vigenère steps ──────────────────────────────────────────────────────── */
  function renderVigenereSteps(data) {
    const rows = data.steps.map(s => {
      if (s.type === 'non_alpha') {
        return `<tr>
          <td class="td-idx">${s.index}</td>
          <td class="td-orig non-alpha">${esc(s.original)}</td>
          <td class="td-key">—</td><td class="td-key">—</td>
          <td class="td-res non-alpha">${esc(s.result_char)}</td>
          <td class="td-form non-alpha">preserved</td>
        </tr>`;
      }
      return `<tr>
        <td class="td-idx">${s.index}</td>
        <td class="td-orig">${esc(s.original)} (${s.p_val})</td>
        <td class="td-key">${s.key_char}</td>
        <td class="td-key">${s.k_val}</td>
        <td class="td-res">${esc(s.result_char)} (${s.result_val})</td>
        <td class="td-form">${esc(s.formula)}</td>
      </tr>`;
    }).join('');

    stepsBody.innerHTML = `
      <div style="margin-bottom:12px;font-size:11px;color:var(--text-2)">
        Key stream: <span style="color:var(--teal);font-weight:700;letter-spacing:.1em">${data.key_stream.join(' ')}</span>
        &nbsp;(key: <strong style="color:var(--text-1)">${data.key}</strong>)
      </div>
      <div class="step-table-wrap" style="max-height:340px;overflow-y:auto">
        <table class="step-table">
          <thead><tr>
            <th>#</th><th>ORIGINAL</th><th>KEY CHAR</th><th>K VAL</th><th>RESULT</th><th>FORMULA</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  /* ── Affine steps ────────────────────────────────────────────────────────── */
  function renderAffineSteps(data) {
    const modeInfo = data.mode === 'encrypt'
      ? `a = ${data.a}, b = ${data.b}`
      : `a = ${data.a}, b = ${data.b}, a⁻¹ = ${data.a_inv}`;

    const rows = data.steps.map(s => {
      if (s.type === 'non_alpha') {
        return `<tr>
          <td class="td-idx">${s.index}</td>
          <td class="td-orig non-alpha">${esc(s.original)}</td>
          <td class="td-res non-alpha">${esc(s.result_char)}</td>
          <td class="td-form non-alpha">preserved</td>
        </tr>`;
      }
      return `<tr>
        <td class="td-idx">${s.index}</td>
        <td class="td-orig">${esc(s.original)} (${s.p_val})</td>
        <td class="td-res">${esc(s.result_char)} (${s.result_val})</td>
        <td class="td-form">${esc(s.formula)}</td>
      </tr>`;
    }).join('');

    stepsBody.innerHTML = `
      <div style="margin-bottom:12px;font-size:11px;color:var(--text-2)">
        Parameters: <span style="color:var(--violet);font-weight:700">${modeInfo}</span>
        &nbsp;·&nbsp; gcd(${data.a}, 26) = 1 ✓
      </div>
      <div class="step-table-wrap" style="max-height:340px;overflow-y:auto">
        <table class="step-table">
          <thead><tr><th>#</th><th>ORIGINAL</th><th>RESULT</th><th>FORMULA</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  /* ── Hill steps ──────────────────────────────────────────────────────────── */
  function renderHillSteps(data) {
    const n = data.size;

    // Key matrix and inverse
    const matrixHTML = (m, label, colorClass) => {
      const cells = m.flat().map(v =>
        `<div class="m-cell ${colorClass}">${v}</div>`).join('');
      return `
        <div class="matrix-block">
          <div class="matrix-label">${label}</div>
          <div class="matrix-grid" style="grid-template-columns:repeat(${n},52px)">${cells}</div>
        </div>`;
    };

    const equationLabel = data.mode === 'encrypt'
      ? 'K (Key Matrix)'
      : 'K⁻¹ (Inverse Matrix)';

    let html = `
      <div class="matrices-row">
        ${matrixHTML(data.key_matrix, 'K (Key Matrix)', '')}
        <div class="matrix-eq">=</div>
        ${matrixHTML(data.inv_matrix, 'K⁻¹ (Inverse mod 26)', 'highlighted')}
      </div>
      <div style="margin-bottom:16px;font-size:11px;color:var(--text-2)">
        det(K) = ${data.det} → det mod 26 = ${data.det_mod} → det⁻¹ mod 26 = ${data.det_inv}
        &nbsp;·&nbsp; Prepared text: <span style="color:var(--blue);font-weight:700">${data.clean_text}</span>
      </div>
      <div style="font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--text-2);margin-bottom:12px">BLOCK COMPUTATIONS</div>`;

    data.blocks.forEach(block => {
      const inputStr  = block.input_chars.join('');
      const outputStr = block.output_chars.join('');
      const rowDetails = block.rows.map(r =>
        `<div class="hill-row-detail">
          [${r.terms}] = ${r.raw} → ${r.raw} mod 26 = <span class="hill-row-result">${r.mod} (${r.out})</span>
        </div>`
      ).join('');

      html += `
        <div class="hill-block">
          <div class="hill-block-title">Block ${block.block_num}: "${inputStr}" → "${outputStr}"</div>
          <div class="hill-vec-row">
            <div>
              <div style="font-size:10px;color:var(--text-2);margin-bottom:4px">INPUT VECTOR</div>
              <div class="hill-vec">
                ${block.input_nums.map((v,i) => `<div class="hill-vec-cell">${block.input_chars[i]}=${v}</div>`).join('')}
              </div>
            </div>
            <div class="hill-op">×</div>
            <div>
              <div style="font-size:10px;color:var(--text-2);margin-bottom:4px">${equationLabel}</div>
              ${matrixHTML(data.work_matrix, '', '')}
            </div>
            <div class="hill-op">=</div>
            <div>
              <div style="font-size:10px;color:var(--text-2);margin-bottom:4px">OUTPUT VECTOR</div>
              <div class="hill-vec">
                ${block.output_nums.map((v,i) => `<div class="hill-vec-cell" style="color:var(--blue)">${block.output_chars[i]}=${v}</div>`).join('')}
              </div>
            </div>
          </div>
          ${rowDetails}
        </div>`;
    });

    stepsBody.innerHTML = html;
  }

  /* ── Playfair steps ──────────────────────────────────────────────────────── */
  function renderPlayfairSteps(data) {
    // Full 5×5 table
    const tableHTML = data.table.flat().map(c =>
      `<div class="pf-tbl-cell">${c}</div>`
    ).join('');

    // Step cards
    const stepCards = data.steps.map(s => `
      <div class="pf-step-card">
        <span class="pf-pair-num">#${s.pair_num}</span>
        <span class="pf-pair input">${s.input_pair}</span>
        <span class="pf-arrow">→</span>
        <span class="pf-pair output">${s.output_pair}</span>
        <div class="pf-rule">
          <span class="rule-name">${s.rule_label}</span>
          &nbsp;·&nbsp; ${s.a}(${s.pos_a[0]},${s.pos_a[1]}) ${s.b}(${s.pos_b[0]},${s.pos_b[1]})
          → ${s.ca}(${s.pos_ca[0]},${s.pos_ca[1]}) ${s.cb}(${s.pos_cb[0]},${s.pos_cb[1]})
        </div>
      </div>`
    ).join('');

    stepsBody.innerHTML = `
      <div class="playfair-table-wrap">
        <div style="font-size:10px;font-weight:700;letter-spacing:.1em;color:var(--text-2);margin-bottom:8px">5×5 KEY TABLE (key: ${data.key})</div>
        <div class="playfair-table-grid">${tableHTML}</div>
      </div>
      <div style="margin-bottom:12px;font-size:11px;color:var(--text-2)">
        Prepared text: <span style="color:var(--rose);font-weight:700;letter-spacing:.1em">${data.prepared}</span>
        &nbsp;·&nbsp; ${data.steps.length} pair(s)
      </div>
      <div style="font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--text-2);margin-bottom:10px">DIGRAPH PAIRS</div>
      <div class="pf-steps-grid">${stepCards}</div>`;
  }

  /* ── Playfair live preview ───────────────────────────────────────────────── */
  function renderPlayfairPreview(key) {
    const container = document.getElementById('playfairPreview');
    if (!container) return;

    if (!key) {
      container.className = 'playfair-preview-empty';
      container.textContent = 'Enter a keyword to preview the table';
      return;
    }

    // Build table client-side (mirrors Python logic)
    const seen = new Set();
    const order = [];
    for (const c of (key.toUpperCase() + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')) {
      const ch = c === 'J' ? 'I' : c;
      if (/[A-Z]/.test(ch) && !seen.has(ch)) {
        seen.add(ch);
        order.push(ch);
      }
    }

    const keySet = new Set(
      key.toUpperCase().replace(/J/g,'I').split('').filter(c => /[A-Z]/.test(c))
    );

    const cells = order.map(c =>
      `<div class="pf-cell ${keySet.has(c) ? 'key-char' : ''}">${c}</div>`
    ).join('');

    container.className = '';
    container.innerHTML = `<div class="playfair-preview-grid">${cells}</div>`;
  }

  /* ── Hill grid rebuild ───────────────────────────────────────────────────── */
  function rebuildHillGrid(n) {
    const grid = document.getElementById('hillMatrixGrid');
    const hint = document.getElementById('hillMatrixHint');
    if (!grid) return;

    grid.className = `matrix-input-grid grid-${n}x${n}`;
    grid.innerHTML = '';
    const defaults2 = [3,3,2,5];
    const defaults3 = [6,24,1,13,16,10,20,17,15];

    const vals = n === 2 ? defaults2 : defaults3;
    for (let i = 0; i < n*n; i++) {
      const inp = document.createElement('input');
      inp.type = 'number'; inp.min = '0'; inp.max = '25';
      inp.value = vals[i] ?? 0;
      inp.className = 'matrix-cell';
      grid.appendChild(inp);
    }

    if (hint) hint.textContent = `(${n*n} values, row by row)`;
  }

  /* ── Adjust Caesar shift ─────────────────────────────────────────────────── */
  function adjustShift(delta) {
    const el = document.getElementById('shiftVal');
    if (!el) return;
    let v = parseInt(el.value) + delta;
    v = Math.max(1, Math.min(25, v));
    el.value = v;
  }

  /* ── Clear ───────────────────────────────────────────────────────────────── */
  function clearOutput() {
    outputText.value = '';
    resultBadge.textContent = '—';
    resultBadge.className = 'result-badge';
    copyBtn.disabled = true;
    copyFb?.classList.remove('show');
    stepsSection.style.display = 'none';
    stepsBody.innerHTML = '';
  }

  clearBtn?.addEventListener('click', () => {
    inputText.value = '';
    charCount.textContent = '0 chars';
    inputText.classList.remove('input-error');
    clearOutput();
  });

  /* ── Copy ────────────────────────────────────────────────────────────────── */
  copyBtn?.addEventListener('click', async () => {
    const text = outputText.value;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      outputText.select();
      document.execCommand('copy');
    }
    copyFb?.classList.add('show');
    setTimeout(() => copyFb?.classList.remove('show'), 2000);
    showToast('Hasil disalin ke clipboard');
  });

  /* ── Update history drawer ───────────────────────────────────────────────── */
  function updateHistoryDrawer(history) {
    const list = document.getElementById('historyList');
    if (!list || !history.length) return;

    const badgeClass = {
      caesar:'badge-caesar', vigenere:'badge-vigenere',
      affine:'badge-affine', hill:'badge-hill', playfair:'badge-playfair',
    };

    list.innerHTML = history.map(e => `
      <div class="history-item">
        <div class="history-meta">
          <span class="history-cipher ${badgeClass[e.slug] || ''}">${e.cipher}</span>
          <span class="history-mode">${e.mode}</span>
          <span class="history-time">${e.timestamp}</span>
        </div>
        <div class="history-text">${esc(e.plaintext)}</div>
        <div class="history-arrow">→</div>
        <div class="history-result">${esc(e.result)}</div>
      </div>`
    ).join('');

    // Ensure badge dot shows
    const btn = document.getElementById('historyToggle');
    if (btn && !btn.querySelector('.badge-dot')) {
      const dot = document.createElement('span');
      dot.className = 'badge-dot';
      btn.appendChild(dot);
    }
  }

  /* ── Utility ─────────────────────────────────────────────────────────────── */
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

});
