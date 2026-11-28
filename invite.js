const entrance = document.querySelector('#entrance');
const heroTitle = document.querySelector('#couple-title');
const heroCopy = document.querySelector('.hero-copy');
const music = document.querySelector('#invite-music');
const musicToggle = document.querySelector('.music-toggle');

function syncMusicButton() {
  musicToggle.setAttribute('aria-pressed', String(!music.paused));
  const label = music.paused ? 'संगीत चलाएँ' : 'संगीत रोकें';
  musicToggle.setAttribute('aria-label', label);
  musicToggle.title = label;
}

function playMusic() {
  music.play().catch(syncMusicButton);
}

function openEntrance() {
  if (entrance.hidden || entrance.classList.contains('is-opening')) return;
  entrance.inert = true;
  entrance.classList.add('is-opening');
  heroCopy.inert = false;
  window.setTimeout(() => { entrance.hidden = true; }, 1500);
}

musicToggle.hidden = false;
music.addEventListener('play', syncMusicButton);
music.addEventListener('pause', syncMusicButton);
musicToggle.addEventListener('click', () => {
  if (music.paused) playMusic();
  else music.pause();
});

if (!location.hash || location.hash === '#home') {
  entrance.hidden = false;
  heroCopy.inert = true;
  document.querySelector('#open-invite').addEventListener('click', () => {
    openEntrance();
    playMusic();
    heroTitle.focus({ preventScroll: true });
  });
  document.querySelector('#skip-invite').addEventListener('click', () => {
    openEntrance();
    heroTitle.focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', openEntrance, { once: true });
}

const departure = Date.parse('2026-12-03T15:00:00+05:30');
const countdown = document.querySelector('#countdown');
const countdownCaption = document.querySelector('#countdown-caption');
const hindiNumbers = new Intl.NumberFormat('hi-IN-u-nu-deva', { minimumIntegerDigits: 2, useGrouping: false });
const digits = ['days', 'hours', 'minutes', 'seconds'].map(id => document.getElementById(id));

function updateCountdown() {
  const remaining = Math.max(0, Math.ceil((departure - Date.now()) / 1000));
  if (!remaining) {
    countdown.hidden = true;
    countdownCaption.textContent = 'बारात प्रस्थान का निर्धारित समय आ चुका है।';
    return false;
  }
  const values = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ];
  digits.forEach((digit, index) => {
    digit.textContent = hindiNumbers.format(values[index]);
  });
  return true;
}

if (updateCountdown()) {
  const timer = window.setInterval(() => {
    if (!updateCountdown()) window.clearInterval(timer);
  }, 1000);
}

const canvas = document.querySelector('#scratch');
const context = canvas.getContext('2d', { willReadFrequently: true });
const revealButton = document.querySelector('#reveal-date');
let activePointer = null;
let previousPoint;

function revealDate() {
  canvas.hidden = true;
  revealButton.hidden = true;
}

if (context) {
  revealButton.hidden = false;
  const { clientWidth: width, clientHeight: height } = canvas;
  canvas.width = width;
  canvas.height = height;
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#909973');
  gradient.addColorStop(.52, '#dfe3be');
  gradient.addColorStop(1, '#9ca683');
  context.beginPath();
  context.moveTo(width * .5, 46);
  context.bezierCurveTo(width * .3, -13, width * .02, 14, width * .07, 81);
  context.bezierCurveTo(width * .1, 127, width * .37, 168, width * .5, 188);
  context.bezierCurveTo(width * .63, 168, width * .9, 127, width * .93, 81);
  context.bezierCurveTo(width * .98, 14, width * .7, -13, width * .5, 46);
  context.closePath();
  context.fillStyle = gradient;
  context.fill();
  context.strokeStyle = '#7a7750';
  context.lineWidth = 2;
  context.stroke();
  const initialPixels = context.getImageData(0, 0, width, height).data;
  let covered = 0;
  for (let alpha = 3; alpha < initialPixels.length; alpha += 64) {
    if (initialPixels[alpha] > 200) covered++;
  }
  context.fillStyle = '#273a28';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '28px Georgia, serif';
  context.fillText('❧', width / 2, height / 2 - 22);
  context.font = '600 16px system-ui, sans-serif';
  context.fillText('तारीख जानने के लिए खुरचें', width / 2, height / 2 + 7);
  context.globalCompositeOperation = 'destination-out';
  context.lineCap = 'round';
  context.lineWidth = 42;

  function scratch(event) {
    const bounds = canvas.getBoundingClientRect();
    const point = {
      x: (event.clientX - bounds.left) * canvas.width / bounds.width,
      y: (event.clientY - bounds.top) * canvas.height / bounds.height,
    };
    context.beginPath();
    if (previousPoint) {
      context.moveTo(previousPoint.x, previousPoint.y);
      context.lineTo(point.x, point.y);
      context.stroke();
    } else {
      context.arc(point.x, point.y, context.lineWidth / 2, 0, Math.PI * 2);
      context.fill();
    }
    previousPoint = point;
  }

  canvas.addEventListener('pointerdown', event => {
    if (activePointer !== null || event.button !== 0) return;
    activePointer = event.pointerId;
    canvas.setPointerCapture(activePointer);
    scratch(event);
  });

  canvas.addEventListener('pointermove', event => {
    if (event.pointerId === activePointer) scratch(event);
  });

  canvas.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== activePointer) return;
    activePointer = null;
    previousPoint = undefined;
    const pixels = context.getImageData(0, 0, width, height).data;
    let cleared = 0;
    for (let alpha = 3; alpha < pixels.length; alpha += 64) {
      if (initialPixels[alpha] > 200 && pixels[alpha] === 0) cleared++;
    }
    if (cleared / covered > .28) revealDate();
  });

  revealButton.addEventListener('click', () => {
    revealDate();
    document.querySelector('#date-heading').focus({ preventScroll: true });
  });
} else {
  revealDate();
}

