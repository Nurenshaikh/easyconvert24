const $ = s => document.querySelector(s);
$('#year').textContent = new Date().getFullYear();

const canvas = $('#preview');
const ctx = canvas.getContext('2d');
const fileInput = $('#photoFile');
const status = $('#status');
let original = null;
let originalFile = null;
let processed = null;
let bg = '#ffffff';
let zoom = 1;
let offsetY = 0;
let dragY = null;
let removeBackgroundFn = null;
const W = 413, H = 531;

function say(message) { status.textContent = message; }

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This image could not be opened.'));
    };
    image.src = url;
  });
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const image = processed || original;
  if (!image) return;
  const scale = Math.max(W / image.width, H / image.height) * zoom;
  const width = image.width * scale;
  const height = image.height * scale;
  const x = (W - width) / 2;
  const y = (H - height) / 2 + offsetY;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  ctx.drawImage(image, x, y, width, height);
  ctx.restore();
}

function setReady(ready) {
  $('#downloadOne').disabled = !ready;
  $('#downloadSheet').disabled = !ready;
  $('#removeBg').disabled = !ready;
  $('#reset').disabled = !ready;
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    say('Please select an image file.');
    return;
  }
  try {
    // Keep the original File. loadImage() revokes its temporary preview URL,
    // so fetching original.src later would always fail with a revoked blob URL.
    originalFile = file;
    original = await loadImage(file);
    processed = null;
    zoom = 1;
    offsetY = 0;
    $('#zoom').value = '1';
    draw();
    setReady(true);
    say('Photo loaded. Select a background colour or remove the original background.');
  } catch (error) {
    originalFile = null;
    original = null;
    setReady(false);
    say(error.message);
  }
});

$('#swatches').addEventListener('click', event => {
  const button = event.target.closest('button[data-color]');
  if (!button) return;
  bg = button.dataset.color;
  document.querySelectorAll('.swatch').forEach(item => item.classList.toggle('active', item === button));
  draw();
});

$('#zoom').addEventListener('input', event => {
  zoom = Number(event.target.value);
  draw();
});

canvas.addEventListener('pointerdown', event => {
  dragY = event.clientY - offsetY;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', event => {
  if (dragY === null) return;
  offsetY = event.clientY - dragY;
  draw();
});
canvas.addEventListener('pointerup', () => { dragY = null; });
canvas.addEventListener('pointercancel', () => { dragY = null; });

$('#reset').addEventListener('click', () => {
  processed = null;
  zoom = 1;
  offsetY = 0;
  $('#zoom').value = '1';
  draw();
  say('Original photo restored.');
});

$('#removeBg').addEventListener('click', async () => {
  if (!originalFile) return;
  const button = $('#removeBg');
  button.disabled = true;
  say('Loading the AI background-removal model. The first download may take a little while…');
  try {
    if (!removeBackgroundFn) {
      const module = await import('https://esm.sh/@imgly/background-removal@1.5.5?bundle');
      // IMG.LY 1.5.5 documents a default export. Keep the named-export
      // fallback for CDN builds that expose it under that name.
      removeBackgroundFn = module.default || module.removeBackground;
      if (typeof removeBackgroundFn !== 'function') {
        throw new Error('The AI module loaded, but its removeBackground function was not found.');
      }
    }

    const result = await removeBackgroundFn(originalFile, {
      model: 'isnet_quint8',
      device: 'cpu',
      debug: true,
      output: { format: 'image/png', quality: 1 },
      progress: (key, current, total) => {
        const percent = total ? Math.round(current / total * 100) : 0;
        say(`Downloading AI model: ${percent}% (${key})`);
      }
    });

    processed = await loadImage(result);
    draw();
    say('Background removed. Choose a new colour above and inspect the edges.');
  } catch (error) {
    console.error('Passport photo background removal failed:', error);
    const detail = error?.message || String(error);
    say(`Background removal failed: ${detail}. Check that your browser can access the AI model CDN, then try again.`);
  } finally {
    button.disabled = false;
  }
});

function exportBlob(outputCanvas, filename) {
  outputCanvas.toBlob(blob => {
    if (!blob) {
      say('Could not create the download.');
      return;
    }
    const anchor = document.createElement('a');
    const url = URL.createObjectURL(blob);
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }, 'image/jpeg', 0.95);
}

$('#downloadOne').addEventListener('click', () => {
  if (!original) return;
  const output = document.createElement('canvas');
  output.width = W;
  output.height = H;
  output.getContext('2d').drawImage(canvas, 0, 0);
  exportBlob(output, 'passport-photo-35x45mm.jpg');
  say('Single passport photo downloaded (413 × 531 px at approximately 300 DPI).');
});

$('#downloadSheet').addEventListener('click', () => {
  if (!original) return;
  const sheet = document.createElement('canvas');
  sheet.width = 1800;
  sheet.height = 1200;
  const sheetContext = sheet.getContext('2d');
  sheetContext.fillStyle = '#fff';
  sheetContext.fillRect(0, 0, sheet.width, sheet.height);
  const columns = 4, rows = 2, cellWidth = 390, cellHeight = 500;
  const gapX = 30, gapY = 35, startX = 105, startY = 65;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = startX + column * (cellWidth + gapX);
      const y = startY + row * (cellHeight + gapY);
      sheetContext.drawImage(canvas, x, y, cellWidth, cellHeight);
      sheetContext.strokeStyle = '#ddd';
      sheetContext.lineWidth = 2;
      sheetContext.strokeRect(x, y, cellWidth, cellHeight);
    }
  }
  exportBlob(sheet, 'passport-photo-8-copies-4x6.jpg');
  say('4 × 6 inch sheet downloaded at 300 DPI. Each of the 8 copies is scaled slightly smaller to fit.');
});
