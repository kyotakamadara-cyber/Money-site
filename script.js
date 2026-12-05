(function () {
  'use strict';
  var PHONE = '2250702236849';
  var MAX_FILES = 5, MAX_SIZE = 8 * 1024 * 1024, TYPES = ['image/png', 'image/jpeg', 'image/webp'];
  var NAMES = { logo: 'Logo', affiche: 'Affiche', site: 'Site internet', video: 'Vidéo', autre: 'Autre projet' };
  var form = document.getElementById('orderForm');
  var photos = document.getElementById('photos');
  var list = document.getElementById('fileList');
  var status = document.getElementById('status');

  function service() { return form.querySelector('input[name="service"]:checked').value; }

  function showPanel() {
    var s = service();
    form.querySelectorAll('.panel').forEach(function (p) {
      var on = p.dataset.service === s;
      p.hidden = !on;
      p.disabled = !on;
    });
  }

  function say(msg, isErr) {
    status.textContent = msg;
    status.className = isErr ? 'err' : '';
  }

  function validFiles() {
    var files = Array.prototype.slice.call(photos.files);
    if (files.length > MAX_FILES) return { error: 'Maximum ' + MAX_FILES + ' photos.' };
    for (var i = 0; i < files.length; i++) {
      if (TYPES.indexOf(files[i].type) === -1) return { error: 'Seuls les formats JPG, PNG et WebP sont acceptés.' };
      if (files[i].size > MAX_SIZE) return { error: 'Chaque photo doit faire moins de 8 Mo.' };
    }
    return { files: files };
  }

  function showFiles() {
    list.textContent = '';
    var r = validFiles();
    if (r.error) { say(r.error, true); return; }
    say('');
    r.files.forEach(function (f) {
      var li = document.createElement('li');
      li.textContent = f.name;
      list.appendChild(li);
    });
  }

  function clean(v) { return String(v).replace(/[\u0000-\u001F\u007F]+/g, ' ').trim().slice(0, 800); }

  function buildMessage() {
    var lines = ['Bonjour KGB, nouvelle demande : *' + NAMES[service()] + '*'];
    var fields = form.querySelectorAll('input:not([type=radio]):not([type=file]), select, textarea');
    fields.forEach(function (el) {
      if (el.disabled || el.closest('fieldset:disabled')) return;
      var v = clean(el.value);
      if (v) lines.push('• ' + el.name + ' : ' + v);
    });
    return lines.join('\n');
  }

  function validate() {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (el) {
      if (el.closest('fieldset:disabled')) return;
      var bad = !el.value.trim();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
  }

  form.addEventListener('change', function (e) { if (e.target.name === 'service') showPanel(); });
  photos.addEventListener('change', showFiles);

  document.querySelectorAll('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = form.querySelector('input[name="service"][value="' + b.dataset.pick + '"]');
      if (r) { r.checked = true; showPanel(); }
      document.getElementById('commande').scrollIntoView();
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) { say('Complétez les champs obligatoires.', true); return; }
    var r = validFiles();
    if (r.error) { say(r.error, true); return; }
    var text = buildMessage();
    var files = r.files;

    if (files.length && navigator.canShare && navigator.canShare({ files: files })) {
      navigator.share({ files: files, text: text }).then(function () {
        say('Choisissez WhatsApp puis le contact KGB pour envoyer votre demande et vos photos.');
      }).catch(function (err) {
        if (err && err.name !== 'AbortError') say('Envoi impossible. Réessayez.', true);
      });
      return;
    }
    window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    say(files.length ? 'WhatsApp est ouvert. Joignez vos photos avec le bouton 📎 dans la conversation.' : 'WhatsApp est ouvert. Appuyez sur envoyer.');
  });

  showPanel();
})();
