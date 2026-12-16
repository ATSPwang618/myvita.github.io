'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require('node:path').join(__dirname, '../site.js'), 'utf8');
function element() {
  const listeners = new Map();
  return {
    textContent: '', attrs: {},
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(name, fn) { listeners.set(name, fn); },
    fire(name, event = {}) { return listeners.get(name)?.({ type: name, ...event }); }
  };
}
function openPage({ block = false, activation = false } = {}) {
  const audio = { ...element(), volume: 1, paused: true, calls: 0, loop: true };
  audio.play = async () => {
    if (++audio.calls === 1 && block) throw Object.assign(new Error('Autoplay blocked'), { name: 'NotAllowedError' });
    audio.paused = false;
    audio.fire('play');
  };
  audio.pause = () => { audio.paused = true; audio.fire('pause'); };
  const music = { ...element(), contains: target => target === music };
  const label = element(), status = element();
  const box = { ...element(), querySelector: () => element() };
  const document = {
    ...element(), querySelectorAll: () => [],
    querySelector: id => ({ '#bgm': audio, '.music-toggle': music, '.music-label': label, '#music-status': status, '.lightbox': box })[id] ?? element()
  };
  vm.runInNewContext(source, { document, window: { navigator: { userActivation: { isActive: activation } } }, sessionStorage: { getItem: () => '1', setItem: () => {} } });
  return { audio, music, label, status, document };
}
const settled = () => new Promise(resolve => setImmediate(resolve));
(async () => {
  const ordinaryClick = { isTrusted: true, target: element() };
  const allowed = openPage();
  assert.equal(allowed.audio.volume, 0.85);
  assert.equal(allowed.audio.calls, 1, 'Every page load attempts audible playback');
  await settled();
  assert.equal(allowed.music.attrs['aria-pressed'], 'true');
  const blocked = openPage({ block: true });
  await settled();
  assert.equal(blocked.audio.paused, true);
  blocked.document.fire('click', { ...ordinaryClick, isTrusted: false });
  assert.equal(blocked.audio.calls, 1, 'Synthetic click must not trigger music');
  blocked.document.fire('click', ordinaryClick);
  await settled();
  assert.equal(blocked.audio.calls, 2, 'First real click retries autoplay');
  assert.equal(blocked.audio.paused, false);
  blocked.music.fire('click');
  blocked.document.fire('click', ordinaryClick);
  assert.equal(blocked.audio.paused, true, 'Explicit pause must win over later clicks');
  assert.equal(blocked.audio.calls, 2);
  const manual = openPage({ block: true });
  await settled();
  manual.document.fire('click', { ...ordinaryClick, target: manual.music });
  assert.equal(manual.audio.calls, 1, 'The play button owns its own click');
  manual.music.fire('click');
  await settled();
  assert.equal(manual.audio.calls, 2);
  assert.equal(manual.audio.paused, false);
  const activated = openPage({ block: true, activation: true });
  await settled();
  activated.document.fire('click', { ...ordinaryClick, isTrusted: false });
  await settled();
  assert.equal(activated.audio.paused, false, 'Forwarded events work during actual browser activation');
  const keyboard = openPage({ block: true });
  await settled();
  keyboard.document.fire('keydown', { ...ordinaryClick, key: 'Escape' });
  assert.equal(keyboard.audio.calls, 1);
  keyboard.document.fire('keydown', { ...ordinaryClick, key: 'Enter' });
  await settled();
  assert.equal(keyboard.audio.calls, 2);
  assert.equal(keyboard.audio.paused, false);
  console.log('PASS: 85% volume, page-load attempt, click/keyboard fallback, explicit play and pause');
})().catch(error => { console.error(error); process.exitCode = 1; });
