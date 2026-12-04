import './war-alert.css';

const words = {
  cs: {
    title: 'Válečný stupeň', close: 'Zavřít', sound: 'Zvuk při změně stupně', conflict: 'Zobrazit záznam konfliktu',
    levels: ['', 'Probíhá válka', 'Hrozí válka', 'Zvýšené riziko', 'Napětí', 'Klid'],
  },
  en: {
    title: 'War alert', close: 'Close', sound: 'Sound on level change', conflict: 'View conflict record',
    levels: ['', 'War underway', 'War imminent', 'Heightened risk', 'Tension', 'Calm'],
  },
};

function validStatus(value) {
  return value && Number.isInteger(value.level) && value.level >= 1 && value.level <= 5 &&
    (value.updatedAt === null || (typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt)))) &&
    typeof value.reason?.cs === 'string' && typeof value.reason?.en === 'string' &&
    (value.conflictId === null || (typeof value.conflictId === 'string' && /^[A-Z0-9-]+$/.test(value.conflictId)));
}

function cue(audio, previous, next) {
  const start = audio.currentTime;
  const pitches = next < previous ? [370, 555] : [555, 370];
  pitches.forEach((pitch, index) => {
    const time = start + index * .16;
    const wave = audio.createOscillator();
    const volume = audio.createGain();
    wave.frequency.value = pitch;
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(.055, time + .025);
    volume.gain.linearRampToValueAtTime(0, time + .15);
    wave.connect(volume);
    volume.connect(audio.destination);
    wave.start(time);
    wave.stop(time + .16);
  });
}

export function startWarAlert(endpoint) {
  const button = document.querySelector('#war-alert');
  const dialog = document.querySelector('#war-details');
  const sound = dialog.querySelector('.war-sound');
  const cells = [...button.querySelectorAll('[data-level]')];
  const detailScale = dialog.querySelector('.war-detail-scale');
  detailScale.append(...cells.map(cell => cell.cloneNode(true)));
  const scaleCells = [...cells, ...detailScale.children];
  const announcement = button.querySelector('[role="status"]');
  const pill = button.querySelector('.war-pill');
  const title = dialog.querySelector('h2');
  const heading = dialog.querySelector('.war-heading');
  const reason = dialog.querySelector('.war-reason');
  const updated = dialog.querySelector('time');
  const link = dialog.querySelector('.war-link');
  const close = dialog.querySelector('.war-close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let language = document.documentElement.lang;
  let status;
  let reading = false;
  let audio;
  let soundEnabled = false;

  function render(nextLanguage = language) {
    language = nextLanguage;
    if (!status) return;
    const text = words[language];
    const { level, updatedAt, conflictId } = status;
    const summary = text.levels[level] + ' · ' + level;
    button.hidden = false;
    button.dataset.level = dialog.dataset.level = level;
    const accessibleSummary = text.title + ' · ' + summary;
    if (announcement.textContent !== accessibleSummary) announcement.textContent = accessibleSummary;
    pill.textContent = heading.textContent = summary;
    for (const cell of scaleCells) cell.classList.toggle('active', Number(cell.dataset.level) === level);
    title.textContent = text.title;
    close.setAttribute('aria-label', text.close);
    reason.textContent = status.reason[language];
    updated.hidden = updatedAt === null;
    if (updatedAt) {
      updated.dateTime = updatedAt;
      updated.textContent = new Intl.DateTimeFormat(language, {
        dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Prague',
      }).format(new Date(updatedAt)) + ' · ' + (language === 'cs' ? 'Praha' : 'Prague');
    }
    link.hidden = conflictId === null;
    if (conflictId) link.href = '#conflicts/' + conflictId;
    link.textContent = text.conflict;
    sound.textContent = text.sound;
    sound.hidden = !window.AudioContext;
  }

  async function refresh() {
    if (reading || document.hidden) return;
    reading = true;
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!response.ok) return;
      const next = await response.json();
      if (!validStatus(next)) return;
      const previous = status?.level;
      status = next;
      render();
      if (previous === undefined || previous === next.level || document.hidden) return;
      if (!reduced.matches) {
        const direction = Math.sign(next.level - previous);
        for (let level = previous + direction; level !== next.level + direction; level += direction) {
          for (const cell of scaleCells.filter(cell => Number(cell.dataset.level) === level)) {
            cell.animate([{ boxShadow: 'none' }, { boxShadow: 'inset 0 0 1rem var(--war-tone)' }, { boxShadow: 'none' }], {
              duration: 370, delay: (Math.abs(level - previous) - 1) * 100,
            });
          }
        }
        pill.animate([{ opacity: .48 }, { opacity: 1 }], { duration: 430 });
      }
      if (soundEnabled && audio?.state === 'running') cue(audio, previous, next.level);
    } catch { /* Keep the last valid status if the request fails. */ }
    finally { reading = false; }
  }

  button.addEventListener('click', () => dialog.showModal());
  link.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  sound.addEventListener('click', async () => {
    sound.disabled = true;
    try {
      if (!soundEnabled) {
        audio ??= new AudioContext();
        await audio.resume();
      }
      soundEnabled = !soundEnabled;
      sound.setAttribute('aria-pressed', String(soundEnabled));
    } catch { /* Audio may be unavailable in the browser. */ }
    finally { sound.disabled = false; }
  });
  document.addEventListener('visibilitychange', refresh);
  window.setInterval(refresh, 30_000);
  void refresh();
  return render;
}
