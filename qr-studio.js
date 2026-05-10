/* ─────────────────────────────────────────────
   STATE
───────────────────────────────────────────── */
const state = {
  type: 'url',
  content: { url: 'https://qr.studio', text: '', wifi: { ssid: '', pass: '', enc: 'WPA' }, vcard: { name:'', phone:'', email:'', org:'' } },
  darkColor: '#0a0a0b',
  lightColor: '#ffffff',
  transparent: false,
  logo: null,
  logoSize: 20,
  size: 512,
  margin: 2,
  ecl: 'H',
  format: 'png',
};

const ECL_MAP = { L: QRCode.CorrectLevel.L, M: QRCode.CorrectLevel.M, Q: QRCode.CorrectLevel.Q, H: QRCode.CorrectLevel.H };
const ECL_DESC = { L: 'L — Low', M: 'M — Medium', Q: 'Q — Quartile', H: 'H — High' };

/* ─────────────────────────────────────────────
   ACCORDION
───────────────────────────────────────────── */
document.querySelectorAll('.section-head').forEach(head => {
  head.addEventListener('click', () => {
    head.parentElement.classList.toggle('active');
  });
});

/* ─────────────────────────────────────────────
   CONTENT TABS
───────────────────────────────────────────── */
const contentFields = document.getElementById('content-fields');

function renderContentFields() {
  let html = '';
  if (state.type === 'url') {
    html = `<div class="field">
      <div class="label"><span>URL</span></div>
      <input type="url" id="in-url" placeholder="https://example.com" value="${state.content.url}" />
    </div>`;
  } else if (state.type === 'text') {
    html = `<div class="field">
      <div class="label"><span>Text content</span></div>
      <textarea id="in-text" placeholder="Anything you want to encode...">${state.content.text}</textarea>
    </div>`;
  } else if (state.type === 'wifi') {
    html = `
      <div class="field"><div class="label"><span>Network name (SSID)</span></div>
        <input type="text" id="in-ssid" placeholder="MyWifi" value="${state.content.wifi.ssid}" /></div>
      <div class="field"><div class="label"><span>Password</span></div>
        <input type="text" id="in-pass" placeholder="••••••" value="${state.content.wifi.pass}" /></div>
      <div class="field"><div class="label"><span>Encryption</span></div>
        <select id="in-enc">
          <option value="WPA" ${state.content.wifi.enc==='WPA'?'selected':''}>WPA / WPA2</option>
          <option value="WEP" ${state.content.wifi.enc==='WEP'?'selected':''}>WEP</option>
          <option value="nopass" ${state.content.wifi.enc==='nopass'?'selected':''}>None</option>
        </select></div>`;
  } else if (state.type === 'vcard') {
    html = `
      <div class="field"><div class="label"><span>Full name</span></div>
        <input type="text" id="in-name" placeholder="Jane Smith" value="${state.content.vcard.name}" /></div>
      <div class="field"><div class="label"><span>Phone</span></div>
        <input type="text" id="in-phone" placeholder="+1 555 0123" value="${state.content.vcard.phone}" /></div>
      <div class="field"><div class="label"><span>Email</span></div>
        <input type="text" id="in-email" placeholder="jane@example.com" value="${state.content.vcard.email}" /></div>
      <div class="field"><div class="label"><span>Organization</span></div>
        <input type="text" id="in-org" placeholder="Studio Co." value="${state.content.vcard.org}" /></div>`;
  }
  contentFields.innerHTML = html;

  // bind
  contentFields.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('input', () => {
      const id = el.id;
      if (id === 'in-url') state.content.url = el.value;
      else if (id === 'in-text') state.content.text = el.value;
      else if (id === 'in-ssid') state.content.wifi.ssid = el.value;
      else if (id === 'in-pass') state.content.wifi.pass = el.value;
      else if (id === 'in-enc') state.content.wifi.enc = el.value;
      else if (id === 'in-name') state.content.vcard.name = el.value;
      else if (id === 'in-phone') state.content.vcard.phone = el.value;
      else if (id === 'in-email') state.content.vcard.email = el.value;
      else if (id === 'in-org') state.content.vcard.org = el.value;
      regenerate();
    });
  });
}

document.querySelectorAll('.tab[data-type]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab[data-type]').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.type = tab.dataset.type;
    renderContentFields();
    regenerate();
  });
});

function buildContent() {
  if (state.type === 'url') return state.content.url || ' ';
  if (state.type === 'text') return state.content.text || ' ';
  if (state.type === 'wifi') {
    const { ssid, pass, enc } = state.content.wifi;
    return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
  }
  if (state.type === 'vcard') {
    const { name, phone, email, org } = state.content.vcard;
    return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${org}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
  }
  return ' ';
}

