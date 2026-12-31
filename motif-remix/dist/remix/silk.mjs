// A closed swept volume. Each rib has a moving cross section and a fixed studio light.
// Only geometry goes into this canvas. Wordmarks and navigation remain native type.
const {sin,cos,PI,abs,pow}=Math,tau=2*PI
export function silk(canvas,p,n,turn,time,tiny=false,dimensions) {
 const [w,h,ratio]=dimensions||[canvas.clientWidth,canvas.clientHeight,devicePixelRatio]
 if(!w||!h)return
 const dpr=tiny?1:Math.min(1.7,Math.max(1.2,ratio))
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=w*dpr;canvas.height=h*dpr
 }
 const ctx=canvas.getContext('2d'),u=p.space,rot=turn*4+time*.36+n*.76
 const steps=tiny?150:Math.floor(308+50*u),segments=tiny?32:54,phase=.25+rot
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
 const m=Math.min(canvas.width/1000,canvas.height/790)/1.36*(.84+.13*u)
 ctx.setTransform(m,0,0,m,canvas.width*.49,canvas.height*.50)
 ctx.rotate(-.58+u*.35+.09*sin(rot))
 const rings=[],ripple=[3,2,4,3,5,2][n],yScale=.72+.11*sin(phase*.6)
 const curl=.36+.67*u
 const edge=tiny?1.6:1.02
 const palettes=[
 ['#030722','#081382','#1239ec','#6b9bff','#d2f4ff','#547afa','#0818b4','#020944'],
 ['#0b093a','#161779','#4948fd','#a99afe','#fff0e0','#8374ff','#3427cb','#080238'],
 ['#012639','#053897','#228ffc','#85edff','#f4ffff','#539afd','#0037ba','#011830'],
 ['#120617','#541453','#d72a69','#ff8379','#fff3bc','#fa697c','#971246','#2f081a'],
 ['#120e09','#754321','#be7d36','#fbc26c','#fffac9','#e4b058','#8c502c','#251605'],
 ['#050710','#202341','#8a90b9','#c1caef','#ffffff','#9ea5d2','#373a72','#070a17']
 ]
 const colors=palettes[n]
 for(let i=0;i<steps;i++){
  const a=tau*i/steps,ca=cos(a),sa=sin(a)
  const wave=sin(ripple*a+phase),rev=cos(ripple*a+phase)
  const r=283+(21+21*u)*wave+16*sin(2*a-rot)
  const ox=r*ca,oy=r*sa*yScale,oz=116*sa+84*rev
  const twist=(1+n%2*.5)*a+phase*.66+.49*wave*curl
  const ct=cos(twist),st=sin(twist),sw=(165+24*u+14*sin(a*3+rot))*p.intensity
  const cr=38+52*u+20*sin(2*a+phase)
  const shape=new Path2D()
  for(let j=0;j<segments;j++){
   const v=tau*j/segments,b=cos(v),d=sin(v),sq=.56+.33*u
   const x=sw*Math.sign(b)*pow(abs(b),sq),y=cr*Math.sign(d)*pow(abs(d),sq)
   const radial=x*ct-y*st,deep=x*st+y*ct
   const X=ox+ca*radial-sa*deep*.28
   const Y=oy+sa*radial*yScale+deep*.85+ca*radial*.12
   if(j)shape.lineTo(X,Y);else shape.moveTo(X,Y)
  }
  shape.closePath()
  rings.push({a,ox,oy,oz,shape,sw,twist,i})
 }
 rings.sort((a,b)=>a.oz-b.oz)
 for(const {a,ox,oy,oz,shape,sw,twist,i} of rings){
  const light=.5+.5*sin(2*a+twist+.72)
  const dir=a+twist*.44+.4,rad=sw*(1.28+.32*cos(2*a))
  const dx=rad*cos(dir),dy=rad*sin(dir)
  const grad=ctx.createLinearGradient(ox-dx,oy-dy,ox+dx,oy+dy)
  const highlight=.43+.20*sin(a*2+rot*.84)
  const stops=[0,highlight*.54,highlight*.82,highlight-.02,highlight+.014,highlight+.1,highlight+.23,1]
  colors.forEach((c,k)=>grad.addColorStop(stops[k],c))
  ctx.fillStyle=grad;ctx.fill(shape)
  
  ctx.lineWidth=edge
  ctx.strokeStyle='rgba(200,224,255,'+(.19+.41*light+(i%6===0?.18:0))+')'
  ctx.stroke(shape)
 }
}
