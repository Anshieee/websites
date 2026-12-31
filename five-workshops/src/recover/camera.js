import { dialog } from '../studio/dom.js'
import { makeSurface, raster } from './images.js'
export async function capture(receive, upload) {
  dialog(
    'Photograph the banner',
    '<div class="r-camera"><p role="status">Waiting for camera permission…</p><video muted playsinline autoplay hidden></video><div class="row"><button class="line" id="cam-file">Choose photo</button><button id="cam-save" class="primary" disabled>Take photo</button></div></div>',
  )
  const modal = document.getElementById('modal'),
    video = modal.querySelector('video'),
    note = modal.querySelector('p'),
    shoot = modal.querySelector('#cam-save')
  let stream,
    closed = false
  function stop() {
    closed = true
    stream?.getTracks().forEach((t) => t.stop())
    video.srcObject = null
    window.removeEventListener('pagehide', stop)
    document.removeEventListener('visibilitychange', hide)
  }
  function hide() {
    if (document.hidden) {
      stop()
      modal.close()
    }
  }
  window.addEventListener('pagehide', stop)
  document.addEventListener('visibilitychange', hide)
  modal.addEventListener('close', stop, { once: true })
  modal.querySelector('#cam-file').onclick = () => {
    stop()
    modal.close()
    upload()
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } },
    })
    if (closed || !modal.open || !video.isConnected) {
      stop()
      return
    }
    video.muted = true
    video.hidden = false
    video.srcObject = stream
    await video.play()
    if (closed) return
    shoot.disabled = false
    note.textContent = 'Fit all four edges in the frame. The image stays in your browser.'
    shoot.onclick = () => {
      if (!video.videoWidth) return
      const scale = Math.min(1, 2400 / Math.max(video.videoWidth, video.videoHeight))
      const g = makeSurface(Math.round(video.videoWidth * scale), Math.round(video.videoHeight * scale))
      g.drawImage(video, 0, 0, g.canvas.width, g.canvas.height)
      const image = raster(g)
      stop()
      modal.close()
      receive(image)
    }
  } catch {
    stop()
    video.hidden = true
    shoot.hidden = true
    note.textContent =
      'Camera access is unavailable in this view. Choose an existing photo or use the standalone app with camera permission.'
  }
}
