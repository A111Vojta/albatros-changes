export function timeRemaining(startsAt, now) {
  const total = Math.max(0, Math.ceil((Date.parse(startsAt) - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor(total / 3600) % 24,
    minutes: Math.floor(total / 60) % 60,
    seconds: total % 60,
  };
}

export function wireEventCountdowns(container, onElapsed) {
  const events = [...container.querySelectorAll('[data-event-start]')].map(card => ({
    startsAt: card.dataset.eventStart,
    countdown: card.querySelector('[data-countdown]'),
    elapsed: card.querySelector('[data-elapsed]'),
  }));
  function tick() {
    const now = Date.now();
    let pending = false;
    for (const { startsAt, countdown, elapsed } of events) {
      const started = Date.parse(startsAt) <= now;
      countdown.hidden = started;
      if (elapsed) elapsed.hidden = !started;
      if (started) continue;
      pending = true;
      for (const [unit, value] of Object.entries(timeRemaining(startsAt, now))) {
        countdown.querySelector('[data-unit="' + unit + '"]').textContent = String(value).padStart(2, '0');
      }
    }
    return pending;
  }
  let timer;
  const update = () => {
    if (tick()) timer = window.setTimeout(update, 1000 - Date.now() % 1000);
    else if (onElapsed) timer = window.setTimeout(onElapsed, 0);
  };
  update();
  return () => window.clearTimeout(timer);
}
