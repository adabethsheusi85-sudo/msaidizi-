/* DrawingEngine - picha kuwa mchoro (prototype). Matumizi:
   DrawingEngine.mount(element, {onInsert: function(pngDataUrl){}}) */
(function () {
  'use strict';
  function mount(root, opts) {
    opts = opts || {};
    root.innerHTML =
      '<div class="de"><style>.de{font:16px system-ui,sans-serif}.de .r{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}' +
      '.de button,.de input,.de label.b{font:inherit;padding:8px 12px;border:1px solid #888;border-radius:6px;background:#fff;color:#111}' +
      '.de canvas{width:100%;background:#fff;border:1px solid #888;touch-action:none}</style>' +
      '<div class="r"><label class="b">Piga / chagua picha<input type="file" accept="image/*" hidden></label></div>' +
      '<div class="r"><label>Usafi wa picha <input type="range" min="3" max="35" value="12"></label></div>' +
      '<div class="r"><input type="text" placeholder="Andika jina, kisha gusa sehemu"></div>' +
      '<div class="r"><button data-a="abc">Herufi A, B, C</button><button data-a="undo">Futa jina la mwisho</button>' +
      '<button data-a="save">Hifadhi PNG</button></div><canvas width="900" height="300"></canvas><p role="status"></p></div>';
    var file = root.querySelector('input[type=file]'), range = root.querySelector('input[type=range]'),
      name = root.querySelector('input[type=text]'), cv = root.querySelector('canvas'),
      status = root.querySelector('[role=status]'), ctx = cv.getContext('2d');
    var photo = null, clean = null, labels = [], abc = false, drag = null;
    var M = 220; /* nafasi ya majina pembeni */

    /* Kizingiti kinachobadilika: hushughulikia vivuli kwenye karatasi */
    function process() {
      if (!photo) return;
      var k = Math.min(1, 1000 / Math.max(photo.width, photo.height));
      var w = Math.round(photo.width * k), h = Math.round(photo.height * k);
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(photo, 0, 0, w, h);
      var img = x.getImageData(0, 0, w, h), d = img.data;
      var g = new Uint8Array(w * h), sum = new Float64Array((w + 1) * (h + 1));
      for (var j = 0; j < h; j++) for (var i = 0, row = 0; i < w; i++) {
        var p = j * w + i, q = p * 4;
        g[p] = 0.299 * d[q] + 0.587 * d[q + 1] + 0.114 * d[q + 2];
        row += g[p];
        sum[(j + 1) * (w + 1) + i + 1] = sum[j * (w + 1) + i + 1] + row;
      }
      var r = Math.max(8, Math.round(w / 32)), t = 1 - range.value / 100;
      for (var y = 0; y < h; y++) for (var u = 0; u < w; u++) {
        var x0 = Math.max(0, u - r), x1 = Math.min(w, u + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
        var mean = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
        var n = y * w + u, v = g[n] < mean * t ? 0 : 255;
        d[n * 4] = d[n * 4 + 1] = d[n * 4 + 2] = v; d[n * 4 + 3] = 255;
      }
      x.putImageData(img, 0, 0); clean = c; render();
    }
    function render() {
      if (!clean) return;
      cv.width = clean.width + M * 2; cv.height = clean.height;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(clean, M, 0);
      ctx.fillStyle = ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
      ctx.font = '28px system-ui,sans-serif'; ctx.textBaseline = 'middle';
      labels.forEach(function (l, i) {
        var left = l.x < cv.width / 2, text = abc ? String.fromCharCode(65 + i % 26) : l.t;
        ctx.textAlign = left ? 'right' : 'left';
        ctx.beginPath(); ctx.moveTo(l.ax, l.ay); ctx.lineTo(l.x + (left ? 6 : -6), l.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(l.ax, l.ay, 5, 0, 7); ctx.fill();
        ctx.fillText(text, l.x, l.y, M - 15);
      });
    }
    function point(e) {
      var b = cv.getBoundingClientRect();
      return { x: (e.clientX - b.left) * cv.width / b.width, y: (e.clientY - b.top) * cv.height / b.height };
    }
    cv.onpointerdown = function (e) {
      if (!clean) return;
      var p = point(e);
      drag = labels.find(function (l) { return Math.abs(l.x - p.x) < 100 && Math.abs(l.y - p.y) < 30; });
      if (!drag) {
        if (!name.value.trim()) { status.textContent = 'Andika jina kwanza.'; return; }
        labels.push({ t: name.value.trim(), ax: p.x, ay: p.y, x: p.x < cv.width / 2 ? M - 20 : cv.width - M + 20, y: p.y });
        name.value = ''; status.textContent = ''; render();
      } else cv.setPointerCapture(e.pointerId);
    };
    cv.onpointermove = function (e) { if (drag) { var p = point(e); drag.x = p.x; drag.y = p.y; render(); } };
    cv.onpointerup = cv.onpointercancel = function () { drag = null; };
    file.onchange = function () {
      var f = file.files[0]; if (!f) return;
      var url = URL.createObjectURL(f), im = new Image();
      im.onload = function () { photo = im; labels = []; process(); URL.revokeObjectURL(url); };
      im.onerror = function () { status.textContent = 'Picha haikufunguka. Jaribu JPG au PNG.'; };
      im.src = url;
    };
    range.onchange = process;
    root.querySelector('.de').addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'abc') { abc = !abc; render(); }
      if (a === 'undo') { labels.pop(); render(); }
      if (a === 'save' && clean) {
        var png = cv.toDataURL('image/png');
        if (opts.onInsert) return opts.onInsert(png);
        var l = document.createElement('a'); l.href = png; l.download = 'mchoro.png'; l.click();
      }
    });
  }
  window.DrawingEngine = { mount: mount };
})();