/* ─────────────────────────────────────────────
   COLORS
───────────────────────────────────────────── */
const PALETTES = [
  ['#0a0a0b', '#ffffff'],
  ['#1a1a2e', '#e8e8f0'],
  ['#ff6b3d', '#fff5ee'],
  ['#0066ff', '#e6f0ff'],
  ['#10b981', '#ecfdf5'],
  ['#d4ff3a', '#0a0a0b'],
  ['#7c3aed', '#f5f3ff'],
  ['#ef4444', '#fef2f2'],
  ['#0891b2', '#ecfeff'],
  ['#ec4899', '#fdf2f8'],
  ['#000000', '#fbbf24'],
  ['#1e293b', '#fef3c7'],
];

const presetGrid = document.getElementById('presets');
PALETTES.forEach((p, i) => {
  const el = document.createElement('div');
  el.className = 'preset';
  el.style.background = p[1];
  el.innerHTML = `<div class="preset-dot" style="background:${p[0]}"></div>`;
  el.addEventListener('click', () => {
    document.querySelectorAll('.preset').forEach(x => x.classList.remove('active'));
    el.classList.add('active');
    state.darkColor = p[0];
    state.lightColor = p[1];
    document.getElementById('dark-color').value = p[0];
    document.getElementById('light-color').value = p[1];
    document.getElementById('dark-hex').textContent = p[0].toUpperCase();
    document.getElementById('light-hex').textContent = p[1].toUpperCase();
    regenerate();
  });
  presetGrid.appendChild(el);
});

['dark', 'light'].forEach(key => {
  const inp = document.getElementById(`${key}-color`);
  const hex = document.getElementById(`${key}-hex`);
  inp.addEventListener('input', () => {
    state[`${key}Color`] = inp.value;
    hex.textContent = inp.value.toUpperCase();
    document.querySelectorAll('.preset').forEach(x => x.classList.remove('active'));
    regenerate();
  });
});

const transparentSwitch = document.getElementById('transparent-bg');
transparentSwitch.addEventListener('click', () => {
  transparentSwitch.classList.toggle('on');
  state.transparent = transparentSwitch.classList.contains('on');
  regenerate();
});

/* ─────────────────────────────────────────────
   LOGO
───────────────────────────────────────────── */
const logoInput = document.getElementById('logo-input');
const uploadZone = document.getElementById('upload-zone');
const uploadPreview = document.getElementById('upload-preview');
const clearLogoBtn = document.getElementById('clear-logo');

logoInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { showToast('File too large (max 2MB)'); return; }
  const reader = new FileReader();
  reader.onload = (ev) => {
    state.logo = ev.target.result;
    uploadPreview.src = ev.target.result;
    uploadPreview.style.display = 'block';
    uploadZone.classList.add('has-file');
    clearLogoBtn.style.display = 'block';
    regenerate();
  };
  reader.readAsDataURL(file);
});

clearLogoBtn.addEventListener('click', (e) => {
  e.preventDefault();
  state.logo = null;
  uploadPreview.style.display = 'none';
  uploadPreview.src = '';
  uploadZone.classList.remove('has-file');
  clearLogoBtn.style.display = 'none';
  logoInput.value = '';
  regenerate();
});

const logoSizeInput = document.getElementById('logo-size');
logoSizeInput.addEventListener('input', () => {
  state.logoSize = parseInt(logoSizeInput.value);
  document.getElementById('logo-size-val').textContent = state.logoSize + '%';
  positionLogo();
});

/* ─────────────────────────────────────────────
   ADVANCED CONTROLS
───────────────────────────────────────────── */
const sizeInput = document.getElementById('qr-size');
sizeInput.addEventListener('input', () => {
  state.size = parseInt(sizeInput.value);
  document.getElementById('size-val').textContent = state.size + ' px';
  document.getElementById('stat-size').textContent = state.size + '²';
  regenerate();
});

const marginInput = document.getElementById('qr-margin');
marginInput.addEventListener('input', () => {
  state.margin = parseInt(marginInput.value);
  document.getElementById('margin-val').textContent = state.margin;
  regenerate();
});

const eclSelect = document.getElementById('ecl');
eclSelect.addEventListener('change', () => {
  state.ecl = eclSelect.value;
  document.getElementById('ecl-desc').textContent = ECL_DESC[state.ecl];
  document.getElementById('stat-ecl').textContent = ECL_DESC[state.ecl].split(' — ')[1];
  regenerate();
});

document.querySelectorAll('.tab[data-fmt]').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab[data-fmt]').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.format = tab.dataset.fmt;
    document.getElementById('stat-fmt').textContent = state.format.toUpperCase();
  });
});