const dialog = document.querySelector('#card-viewer');
const cardImage = dialog.querySelector('img');
const cardCaption = dialog.querySelector('#card-caption');

const gallery = document.querySelector('.gallery-feature');
const featuredCard = document.querySelector('#featured-card');
const featuredImage = featuredCard.querySelector('img');
const featuredCaption = featuredCard.querySelector('span');
const thumbnails = [...document.querySelectorAll('.photo-thumbnails a')];
let currentCard = 0;

function selectCard(index) {
  currentCard = (index + thumbnails.length) % thumbnails.length;
  const thumbnail = thumbnails[currentCard];
  featuredCard.href = thumbnail.href;
  featuredCard.dataset.caption = thumbnail.dataset.caption;
  const photo = thumbnail.querySelector('img');
  featuredImage.width = Number(photo.getAttribute('width'));
  featuredImage.height = Number(photo.getAttribute('height'));
  featuredImage.src = thumbnail.href;
  featuredCaption.textContent = thumbnail.dataset.caption;
  thumbnails.forEach((link, position) => {
    if (position === currentCard) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

gallery.hidden = false;
selectCard(currentCard);
document.querySelector('#previous-card').addEventListener('click', () => selectCard(currentCard - 1));
document.querySelector('#next-card').addEventListener('click', () => selectCard(currentCard + 1));

thumbnails.forEach((link, index) => link.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  selectCard(index);
}));

if (typeof dialog.showModal === 'function') {
  [featuredCard, ...document.querySelectorAll('.card-pages a')].forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    cardImage.src = link.href;
    cardImage.alt = link.dataset.caption;
    cardCaption.textContent = link.dataset.caption;
    dialog.showModal();
  }));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const reply = document.querySelector('#reply');
const guestField = document.querySelector('#guest-field');
const guestCount = document.querySelector('#guest-count');
const guestName = document.querySelector('#guest-name');
const hostNumber = '919839417448';
const fewerGuests = document.querySelector('#fewer-guests');
const moreGuests = document.querySelector('#more-guests');

