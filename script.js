(function () {
  var GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzd8ZQPp7N84iDG3gpZY1VVYUYzH6eU_C8Ck_lcMwk_7AyxVxvek2Y5BIwiw_EbPDouVw/exec';

  var year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var form = document.getElementById('request-form');
  if (!form) return;

  var status = document.getElementById('form-status');
  var success = document.getElementById('form-success');
  var phoneInput = form.elements['phone'];
  var phoneError = document.getElementById('phone-error');

  function countDigits(value) {
    return (value.match(/\d/g) || []).length;
  }

  function formatPhone(value) {
    var digits = value.replace(/\D/g, '');
    if (!digits) return '';

    var d = digits;
    if (d.charAt(0) === '8') d = '7' + d.slice(1);
    if (d.charAt(0) !== '7') d = '7' + d;
    d = d.slice(0, 11);

    var p1 = d.slice(1, 4);
    var p2 = d.slice(4, 7);
    var p3 = d.slice(7, 9);
    var p4 = d.slice(9, 11);

    var out = '+7';
    if (p1.length) out += ' (' + p1;
    if (p1.length === 3) out += ')';
    if (p2.length) out += ' ' + p2;
    if (p3.length) out += '-' + p3;
    if (p4.length) out += '-' + p4;
    return out;
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', function () {
      phoneInput.value = formatPhone(phoneInput.value);
      if (phoneError) phoneError.textContent = '';
      phoneInput.classList.remove('has-error');
    });

    phoneInput.addEventListener('focus', function () {
      if (!phoneInput.value.trim()) phoneInput.value = '+7 (';
    });

    phoneInput.addEventListener('blur', function () {
      if (countDigits(phoneInput.value) <= 1) phoneInput.value = '';
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var name = form.elements['name'];
    var topic = form.elements['topic'];
    var consent = form.elements['consent'];

    if (!name.value.trim()) {
      status.textContent = 'Укажите имя.';
      status.hidden = false;
      name.focus();
      return;
    }

    if (countDigits(phoneInput.value) < 11) {
      if (phoneError) phoneError.textContent = 'Укажите номер телефона полностью, чтобы мы могли связаться с вами.';
      phoneInput.classList.add('has-error');
      status.hidden = true;
      phoneInput.focus();
      return;
    }

    if (phoneError) phoneError.textContent = '';
    phoneInput.classList.remove('has-error');

    var error = '';
    if (!topic.value.trim()) error = 'Укажите тему обращения.';
    else if (!consent.checked) error = 'Необходимо дать согласие на обработку персональных данных.';

    if (error) {
      status.textContent = error;
      status.hidden = false;
      return;
    }

    var payload = {
      // name: name.value.trim(),
      // phone: phoneInput.value.trim(),
      topic: topic.value.trim(),
      details: document.getElementById('details').value.trim(),
      page: window.location.href
    };

    fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).catch(function (err) {
      console.error('Ошибка отправки заявки в Google Таблицу:', err);
    });

    status.hidden = true;
    form.hidden = true;
    success.hidden = false;
  });

  var modal = document.getElementById('privacy-modal');
  var backdrop = document.getElementById('privacy-backdrop');
  var closeButton = document.getElementById('privacy-close');
  var privacyLink = document.getElementById('privacy-link');
  var lastTrigger = null;

  function openModal(trigger) {
    if (!modal) return;
    lastTrigger = trigger || null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeButton) closeButton.focus();
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  if (privacyLink) {
    privacyLink.addEventListener('click', function (event) {
      event.preventDefault();
      openModal(privacyLink);
    });
  }

  if (backdrop) backdrop.addEventListener('click', closeModal);
  if (closeButton) closeButton.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeModal();
  });
})();