/* ─────────────────────────────────────────────
   QR GENERATION
───────────────────────────────────────────── */
const stage = document.getElementById('qr-stage');
const qrcodeContainer = document.getElementById('qrcode');
const logoOverlay = document.getElementById('qr-logo-overlay');
let qrInstance = null;
let regenTimeout = null;

function regenerate() {
  stage.classList.add('regenerating');
  clearTimeout(regenTimeout);
  regenTimeout = setTimeout(() => {
    doGenerate();
    stage.classList.remove('regenerating');
  }, 180);
}

function doGenerate() {
  qrcodeContainer.innerHTML = '';

  // background stage color
  stage.style.background = state.transparent ? 'transparent' : state.lightColor;

  // Visual stage size (responsive)
  const stageRect = stage.getBoundingClientRect();
  const displaySize = Math.min(stageRect.width - 40, 400);

  qrInstance = new QRCode(qrcodeContainer, {
    text: buildContent(),
    width: displaySize,
    height: displaySize,
    colorDark: state.darkColor,
    colorLight: state.transparent ? '#ffffff00' : state.lightColor,
    correctLevel: ECL_MAP[state.ecl],
  });

  // The library uses canvas+img. Hide the img if transparent.
  setTimeout(() => {
    const canvas = qrcodeContainer.querySelector('canvas');
    const img = qrcodeContainer.querySelector('img');
    if (img) img.style.display = 'none';
    if (canvas) {
      canvas.style.display = 'block';
      if (state.transparent) makeCanvasTransparent(canvas);
    }
    positionLogo();
  }, 30);
}

function makeCanvasTransparent(canvas) {
  const ctx = canvas.getContext('2d');
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const lightRGB = hexToRgb(state.lightColor);
  for (let i = 0; i < data.data.length; i += 4) {
    if (data.data[i] === lightRGB.r && data.data[i+1] === lightRGB.g && data.data[i+2] === lightRGB.b) {
      data.data[i+3] = 0;
    }
  }
  ctx.putImageData(data, 0, 0);
}

function hexToRgb(hex) {
  const m = hex.replace('#', '');
  return {
    r: parseInt(m.slice(0,2), 16),
    g: parseInt(m.slice(2,4), 16),
    b: parseInt(m.slice(4,6), 16),
  };
}

function positionLogo() {
  if (!state.logo) {
    logoOverlay.style.display = 'none';
    return;
  }
  const canvas = qrcodeContainer.querySelector('canvas');
  if (!canvas) return;
  const cw = canvas.offsetWidth;
  const lw = cw * (state.logoSize / 100);
  logoOverlay.src = state.logo;
  logoOverlay.style.width = lw + 'px';
  logoOverlay.style.height = lw + 'px';
  logoOverlay.style.display = 'block';
}

