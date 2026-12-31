import { enter } from './motion.js'
import { icon, $ } from './dom.js'
import { createViewport } from './viewport.js'
import { stages, duration, activeIndex, rest } from '../fold/sequence.js'
import { P, title, dims } from '../core/patterns.js'
import { clamp, fmt, ease, mix } from '../core/math.js'
import { printTrial } from './export.js'
import { svg, clip, boxD, use, group, stroke } from '../core/svg.js'

const iconButton = (id, label, glyph) =>
  '<button id="' +
  id +
  '" class="square" title="' +
  label +
  '" aria-label="' +
  label +
  '">' +
  icon(glyph) +
  '</button>'
export function createPlayer(changePiece, openCut, save) {
  let design,
    piece,
    texture,
    t = 0,
    playing = false,
    step = -1,
    id = 0,
    stamp = 0,
    speed = 1,
    seek = null,
    shown = false,
    reduce = false
  const viewport = createViewport(pause, () => ({ shown, design, piece, texture, t, playing }))
  const draw = viewport.draw
  function ui() {
    if (!shown) return
    const rows = stages(piece.k),
      index = activeIndex(piece.k, t)
    $('scrub').value = Math.round(t * 1000)
    $('scrub').style.setProperty('--done', t * 100 + '%')
    $('time').textContent = ((duration(piece.k) * t) / 1000).toFixed(1) + ' s'
    if (index !== step) {
      step = index
      $('scrub').setAttribute(
        'aria-valuetext',
        'Step ' + (step + 1) + ' of ' + rows.length + ', ' + rows[step][2],
      )
      $('stepText').textContent = rows[step][3]
      $('chapter').textContent = rows[step][2]
      enter($('chapter'), 1)
      enter($('stepText'), 1, 30)
      $('phaseCount').textContent = step + 1 + ' / ' + rows.length
      document.querySelectorAll('[data-seek]').forEach((b, i) => {
        b.classList.toggle('current', i === step)
        b.classList.toggle('past', i < step)
        b.setAttribute('aria-pressed', i === step)
      })
    }
    $('prevStep').disabled = t < 0.001
    $('nextStep').disabled = t >= 0.999
    const ic = playing ? 'pause' : t === 1 ? 'reset' : 'play'
    if ($('play').dataset.state !== ic) {
      $('jumpEnd').textContent = t === 1 ? 'Show flat' : 'Show result'
      $('play').dataset.state = ic
      $('play').innerHTML = icon(ic, 20)
      $('play').title = playing ? 'Pause' : t === 1 ? 'Replay' : 'Play'
      $('play').setAttribute('aria-label', $('play').title)
    }
  }
  function pause() {
    cancelAnimationFrame(id)
    playing = false
    seek = null
    ui()
  }
  function tick(now) {
    if (!playing || !shown) return
    const dt = clamp(now - stamp, 0, 80)
    stamp = now
    if (!texture) {
      id = requestAnimationFrame(tick)
      return
    }
    if (seek) {
      seek.elapsed += dt * speed
      const p = Math.min(1, seek.elapsed / seek.duration)
      t = mix(seek.start, seek.end, seek.linear ? p : ease(p))
      if (p === 1) {
        t = seek.end
        playing = false
        seek = null
      }
    } else {
      t = Math.min(1, t + (dt * speed) / duration(piece.k))
      if (t >= 1) playing = false
    }
    ui()
    draw()
    if (playing) id = requestAnimationFrame(tick)
  }
  function start() {
    playing = true
    stamp = performance.now()
    ui()
    id = requestAnimationFrame(tick)
  }
  function toggle() {
    if (!shown) return
    if (playing) {
      pause()
      draw()
      return
    }
    if (t >= 1) {
      viewport.reset()
      t = 0
    }
    start()
  }
  function go(end, animate = true, chapter = false) {
    pause()
    if (!animate || reduce || Math.abs(t - end) < 0.01) {
      t = end
      ui()
      draw()
      return
    }
    seek = {
      start: t,
      end,
      elapsed: 0,
      duration: clamp(
        Math.abs(t - end) * duration(piece.k) * (chapter ? 1 : 0.82),
        480,
        chapter ? 6000 : 3200,
      ),
      linear: chapter,
    }
    start()
  }
  function mount(S, chosen, tex) {
    pause()
    design = S
    piece = chosen
    texture = tex
    shown = true
    step = -1
    reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    t = reduce ? 1 : 0
    let p = P[piece.k],
      chapters = stages(p.k)
    const snapshot = svg(
      '0 0 ' + S.W + ' ' + S.H,
      clip(boxD(0, 0, S.W, S.H), '<g opacity=".38">' + use() + '</g>') +
        group(
          'translate(' + piece.x + ' ' + piece.y + ')',
          clip(p.outline, use(-piece.x, -piece.y)) + stroke(p.outline, '#fffde3', S.W * 0.005),
        ),
    )
    $('how').innerHTML =
      `<section class="pad"><h2>Assembly</h2><label class="field"><select class="piecePick" aria-label="Product to assemble">${S.pieces.map((v) => '<option value="' + v.id + '" ' + (v === piece ? 'selected' : '') + '>' + title(S, v) + '</option>').join('')}</select></label><div class="miniMap"><div>${snapshot}</div><div><small>Cut ${fmt(p.W)} × ${fmt(p.H)} cm<br>Finished ${dims(p)}</small><button class="link" id="editPiece">Edit placement</button></div></div></section>
   <section class="pad"><div class="between"><h3>Steps</h3><small>Select to replay</small></div>
   <div id="chapters">${chapters.map((row, i) => '<button data-seek="' + i + '"><span>' + (i + 1) + '</span>' + row[2] + '</button>').join('')}</div>
   <button class="line full mt" id="trial">${icon('print')} Print A4 ${p.k === 3 ? 'pattern' : 'scale model'}</button></section>
   <details class="pad"><summary>Material preview</summary><label class="field">Surface<select id="finish"><option value="canvas">Canvas</option><option value="paper">Paper</option><option value="satin">Satin</option></select></label><label class="between field">Thickness <b id="mmVal">${S.mm} mm</b></label><input id="mm" type="range" aria-label="Thickness in millimetres" min=".1" max="1.5" step=".05" value="${S.mm}"><p class="note">This changes the preview only. Test the pattern with a scrap before cutting the banner.</p></details>`
    $('doc').textContent = title(S, piece) + ' · ' + dims(p)
    $('board').innerHTML = `<div id="viewer"><div id="loading">Preparing artwork…</div>
    <div id="camera">${['Guided', 'Full', 'Front', 'Back'].map((s, i) => '<button data-view="' + i + '">' + s + '</button>').join('')}</div>
    <div class="zoom">${iconButton('zoomIn', 'Zoom in', 'plus')}${iconButton('zoomOut', 'Zoom out', 'minus')}${iconButton('resetView', 'Reset camera', 'reset')}</div>
    <div id="joinLens" hidden></div><div class="gesture">Drag to rotate</div></div>`
    viewport.mount()
    $('bar').innerHTML =
      `<div id="transport"><div class="stepSummary"><b id="phaseCount"></b><h2 id="chapter" aria-live="polite"></h2></div>
   <p id="stepText"></p><div class="transportRow">
   ${iconButton('prevStep', 'Previous step', 'prev')}${iconButton('play', 'Play', 'play')}${iconButton('nextStep', 'Next step', 'next')}
   <input id="scrub" aria-label="Assembly progress" type="range" min="0" max="1000" value="0"><span id="time"></span>
   <select id="speed" aria-label="Playback speed">${[0.25, 0.5, 0.75, 1, 1.5, 2].map((v) => '<option value="' + v + '" ' + (speed === v ? 'selected' : '') + '>' + v + '×</option>').join('')}</select>
   <button class="mint" id="jumpEnd">Show result</button></div></div>`
    document.querySelector('.piecePick').onchange = (e) => changePiece(e.target.value)
    $('editPiece').onclick = openCut
    $('trial').onclick = () => {
      pause()
      printTrial(S, piece)
    }
    $('play').onclick = toggle
    $('jumpEnd').onclick = () => go(t === 1 ? 0 : 1, false)
    $('speed').onchange = (e) => (speed = +e.target.value)
    $('scrub').oninput = (e) => go(+e.target.value / 1000, false)
    $('prevStep').onclick = () => go(step === 0 ? 0 : rest(piece.k, step - 1))
    $('nextStep').onclick = () =>
      go(
        rest(piece.k, t >= rest(piece.k, step) - 0.002 ? Math.min(chapters.length - 1, step + 1) : step),
      )
    document.querySelectorAll('[data-seek]').forEach(
      (b) =>
        (b.onclick = () => {
          const i = +b.dataset.seek
          if (!reduce) t = chapters[i][0]
          go(rest(piece.k, i), true, true)
          if (innerWidth <= 780) window.scrollTo(0, 0)
        }),
    )
    $('finish').value = S.finish
    $('finish').onchange = (e) => {
      S.finish = e.target.value
      save()
      draw()
    }
    $('mm').oninput = (e) => {
      S.mm = +e.target.value
      $('mmVal').textContent = S.mm + ' mm'
      draw()
    }
    $('mm').onchange = save
    $('loading').hidden = !!tex
    ui()
    draw()
    if (!reduce) start()
  }
  function ready(tex) {
    if (!shown) return
    texture = tex
    $('loading').hidden = true
    draw()
  }
  return {
    mount,
    ready,
    pause,
    toggle,
    draw,
    unmount() {
      pause()
      shown = false
    },
  }
}
