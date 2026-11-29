import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/latin-700.css';
import './style.css';
import { site } from './config.ts';
import { launchState, remainingSeconds, updateDelay } from './countdown.ts';
import { copy, type Language } from './locales.ts';

function element<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const key = 'albatros-language';
const launchTime = Date.parse(site.launch);
const date = element<HTMLTimeElement>('launch-date');
const page = document.documentElement;
const countdown = element('countdown');
const online = element('online');
const stage = element('launch-stage');
const identity = element('server-identity');
const digits = document.querySelectorAll<HTMLElement>('.digit');
const address = element<HTMLInputElement>('server-address');
const discord = element<HTMLAnchorElement>('discord');
const map = element<HTMLAnchorElement>('map');
const mapNote = element('map-note');
const rulesLink = element('rules-link');
const motion = element<HTMLButtonElement>('motion');
const sound = element<HTMLButtonElement>('sound');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const noticeStrip = element('server-notice');
const noticeOpen = element<HTMLButtonElement>('server-notice-open');
const noticeDismiss = element<HTMLButtonElement>('server-notice-dismiss');
const noticeDialog = element<HTMLDialogElement>('server-notice-dialog');
const languages = document.querySelectorAll<HTMLButtonElement>('[data-language]');
const translatable = document.querySelectorAll<HTMLElement>('[data-copy]');
const copyLabel = element('copy-label');
const copyStatus = element('copy-status');
let feedback: 'copied' | 'copyHelp' | undefined;
let language: Language = 'cs';
let paused = false;
let timer: number | undefined;
let copyTimer: number | undefined;
let revealTimer: number | undefined;
let previousOnline: boolean | undefined;
let revealMovement: Animation[] = [];
let previousSecond: number | undefined;
let soundEnabled = false;
let soundFailed = false;
let audioContext: AudioContext | undefined;
let activeSound: AudioBufferSourceNode | undefined;
let lastTickAt = -Infinity;

type SoundCue = 'tick' | 'launch';
const samples: Record<SoundCue, { file: string; gain: number; buffer?: AudioBuffer; loading?: Promise<void> }> = {
  tick: { file: 'clock-tick.wav', gain: 1 },
  launch: { file: 'launch-sound.mp3', gain: 0.4 },
};

try {
  if (localStorage.getItem(key) === 'en') language = 'en';
} catch { /* The switch still works when browser storage is unavailable. */ }

function setMetadata(selector: string, value: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', value);
}

function renderFeedback() {
  const text = copy[language];
  copyLabel.textContent = feedback === 'copied' ? text.copied : text.copy;
  copyStatus.classList.toggle('sr-only', feedback !== 'copyHelp');
  copyStatus.textContent = feedback ? text[feedback] : '';
}

function renderMotionLabel() {
  const label = paused ? copy[language].resume : copy[language].pause;
  motion.setAttribute('aria-label', label);
  motion.title = label;
  motion.dataset.paused = String(paused);
}

function renderSoundLabel() {
  const text = copy[language];
  sound.textContent = soundEnabled ? text.soundOff : text.soundOn;
  if (soundFailed) sound.title = text.soundError;
  else sound.removeAttribute('title');
}

function updateSoundVisibility() {
  sound.hidden = !('AudioContext' in window) || (previousOnline === true && !activeSound);
}

function stopSound() {
  activeSound?.stop();
  activeSound = undefined;
}

function loadSound(context: AudioContext, cue: SoundCue) {
  const sample = samples[cue];
  sample.loading ??= fetch(import.meta.env.BASE_URL + sample.file).then((response) => {
    if (!response.ok) throw new Error(`Sound sample unavailable: ${sample.file}`);
    return response.arrayBuffer();
  }).then((data) => context.decodeAudioData(data)).then((buffer) => {
    sample.buffer = buffer;
  }).catch((error: unknown) => {
    sample.loading = undefined;
    throw error;
  });
  return sample.loading;
}

async function toggleSound() {
  soundEnabled = !soundEnabled;
  soundFailed = false;
  renderSoundLabel();
  if (!soundEnabled) {
    stopSound();
    updateSoundVisibility();
    return;
  }
  try {
    const context = audioContext ??= new AudioContext();
    await Promise.all([context.resume(), loadSound(context, 'tick'), loadSound(context, 'launch')]);
  } catch {
    soundEnabled = false;
    soundFailed = true;
    renderSoundLabel();
  }
}