function openWhatsApp(message) {
  window.open('https://wa.me/' + hostNumber + '?text=' + encodeURIComponent(message), '_blank', 'noopener');
}

function syncGuestStepper() {
  fewerGuests.disabled = !Number.isFinite(guestCount.valueAsNumber) || guestCount.valueAsNumber <= 1;
}

fewerGuests.addEventListener('click', () => {
  guestCount.stepDown();
  guestCount.setCustomValidity('');
  syncGuestStepper();
});
moreGuests.addEventListener('click', () => {
  guestCount.stepUp();
  guestCount.setCustomValidity('');
  syncGuestStepper();
});
guestCount.addEventListener('input', syncGuestStepper);

function updateGuestCount() {
  const attending = reply.elements.attendance.value === 'yes';
  guestField.hidden = !attending;
  guestCount.disabled = !attending;
  guestCount.required = attending;
  syncGuestStepper();
}

reply.querySelectorAll('[name=attendance]').forEach(choice => choice.addEventListener('change', updateGuestCount));
window.addEventListener('pageshow', updateGuestCount);
updateGuestCount();

reply.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(reply);
  const name = values.get('name').trim();
  if (!name) {
    guestName.setCustomValidity('कृपया अपना नाम लिखें।');
    guestName.reportValidity();
    return;
  }

  const answers = {
    yes: 'मैं विवाह समारोह में शामिल होऊँगा / होऊँगी।',
    no: 'मैं विवाह समारोह में शामिल नहीं हो पाऊँगा / पाऊँगी।',
  };
  const attendance = values.get('attendance');
  const lines = ['नमस्ते शर्मा परिवार,', 'हर्षित और नेहा के विवाह के लिए मेरा जवाब', 'नाम — ' + name, answers[attendance]];
  if (attendance === 'yes') lines.push('कुल मेहमान — ' + values.get('guests'));
  const message = values.get('message').trim();
  if (message) lines.push('संदेश — ' + message);

  openWhatsApp(lines.join('\n'));
  document.querySelector('#reply-status').textContent = 'जवाब भेजने के लिए व्हाट्सऐप में भेजने का बटन दबाएँ।';
});

const blessingForm = document.querySelector('#blessing-form');
const blessingMessage = document.querySelector('#blessing-message');
blessingForm.addEventListener('submit', event => {
  event.preventDefault();
  const message = blessingMessage.value.trim();
  if (!message) {
    blessingMessage.setCustomValidity('कृपया अपना आशीर्वाद लिखें।');
    blessingMessage.reportValidity();
    return;
  }
  openWhatsApp('हर्षित और नेहा के लिए आशीर्वाद\n' + message);
  document.querySelector('#blessing-status').textContent = 'आशीर्वाद भेजने के लिए व्हाट्सऐप में भेजने का बटन दबाएँ।';
});

const inviteUrl = /^https?:$/.test(location.protocol) && !['127.0.0.1', 'localhost'].includes(location.hostname)
  ? location.origin + location.pathname
  : '';
const inviteText = 'शर्मा परिवार का स्नेह निमंत्रण\nहर्षित संग नेहा · गुरुवार, ३ दिसंबर २०२६\n' + inviteUrl;
document.querySelector('#share').href = 'https://wa.me/?text=' + encodeURIComponent(inviteText.trim());

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (entry.boundingClientRect.top >= 0) entry.target.classList.add('scroll-enter');
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('main > .section, .celebrations > li, .venues > article').forEach(item => observer.observe(item));
}

const hindiValidation = new Map([
  [guestName, 'कृपया अपना नाम लिखें।'],
  [guestCount, 'कृपया मेहमानों की सही संख्या लिखें। सबसे कम संख्या एक है।'],
  [blessingMessage, 'कृपया अपना आशीर्वाद लिखें।'],
]);
for (const [field, message] of hindiValidation) {
  field.addEventListener('invalid', () => {
    if (!field.validity.customError) field.setCustomValidity(message);
  });
  field.addEventListener('input', () => field.setCustomValidity(''));
}
