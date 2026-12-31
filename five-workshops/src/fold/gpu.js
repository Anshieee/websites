import { frame, stride } from './frame.js'
import { frag, vert } from './shaders.js'
export function makeRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: false })
  if (!gl) return null
  const program = gl.createProgram()
  function attach(type, code) {
    const s = gl.createShader(type)
    gl.shaderSource(s, code)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program, s)
    gl.deleteShader(s)
  }
  attach(gl.VERTEX_SHADER, vert)
  attach(gl.FRAGMENT_SHADER, frag)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const loc = (name) => gl.getUniformLocation(program, name)
  const position = gl.createBuffer(),
    elements = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, position)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements)
  let offset = 0
  for (let [i, len] of [3, 2, 3, 3, 3].entries()) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, len, gl.FLOAT, false, stride * 4, offset * 4)
    offset += len
  }
  const image = gl.createTexture(),
    depth = gl.createTexture(),
    target = gl.createFramebuffer()
  const size = 1536,
    params = (a, v) => gl.texParameteri(gl.TEXTURE_2D, a, v)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, image)
  params(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  params(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  params(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  params(gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, depth)
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.DEPTH_COMPONENT24,
    size,
    size,
    0,
    gl.DEPTH_COMPONENT,
    gl.UNSIGNED_INT,
    null,
  )
  params(gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  params(gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  params(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  params(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.bindFramebuffer(gl.FRAMEBUFFER, target)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
    throw Error('Depth buffer unavailable')
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.uniform1i(loc('artwork'), 0)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  let last
  function draw(piece, t, tex, view, stock) {
    const w = canvas.width,
      h = canvas.height
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, image)
    if (last !== tex) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        tex.w,
        tex.h,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(tex.data.buffer, tex.data.byteOffset, tex.data.byteLength),
      )
      gl.generateMipmap(gl.TEXTURE_2D)
      last = tex
    }
    const { attrs, indices } = frame(piece, t, tex, w, h, view, stock)
    gl.bufferData(gl.ARRAY_BUFFER, attrs, gl.DYNAMIC_DRAW)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.DYNAMIC_DRAW)
    gl.uniform2f(loc('banner'), tex.W, tex.H)
    gl.uniform1i(loc('finish'), ['canvas', 'paper', 'satin'].indexOf(stock.finish))
    gl.uniform1i(loc('depthMap'), 0)
    gl.uniform1i(loc('shadow'), 1)
    gl.bindFramebuffer(gl.FRAMEBUFFER, target)
    gl.viewport(0, 0, size, size)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.drawElements(gl.TRIANGLES, indices.length - 6, gl.UNSIGNED_SHORT, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, w, h)
    gl.uniform1i(loc('depthMap'), 1)
    gl.uniform1i(loc('shadow'), 0)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, (indices.length - 6) * 2)
    gl.enable(gl.DEPTH_TEST)
    gl.drawElements(gl.TRIANGLES, indices.length - 6, gl.UNSIGNED_SHORT, 0)
  }
  function dispose() {
    for (let b of [position, elements]) gl.deleteBuffer(b)
    gl.deleteFramebuffer(target)
    gl.deleteTexture(image)
    gl.deleteTexture(depth)
    gl.deleteProgram(program)
  }
  return { draw, dispose }
}