function playSound(cue: SoundCue) {
  const context = audioContext;
  const sample = samples[cue];
  if (!soundEnabled || !sample.buffer || context?.state !== 'running') return;
  if (cue === 'tick' && context.currentTime - lastTickAt < 0.9) return;
  stopSound();
  const source = context.createBufferSource();
  const volume = context.createGain();
  source.buffer = sample.buffer;
  volume.gain.value = sample.gain;
  source.connect(volume).connect(context.destination);
  source.onended = () => {
    source.disconnect();
    volume.disconnect();
    if (activeSound !== source) return;
    activeSound = undefined;
    updateSoundVisibility();
  };
  activeSound = source;
  if (cue === 'tick') lastTickAt = context.currentTime;
  source.start();
}

function renderLanguage() {
  const text = copy[language];
  page.lang = language;
  document.title = text.title;
  setMetadata('meta[name="description"]', text.description);
  setMetadata('meta[property="og:title"]', text.title);
  setMetadata('meta[property="og:description"]', text.description);
  setMetadata('meta[property="og:locale"]', text.ogLocale);
  element('languages').setAttribute('aria-label', text.language);
  noticeDismiss.setAttribute('aria-label', text.noticeDismiss);
  for (const button of languages) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  for (const item of translatable) {
    item.textContent = text[item.dataset.copy as keyof typeof text];
  }
  const dateText = new Intl.DateTimeFormat(text.locale, {
    timeZone: site.timezone, dateStyle: 'long',
  }).format(launchTime);
  const timeText = new Intl.DateTimeFormat(text.locale, {
    timeZone: site.timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(launchTime);
  date.textContent = `${dateText} · ${timeText}`;
  renderFeedback();
  renderMotionLabel();
  renderSoundLabel();
}

for (const button of languages) {
  button.addEventListener('click', () => {
    const nextLanguage = button.dataset.language as Language;
    if (language === nextLanguage) return;
    language = nextLanguage;
    try { localStorage.setItem(key, language); } catch { /* Storage is optional. */ }
    renderLanguage();
  });
}

noticeOpen.addEventListener('click', () => noticeDialog.showModal());

function closeNotice() {
  if (noticeDialog.dataset.closing) return;
  if (reducedMotion.matches) {
    noticeDialog.close();
    return;
  }
  noticeDialog.dataset.closing = 'true';
  const closing = noticeDialog.animate([
    { opacity: 1, transform: 'translateY(0)' },
    { opacity: 0, transform: 'translateY(-9px)' },
  ], { duration: 175, easing: 'ease-in' });
  const finish = () => {
    noticeDialog.close();
    delete noticeDialog.dataset.closing;
  };
  void closing.finished.then(finish, finish);
}

element('server-notice-close').addEventListener('click', closeNotice);
noticeDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeNotice();
});
noticeDismiss.addEventListener('click', () => {
  document.querySelector<HTMLAnchorElement>('.wordmark')?.focus({ preventScroll: true });
  noticeStrip.inert = true;
  const finish = () => { noticeStrip.hidden = true; };
  if (reducedMotion.matches) {
    finish();
    return;
  }
  const closing = noticeStrip.animate([
    { height: noticeStrip.getBoundingClientRect().height + 'px', opacity: 1, transform: 'translateY(0)' },
    { height: '0px', opacity: 0, transform: 'translateY(-8px)' },
  ], { duration: 255, easing: 'ease-in', fill: 'forwards' });
  void closing.finished.then(finish, finish);
});

async function copyAddress() {
  if (document.activeElement === address) address.setSelectionRange(0, 0);
  let copied = false;
  try {
    await navigator.clipboard.writeText(site.address);
    copied = true;
  } catch {
    address.focus({ preventScroll: true });
    address.select();
    address.setSelectionRange(0, address.value.length);
    try { copied = document.execCommand('copy'); } catch { /* Keep text selected. */ }
    if (copied) element('copy-address').focus({ preventScroll: true });
  }
  feedback = copied ? 'copied' : 'copyHelp';
  renderFeedback();
  window.clearTimeout(copyTimer);
  if (copied) {
    copyTimer = window.setTimeout(() => {
      feedback = undefined;
      renderFeedback();
    }, 2400);
  }
}

element('copy-address').addEventListener('click', copyAddress);
sound.addEventListener('click', toggleSound);
discord.href = site.discord;
map.href = site.map;
element<HTMLAnchorElement>('server-notice-map').href = site.map;
element('server-version').textContent = `Minecraft ${site.version} · ${site.mode}`;
date.dateTime = site.launch;

let target = launchTime;
let staticPreview = false;
if (import.meta.env.DEV) {
  const query = new URLSearchParams(location.search);
  const preview = query.get('preview');
  if (preview === 'countdown') target = Date.now() + 7 * 60 * 60 * 1000;
  if (preview === 'online') target = Date.now() - 1000;
  if (preview === 'transition') target = Date.now() + 8000;
  staticPreview = query.get('panorama') === 'static';
}

