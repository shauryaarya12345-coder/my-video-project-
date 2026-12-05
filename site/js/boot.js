/* TO DIRECT · boot: wire global chrome, then start the router. */
(function () {
  'use strict';
  const TD = window.TD, $ = TD.$;
  TD.applyTheme(); TD.hud();

  // trail log drawer (HUD + "Today's quests" buttons)
  const log = $('#log');
  const openLog = () => { $('#log-body').innerHTML = TD.logHTML(); $('#log-sub').textContent = TD.state.streak + ' day streak · ' + Object.keys(TD.state.quests).length + ' quests cleared'; log.hidden = false; TD.enhance(log); $('#log-x').focus(); };
  const closeLog = () => { if (log.hidden) return; log.hidden = true; $('#hud').focus(); };
  $('#hud').addEventListener('click', () => (log.hidden ? openLog() : closeLog()));
  $('#log-x').addEventListener('click', closeLog);
  document.addEventListener('click', e => { if (e.target.closest('[data-log]')) openLog(); });
  TD.on('escape', closeLog);

  // mobile menu
  const bg = $('#burger'), mn = $('#mnav');
  const setMenu = on => { mn.hidden = !on; bg.setAttribute('aria-expanded', on); };
  bg.addEventListener('click', () => setMenu(mn.hidden));
  mn.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  TD.on('route', () => { setMenu(false); closeLog(); });
  TD.on('escape', () => setMenu(false));

  // skip link focuses the view instead of changing the hash route
  document.querySelector('[data-skip]').addEventListener('click', e => { e.preventDefault(); $('#view').focus(); });

  TD.start();

  // loader: count up, then iris out (skipped for reduced motion)
  const ld = $('#loader'), n = $('#loader-n');
  if (TD.reduced) { ld.remove(); return; }
  let k = 0; const t0 = performance.now();
  const step = now => { k = Math.min(100, Math.round((now - t0) / 9)); n.textContent = k; if (k < 100) requestAnimationFrame(step); else { ld.classList.add('out'); setTimeout(() => ld.remove(), 1200); } };
  requestAnimationFrame(step);
})();
