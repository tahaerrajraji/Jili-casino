const motion = document.querySelector('#motion');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = document.querySelector('.scene');
const hero = document.querySelector('.hero');
const rabbit = document.querySelector('.rewardArt');
let paused, frame, x = 0, y = 0;
document.querySelectorAll('[data-depth]').forEach(el => el.style.setProperty('--d', el.dataset.depth));
function render() {
  frame = 0;
  scene.style.setProperty('--dx', (paused ? 0 : x) + 'px');
  scene.style.setProperty('--dy', (paused ? 0 : y + Math.min(scrollY,650)*.085) + 'px');
  const offset = rabbit.getBoundingClientRect().top - innerHeight*.33;
  rabbit.firstElementChild.style.translate = paused ? '' : '0 ' + Math.max(-28,Math.min(28,-offset*.09)) + 'px';
}
function schedule() {
  if (!paused && !frame) frame = requestAnimationFrame(render);
}
function setMotion(stop) {
  paused = stop;
  root.classList.toggle('paused',paused);
  root.classList.toggle('optin',!paused);
  motion.textContent = paused ? '▶' : 'Ⅱ';
  motion.title = paused ? 'Resume animation' : 'Pause animation';
  motion.setAttribute('aria-label',motion.title);
  render();
}
setMotion(reduced.matches);
motion.onclick = () => setMotion(!paused);
reduced.addEventListener('change', () => setMotion(reduced.matches));
hero.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || paused) return;
  const box = hero.getBoundingClientRect();
  x = (e.clientX/box.width-.5)*32;
  y = ((e.clientY-box.top)/box.height-.5)*26;
  schedule();
});
hero.addEventListener('pointerleave', () => { x=y=0; schedule(); });
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
const modal = document.querySelector('dialog');
let group, current;
function preview(index) {
  current = (index+group.length)%group.length;
  const tile = group[current];
  const img = modal.querySelector('img');
  img.src = tile.firstElementChild.src;
  img.alt = tile.dataset.title;
  document.querySelector('#caption').textContent = tile.dataset.title;
  if (!modal.open) modal.showModal();
}
modal.querySelector('.dismiss').onclick = () => modal.close();
modal.onclick = e => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
  }
};
modal.querySelectorAll('[data-step]').forEach(b => b.onclick = () => preview(current+Number(b.dataset.step)));
modal.onkeydown = e => {
  if (e.key==='ArrowLeft') preview(current-1);
  if (e.key==='ArrowRight') preview(current+1);
};
document.querySelectorAll('.rail').forEach(rail => {
  const track = rail.querySelector('.track');
  const tiles = [...track.children];
  const [back,next] = rail.querySelectorAll('[data-step]');
  function update() {
    back.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth-2;
  }
  for (const b of [back,next]) b.onclick = () => {
    const stride = tiles[1].offsetLeft-tiles[0].offsetLeft;
    track.scrollBy({left: stride * Math.max(1,Math.floor(track.clientWidth/stride))*Number(b.dataset.step),behavior:paused?'instant':'smooth'});
  };
  track.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(track);
  tiles.forEach((tile,i) => tile.onclick = () => { group=tiles; preview(i); });
  update();
});
