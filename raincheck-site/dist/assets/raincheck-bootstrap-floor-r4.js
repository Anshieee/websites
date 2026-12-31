/* Raincheck hosted boot. No inline script, text injection, blob URLs, or pretend progress. */
(() => {
  'use strict';
  const script = document.currentScript;
  const assetBase = new URL('.', script.src);
  const packCount = Number(script.dataset.packCount);
  const assetCount = Number(script.dataset.assetCount);
  const splash = document.getElementById('raincheckBoot');
  const status = document.getElementById('raincheckBootStatus');
  const detail = document.getElementById('raincheckBootDetail');
  const retry = document.getElementById('raincheckBootRetry');
  const fallback = document.getElementById('raincheckBootReload');
  if (!splash || !status || !detail || !retry) return;
  if (fallback) fallback.hidden = true;

  const lock = [];
  for (const sibling of document.body.children) {
    if (sibling === splash || !(sibling instanceof HTMLElement) ||
        /^(?:SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(sibling.tagName) || sibling.inert) continue;
    sibling.inert = true;
    lock.push(sibling);
  }

  let phase = 'loading', slowTimer, runtimeLoaded = false, readySignal = false, resultToken = false;
  function message(title, body) {
    status.textContent = title;
    detail.textContent = body;
  }
  function clearListeners() {
    clearTimeout(slowTimer);
    window.removeEventListener('raincheck:ready', onReady);
    window.removeEventListener('raincheck:boot-error', onRuntimeFailure);
  }
  function fail(title, body) {
    if (phase !== 'loading') return;
    phase = 'failed'; splash.dataset.phase = 'failed';
    clearListeners();
    message(title, body);
    retry.hidden = false;
    retry.focus({preventScroll:true});
  }
  function tryReady() {
    if (phase !== 'loading' || resultToken || !runtimeLoaded || !readySignal) return;
    if (globalThis.raincheckIsReady !== true || !document.getElementById('loading')?.hidden) return;
    resultToken = true;
    phase = 'ready';
    clearListeners();
    splash.hidden = true;
    for (const sibling of lock) sibling.inert = false;
  }
  function onReady() {
    readySignal = true;
    tryReady();
  }
  function onRuntimeFailure(event) {
    const kind = String(event.detail?.kind || '').toLowerCase();
    if (/webgl|graphics/.test(kind)) {
      fail('This browser could not start the scene', 'Check that WebGL is enabled, then retry.');
    } else {
      fail('Raincheck could not start', 'Try reloading the game.');
    }
  }
  function load(name) {
    return new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      // Ordered dynamic classic scripts fetch together and execute in insertion order.
      tag.async = false;
      tag.src = new URL(name, assetBase).href;
      tag.addEventListener('load', resolve, {once:true});
      tag.addEventListener('error', reject, {once:true});
      document.head.append(tag);
    });
  }
  window.addEventListener('raincheck:ready', onReady);
  window.addEventListener('raincheck:boot-error', onRuntimeFailure);
  retry.addEventListener('click', () => location.reload(), {once:true});
  slowTimer = setTimeout(() => {
    if (phase !== 'loading') return;
    splash.dataset.slow = 'true';
    retry.hidden = false;
  }, 30000);

  async function start() {
    if (!Number.isSafeInteger(packCount) || packCount < 1 || packCount > 128 ||
        !Number.isSafeInteger(assetCount) || assetCount < packCount) {
      fail('Raincheck could not start', 'The game files could not be checked. Try reloading.');
      return;
    }
    let loaded = 0;
    const showAssets = () => {
      if (phase !== 'loading') return;
      const counter = loaded ? loaded + ' of ' + packCount + ' asset files ready.' : 'Getting the streets and rooms ready.';
      message('Loading world assets', counter);
    };
    showAssets();
    try {
      const requests = Array.from({length:packCount}, (_,i) =>
        load('payload-' + String(i+1).padStart(2,'0') + '.js').then(() => { loaded++; showAssets(); }));
      await Promise.all(requests);
      if (phase !== 'loading') return;
      const shelf = globalThis.__raincheckHostedPayloadsV1;
      if (!Array.isArray(shelf) || shelf.length !== assetCount ||
          Array.from({length:assetCount}, (_,i) => shelf[i]).some(x => typeof x !== 'string' || !x.length)) {
        fail('Raincheck’s assets could not load', 'Check your connection, then retry.');
        return;
      }
    } catch {
      fail('Raincheck’s assets could not load', 'Check your connection, then retry.');
      return;
    }
    message('Starting the game', 'The world assets are ready.');
    try {
      await load('raincheck-runtime-floor-r4.js');
    } catch {
      fail('The game engine could not load', 'Check your connection, then retry.');
      return;
    }
    if (phase !== 'loading') return;
    runtimeLoaded = true;
    message('Opening Raincheck', 'Preparing the first scene.');
    if (globalThis.raincheckIsReady === true) readySignal = true;
    tryReady();
  }

  // Leave a paint opportunity for this small screen before requesting game assets.
  if (document.hidden || !window.requestAnimationFrame) start();
  else requestAnimationFrame(() => requestAnimationFrame(start));
})();

