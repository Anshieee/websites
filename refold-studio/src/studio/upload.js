import { $, toast } from './dom.js'
import { clamp } from '../core/math.js'
export function uploads(S, changed) {
  let uploadKind = 'logo'
  function loadAsset(file) {
    if (!file) return
    let target = uploadKind,
      url = URL.createObjectURL(file),
      img = new Image()
    img.onload = () => {
      try {
        const c = document.createElement('canvas'),
          max = target === 'logo' ? 900 : 3200,
          s = Math.min(1, max / Math.max(img.width, img.height))
        c.width = Math.max(1, Math.round(img.width * s))
        c.height = Math.max(1, Math.round(img.height * s))
        let ctx = c.getContext('2d')
        if (target === 'photo') {
          ctx.fillStyle = S.col[0]
          ctx.fillRect(0, 0, c.width, c.height)
        }
        ctx.drawImage(img, 0, 0, c.width, c.height)
        S[target] = target === 'logo' ? c.toDataURL() : c.toDataURL('image/jpeg', 0.9)
        if (target === 'photo') S.ratio = c.width / c.height
        changed()
        toast('Added to this browser only.')
      } catch {
        toast('The image could not be processed.')
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      toast('Try a PNG, JPEG or WebP image.')
    }
    img.src = url
  }
  function paletteFromPhoto() {
    let img = new Image()
    img.onload = () => {
      let c = document.createElement('canvas')
      c.width = c.height = 60
      let ctx = c.getContext('2d')
      ctx.drawImage(img, 0, 0, 60, 60)
      let data = ctx.getImageData(0, 0, 60, 60).data,
        bins = {}
      for (let i = 0; i < data.length; i += 4) {
        let rgb = [...data.slice(i, i + 3)],
          key = rgb.map((n) => n >> 5).join('')
        if (!bins[key]) bins[key] = { rgb, n: 0 }
        bins[key].n++
      }
      const hex = (arr) =>
        '#' + arr.map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')).join('')
      const rgb = Object.values(bins)
        .sort((a, b) => b.n - a.n)
        .slice(0, 14)
        .map((e) => e.rgb)
        .sort((a, b) => a[1] * 2 + a[0] + a[2] - b[1] * 2 - b[0] - b[2])
      let mid = rgb[rgb.length >> 1],
        last = rgb.at(-1)
      S.col = [
        hex(rgb[0].map((n) => n * 0.32)),
        hex(rgb[rgb.length >> 2]),
        hex(mid),
        hex(last.map((n) => 130 + n * 0.48)),
        hex(last),
        '#fffef7',
      ]
      changed()
    }
    img.src = S.photo
  }
  $('logoBtn').onclick = () => {
    uploadKind = 'logo'
    $('upload').click()
  }
  $('imageBtn').onclick = () => {
    uploadKind = 'photo'
    $('upload').click()
  }
  $('upload').onchange = (e) => {
    loadAsset(e.target.files[0])
    e.target.value = ''
  }
  $('extract').onclick = paletteFromPhoto
}
