export function wireMap(main) {
  const view = main.querySelector('#map-viewport');
  const image = main.querySelector('#map-image');
  if (!view || !image) return;
  const minus = main.querySelector('[data-map="out"]');
  const plus = main.querySelector('[data-map="in"]');
  let scale = 1;
  let x = 0;
  let y = 0;
  let drag = null;

  function update() {
    const limitX = Math.max(0, (image.offsetWidth * scale - view.clientWidth) / 2);
    const limitY = Math.max(0, (image.offsetHeight * scale - view.clientHeight) / 2);
    x = Math.max(-limitX, Math.min(x, limitX));
    y = Math.max(-limitY, Math.min(y, limitY));
    image.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + scale + ')';
    view.classList.toggle('zoomed', scale > 1);
    minus.disabled = scale <= 1;
    plus.disabled = scale >= 5;
  }

  function zoom(next) {
    const target = Math.max(1, Math.min(5, next));
    x *= target / scale;
    y *= target / scale;
    scale = target;
    update();
  }

  minus.addEventListener('click', () => zoom(scale / 1.4));
  plus.addEventListener('click', () => zoom(scale * 1.4));
  main.querySelector('[data-map="reset"]').addEventListener('click', () => zoom(1));
  view.addEventListener('pointerdown', event => {
    if (scale === 1 || !event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX - x, y: event.clientY - y };
    view.setPointerCapture(event.pointerId);
  });
  view.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    x = event.clientX - drag.x;
    y = event.clientY - drag.y;
    update();
  });
  view.addEventListener('lostpointercapture', () => { drag = null; });
  view.addEventListener('keydown', event => {
    switch (event.key) {
      case '+': case '=': zoom(scale * 1.4); break;
      case '-': zoom(scale / 1.4); break;
      case '0': zoom(1); break;
      case 'ArrowLeft': x += 38; break;
      case 'ArrowRight': x -= 38; break;
      case 'ArrowUp': y += 38; break;
      case 'ArrowDown': y -= 38; break;
      default: return;
    }
    event.preventDefault();
    update();
  });
  image.addEventListener('load', update);
  const resize = new ResizeObserver(update);
  resize.observe(view);
  update();
  return () => resize.disconnect();
}
