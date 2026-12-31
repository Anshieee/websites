import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {score,tracks,files,trimLoop,transport} from '../../../dist/vision/pairs/formant/main.mjs'

const {sampleRate}=score
function createBuffer(count,n,rate){
 const channels=Array.from({length:count},()=>new Float32Array(n))
 return {length:n,duration:n/rate,sampleRate:rate,numberOfChannels:count,getChannelData:i=>channels[i]}
}
for(const track of tracks){
 const stems=files(track).map(file=>{
  const {status,stdout,stderr}=spawnSync('ffmpeg',['-v','error','-i',fileURLToPath(file),'-f','f32le','-'],{maxBuffer:32*1024*1024})
  assert.equal(status,0,String(stderr))
  const samples=new Float32Array(stdout.buffer,stdout.byteOffset,stdout.byteLength/4)
  const n=track.frames+2*score.pad
  assert.equal(samples.length,2*n)
  const decoded=createBuffer(2,n,sampleRate)
  for(let ch=0;ch<2;ch++){
   const data=decoded.getChannelData(ch)
   for(let j=0;j<n;j++)data[j]=samples[2*j+ch]
  }
  return trimLoop({createBuffer},decoded,track)
 })
 let max=0,seam=0,min=1
 for(let ch=0;ch<2;ch++){
  const [a,b,c,d]=stems.map(stem=>stem.getChannelData(ch))
  const sums=new Float64Array(16)
  for(let i=0;i<track.frames;i++){
   const x=a[i],y=b[i],z=c[i],w=d[i]
   const positive=Math.max(0,x)+Math.max(0,y)+Math.max(0,z)+Math.max(0,w)
   const negative=Math.min(0,x)+Math.min(0,y)+Math.min(0,z)+Math.min(0,w)
   max=Math.max(max,positive,-negative)
   for(let mask=1;mask<16;mask++){
    const sample=(mask&1?x:0)+(mask&2?y:0)+(mask&4?z:0)+(mask&8?w:0)
    if(i===0||i===track.frames-1){
     const j=track.frames-1
     const end=(mask&1?a[j]:0)+(mask&2?b[j]:0)+(mask&4?c[j]:0)+(mask&8?d[j]:0)
     seam=Math.max(seam,Math.abs(sample-end))
    }
    sums[mask]+=sample*sample
   }
  }
  min=Math.min(min,Math.sqrt(Math.min(...sums.slice(1))/track.frames))
 }
 assert(max<1&&min>.01&&seam<.04,JSON.stringify({max,min,seam}))
 console.log(track.name,'15 mixes · peak',max.toFixed(3),'largest join delta',seam.toFixed(4))
}

// Run transport against a controllable decoder. Race the first play against
// track changes, muting, a seek and an immediate pause.
const starts=[],stops=[]
let networkDown=false
const oldFetch=globalThis.fetch
globalThis.fetch=async url=>({ok:!networkDown,arrayBuffer:()=>new Uint8Array([tracks.findIndex(t=>url.pathname.includes('/'+t.id+'-'))])})
globalThis.AudioContext=class{
 currentTime=0
 resume(){}
 createBuffer=createBuffer
 decodeAudioData(bytes){return createBuffer(2,tracks[bytes[0]].frames+score.pad*2,sampleRate)}
 createBufferSource(){return {connect(){},start(...args){starts.push(args)},stop(){stops.push(1)}}}
 createGain(){return {connect(){},gain:{cancelScheduledValues(){},setTargetAtTime(){}}}}
}
try{
 const player=transport(()=>{},()=>{})
 player.toggle()
 player.select(1);player.select(2);player.set(.32)
 player.layer(1)
 await new Promise(setImmediate)
 assert.equal(starts.length,4)
 assert.equal(player.channel().name,'Night Bus')
 assert.equal(player.enabled[1],false)
 assert(starts.every(([when,offset])=>when===starts[0][0]&&Math.abs(offset-player.duration()*.32)<.001))
 player.pause()
 assert.equal(stops.length,4)
 player.toggle();player.pause()
 await new Promise(setImmediate)
 assert.equal(starts.length,4)
 networkDown=true
 player.select(0)
 await player.play()
 assert(player.error()&&!player.playing())
 networkDown=false
 await player.play()
 assert(!player.error()&&player.playing())
 console.log('Transport races, stem alignment, seek, cancellation and retry passed')
}finally{
 globalThis.fetch=oldFetch
 delete globalThis.AudioContext
}