/* ─────────────────────────────────────────────
   EXPORT / DOWNLOAD
───────────────────────────────────────────── */
async function buildExportCanvas() {
  // Render fresh, full-size QR offscreen
  const off = document.createElement('div');
  off.style.position = 'absolute';
  off.style.left = '-9999px';
  document.body.appendChild(off);
  const tmp = new QRCode(off, {
    text: buildContent(),
    width: state.size,
    height: state.size,
    colorDark: state.darkColor,
    colorLight: state.transparent ? '#ffffff' : state.lightColor,
    correctLevel: ECL_MAP[state.ecl],
  });
  await new Promise(r => setTimeout(r, 60));
  const srcCanvas = off.querySelector('canvas');

  // Compose with margin + logo
  const margin = state.margin * (state.size / 64);
  const finalSize = state.size + margin * 2;
  const out = document.createElement('canvas');
  out.width = finalSize;
  out.height = finalSize;
  const ctx = out.getContext('2d');

  if (!state.transparent) {
    ctx.fillStyle = state.lightColor;
    ctx.fillRect(0, 0, finalSize, finalSize);
  }
  ctx.drawImage(srcCanvas, margin, margin, state.size, state.size);

  if (state.transparent) {
    // make light pixels transparent
    const data = ctx.getImageData(0, 0, finalSize, finalSize);
    const lightRGB = hexToRgb(state.lightColor);
    for (let i = 0; i < data.data.length; i += 4) {
      if (data.data[i] === lightRGB.r && data.data[i+1] === lightRGB.g && data.data[i+2] === lightRGB.b) {
        data.data[i+3] = 0;
      }
    }
    ctx.putImageData(data, 0, 0);
  }

  // Logo overlay
  if (state.logo) {
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const lw = state.size * (state.logoSize / 100);
        const lx = (finalSize - lw) / 2;
        const ly = (finalSize - lw) / 2;
        // white pad
        const pad = lw * 0.1;
        ctx.fillStyle = '#ffffff';
        const r = 8;
        roundRect(ctx, lx - pad, ly - pad, lw + pad*2, lw + pad*2, r);
        ctx.fill();
        ctx.drawImage(img, lx, ly, lw, lw);
        resolve();
      };
      img.src = state.logo;
    });
  }

  document.body.removeChild(off);
  return out;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function buildExportSVG() {
  // Build a simple SVG using the QR matrix from the current canvas (rasterize approach not great for SVG)
  // We rebuild via a simple bit-matrix scan from the offscreen canvas at low res
  const tmpDiv = document.createElement('div');
  tmpDiv.style.position = 'absolute';
  tmpDiv.style.left = '-9999px';
  document.body.appendChild(tmpDiv);
  new QRCode(tmpDiv, {
    text: buildContent(),
    width: 256, height: 256,
    colorDark: '#000000', colorLight: '#ffffff',
    correctLevel: ECL_MAP[state.ecl],
  });
  await new Promise(r => setTimeout(r, 50));
  const cv = tmpDiv.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const img = ctx.getImageData(0, 0, cv.width, cv.height);

  // Find module size: scan first row to find first dark
  // Simple approach: assume the QR fills the canvas; sample a grid
  // Determine module count by walking edges
  let modules = 25; // estimate
  // Scan along middle row to count transitions
  const row = Math.floor(cv.height / 2);
  let count = 0, last = -1;
  for (let x = 0; x < cv.width; x++) {
    const i = (row * cv.width + x) * 4;
    const v = img.data[i] < 128 ? 1 : 0;
    if (v !== last) { count++; last = v; }
  }
  // Heuristic to map count to module dim - we'll instead use the canvas pixel-perfect:
  // We'll just rasterize each pixel that is dark into an SVG rect, then optimize visually
  const cellSize = 4; // sample stride
  let rects = '';
  const sz = cv.width;
  const margin = state.margin * (state.size / 64);
  const totalSize = state.size + margin * 2;
  const scale = state.size / sz;
  for (let y = 0; y < sz; y += cellSize) {
    for (let x = 0; x < sz; x += cellSize) {
      const i = (y * sz + x) * 4;
      const isDark = img.data[i] < 128;
      if (isDark) {
        const px = margin + x * scale;
        const py = margin + y * scale;
        const ps = cellSize * scale;
        rects += `<rect x="${px.toFixed(2)}" y="${py.toFixed(2)}" width="${ps.toFixed(2)}" height="${ps.toFixed(2)}" fill="${state.darkColor}"/>`;
      }
    }
  }
  document.body.removeChild(tmpDiv);

  const bg = state.transparent ? '' : `<rect width="${totalSize}" height="${totalSize}" fill="${state.lightColor}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" width="${totalSize}" height="${totalSize}">${bg}${rects}</svg>`;
  return svg;
}

document.getElementById('download-btn').addEventListener('click', async () => {
  const btn = document.getElementById('download-btn');
  const orig = btn.innerHTML;
  btn.innerHTML = '<div class="spinner"></div> Exporting';

  try {
    if (state.format === 'svg') {
      const svg = await buildExportSVG();
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      triggerDownload(blob, `qr-code.svg`);
    } else {
      const canvas = await buildExportCanvas();
      const mime = state.format === 'jpg' ? 'image/jpeg' : 'image/png';
      const dataUrl = canvas.toDataURL(mime, 0.95);
      const blob = await (await fetch(dataUrl)).blob();
      triggerDownload(blob, `qr-code.${state.format}`);
    }
    showToast('Downloaded successfully');
  } catch (err) {
    console.error(err);
    showToast('Export failed');
  }
  btn.innerHTML = orig;
});

document.getElementById('copy-btn').addEventListener('click', async () => {
  const btn = document.getElementById('copy-btn');
  const orig = btn.innerHTML;
  btn.innerHTML = '<div class="spinner" style="border-color:var(--text); border-top-color:transparent;"></div> Copying';
  try {
    const canvas = await buildExportCanvas();
    canvas.toBlob(async (blob) => {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('Copied to clipboard');
      } else {
        showToast('Clipboard not supported');
      }
      btn.innerHTML = orig;
    });
  } catch (err) {
    console.error(err);
    showToast('Copy failed');
    btn.innerHTML = orig;
  }
});

function triggerDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ─────────────────────────────────────────────
   TOAST
───────────────────────────────────────────── */
const toast = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
}

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
window.addEventListener('load', () => {
  renderContentFields();
  // mark first preset active
  document.querySelectorAll('.preset')[0].classList.add('active');
  regenerate();
});

// Re-render on resize for responsive stage
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(regenerate, 250);
});