function finishReveal() {
  window.clearTimeout(revealTimer);
  for (const animation of revealMovement) animation.cancel();
  revealMovement = [];
  page.classList.remove('launch-reveal');
  countdown.style.removeProperty('--clock-exit-y');
  countdown.hidden = previousOnline === true;
}

function focusView(event?: HashChangeEvent) {
  if (location.hash === '#rules') {
    stopSound();
    updateSoundVisibility();
    if (page.classList.contains('launch-reveal')) finishReveal();
    window.scrollTo(0, 0);
    element('rules-heading').focus({ preventScroll: true });
  } else if (event && new URL(event.oldURL).hash === '#rules') {
    window.scrollTo(0, 0);
    element('rules-link').focus({ preventScroll: true });
  }
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) finishReveal();
});

function showLaunchState(isOnline: boolean, animate: boolean) {
  const crossedLaunch = isOnline && previousOnline === false;
  const reveal = crossedLaunch && animate;
  const positions = reveal
    ? [identity, discord, rulesLink].map((item) => ({ item, previous: item.getBoundingClientRect() }))
    : [];
  const clockY = reveal ? countdown.getBoundingClientRect().top : 0;

  previousOnline = isOnline;
  online.hidden = !isOnline;
  map.hidden = !isOnline;
  mapNote.hidden = !isOnline;
  address.value = isOnline ? site.address : '';
  countdown.inert = isOnline;

  if (crossedLaunch) element('launch-announcement').textContent = copy[language].online;
  if (reveal) {
    for (const digit of digits) {
      digit.textContent = '00';
      digit.removeAttribute('data-wide');
    }
    page.classList.add('launch-reveal');
    countdown.style.setProperty('--clock-exit-y', `${clockY - stage.getBoundingClientRect().top}px`);
    // Keep the existing text at its old position while it settles into the final layout.
    revealMovement = positions.map(({ item, previous }) => {
      const current = item.getBoundingClientRect();
      return item.animate([
        { transform: `translate(${previous.left - current.left}px, ${previous.top - current.top}px)` },
        { transform: 'translate(0, 0)' },
      ], { duration: 1120, easing: 'cubic-bezier(.19, 1, .28, 1)' });
    });
    revealTimer = window.setTimeout(finishReveal, 4100);
  } else {
    finishReveal();
  }
}

function updateClock() {
  window.clearTimeout(timer);
  const now = Date.now();
  const state = launchState(target, now);
  const watching = !document.hidden && location.hash !== '#rules';
  const motionAllowed = !reducedMotion.matches && watching;
  const second = remainingSeconds(target, now);
  if (!state.online && watching && previousSecond === second + 1) playSound('tick');
  previousSecond = second;
  const lastSeconds = !state.online && second < 60;
  countdown.classList.toggle('final-seconds', lastSeconds);
  if (state.online !== previousOnline) {
    const onTime = watching && now - target < 2000;
    const playLaunch = state.online && previousOnline === false && onTime;
    showLaunchState(state.online, motionAllowed && onTime);
    if (playLaunch) playSound('launch');
    updateSoundVisibility();
  }
  if (state.online) return;

  digits.forEach((digit, index) => {
    const next = String(state.units[index]).padStart(2, '0');
    if (digit.textContent === next) return;
    digit.textContent = next;
    digit.toggleAttribute('data-wide', next.length > 2);
    if (motionAllowed) {
      const pulse = lastSeconds && index === digits.length - 1;
      const start: Keyframe = { transform: 'translateY(5px)' };
      const end: Keyframe = { transform: 'translateY(0)' };
      if (pulse) {
        start.filter = 'drop-shadow(0 0 10px rgba(160, 217, 255, .65))';
        end.filter = 'drop-shadow(0 0 0 transparent)';
      }
      digit.animate([start, end], { duration: pulse ? 490 : 240, easing: 'cubic-bezier(.2, .75, .3, 1)' });
    }
  });
  timer = window.setTimeout(updateClock, updateDelay(target, now));
}

renderLanguage();
updateClock();
focusView();
window.addEventListener('hashchange', focusView);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopSound();
    updateSoundVisibility();
  }
  updateClock();
});
window.addEventListener('pageshow', updateClock);

if (!staticPreview) {
  void import('./panorama.ts').then(({ startPanorama }) => startPanorama(
    element<HTMLCanvasElement>('panorama'), motion, reducedMotion,
    (isPaused) => {
      paused = isPaused;
      renderMotionLabel();
    },
  )).catch(() => { /* The banner remains visible. */ });
}
