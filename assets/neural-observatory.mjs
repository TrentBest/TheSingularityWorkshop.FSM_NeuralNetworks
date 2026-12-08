export const FIXTURE = Object.freeze({
  input: Object.freeze([2, 1]),
  weights: Object.freeze([Object.freeze([2, 1]), Object.freeze([-1, 3])]),
  bias: Object.freeze([-1, 2]),
  dense: Object.freeze([4, 3]),
  output: Object.freeze([4, 3])
});

export function evaluateFixture(input = FIXTURE.input) {
  if (!Array.isArray(input) || input.length !== 2 || !input.every(Number.isFinite)) {
    throw new RangeError("The observatory fixture requires two finite input values.");
  }
  const dense = FIXTURE.weights.map((row, i) =>
    row.reduce((sum, weight, j) => sum + weight * input[j], FIXTURE.bias[i]));
  if (!dense.every(Number.isFinite)) throw new RangeError("Dense produced a non-finite value.");
  return Object.freeze({
    input: Object.freeze([...input]),
    dense: Object.freeze(dense),
    output: Object.freeze(dense.map(value => Math.max(0, value)))
  });
}

if (typeof document !== "undefined") {
const $ = id => document.getElementById(id);
const canvas = $("network");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const state = { yaw: -0.55, pitch: 0.18, zoom: 1, progress: 0, playing: true, speed: 0.45, dragging: false, lastX: 0, lastY: 0, lastTime: 0 };
  const fixture = evaluateFixture();
  const nodes = [
    { id:"i0", label:"x₀ · 2", layer:0, y:-0.7, z:-0.38, value:2 },
    { id:"i1", label:"x₁ · 1", layer:0, y:0.7, z:0.38, value:1 },
    { id:"d0", label:"Σ₀ · 4", layer:1, y:-0.7, z:0.38, value:4 },
    { id:"d1", label:"Σ₁ · 3", layer:1, y:0.7, z:-0.38, value:3 },
    { id:"o0", label:"ReLU · 4", layer:2, y:-0.7, z:-0.38, value:4 },
    { id:"o1", label:"ReLU · 3", layer:2, y:0.7, z:0.38, value:3 }
  ];
  const edges = [[0,2],[0,3],[1,2],[1,3],[2,4],[3,5]];
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  function project(node, w, h) {
    const x=(node.layer-1)*2.35, y=node.y, z=node.z;
    const cy=Math.cos(state.yaw), sy=Math.sin(state.yaw), cp=Math.cos(state.pitch), sp=Math.sin(state.pitch);
    const rx=x*cy-z*sy, rz=x*sy+z*cy, ry=y*cp-rz*sp, depth=y*sp+rz*cp;
    const scale=(Math.min(w,h)*0.31*state.zoom)/(4.8-depth*0.25);
    return {x:w/2+rx*scale*4.8,y:h/2+ry*scale*4.8,r:Math.max(8,scale*0.38),depth};
  }
  function draw(now=0) {
    const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
    const w=Math.max(1,rect.width),h=Math.max(1,rect.height);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const glow=ctx.createRadialGradient(w/2,h/2,10,w/2,h/2,Math.max(w,h)*.62);
    glow.addColorStop(0,"rgba(32,104,140,.18)");glow.addColorStop(1,"rgba(3,12,22,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const pts=nodes.map(n=>project(n,w,h));
    ctx.lineWidth=2;
    edges.forEach(([a,b],i)=>{
      const p=pts[a],q=pts[b];ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
      ctx.strokeStyle=i<4?"rgba(184,164,255,.62)":"rgba(105,232,255,.7)";ctx.stroke();
      const active=state.progress>=(i<4?0.34:0.68);
      if(active){const local=clamp((state.progress-(i<4?0.34:0.68))*2.7,0,1);const t=(now/1300*state.speed+local)%1;const px=p.x+(q.x-p.x)*t,py=p.y+(q.y-p.y)*t;ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fillStyle="#9af4ff";ctx.shadowColor="#69e8ff";ctx.shadowBlur=14;ctx.fill();ctx.shadowBlur=0;}
    });
    const sorted=nodes.map((n,i)=>({n,p:pts[i]})).sort((a,b)=>a.p.depth-b.p.depth);
    sorted.forEach(({n,p})=>{
      const reached=state.progress>=(n.layer===0?0:n.layer===1?0.34:0.68);
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=n.layer===2?"#123d38":n.layer===1?"#302b51":"#12334b";ctx.shadowColor=n.layer===2?"#86f0c1":"#69e8ff";ctx.shadowBlur=reached?22:8;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=reached?(n.layer===2?"#86f0c1":"#69e8ff"):"#57748d";ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle="#edf7ff";ctx.font="12px ui-monospace,monospace";ctx.textAlign="center";ctx.fillText(n.label,p.x,p.y+p.r+19);
    });
    ctx.fillStyle="rgba(155,178,200,.7)";ctx.font="11px ui-monospace,monospace";ctx.textAlign="center";
    ["INPUT","DENSE · WEIGHTED SUM","OUTPUT · RELU"].forEach((label,i)=>{const p=project({layer:i,y:-1.22,z:0},w,h);ctx.fillText(label,p.x,p.y);});
    if(state.playing){const dt=state.lastTime?Math.min(50,now-state.lastTime):0;state.progress+=dt/10000*state.speed;if(state.progress>1)state.progress=0;}
    state.lastTime=now;updateReadout();requestAnimationFrame(draw);
  }
  function updateReadout(){
    const stage=state.progress<.34?0:state.progress<.68?1:2;
    $("stageName").textContent=["Input values","Dense weighted sums","ReLU outputs"][stage];
    $("denseValue").textContent=stage>=1?JSON.stringify(fixture.dense):"[—, —]";
    $("outputValue").textContent=stage>=2?JSON.stringify(fixture.output):"[—, —]";
    [0,1,2].forEach(i=>$("beat"+i).classList.toggle("active",i===stage));
    $("play").textContent=state.playing?"Pause flow":"Play flow";
  }
  $("play").addEventListener("click",()=>{state.playing=!state.playing;});
  $("step").addEventListener("click",()=>{state.playing=false;state.progress=state.progress<.34?.34:state.progress<.68?.68:0;});
  $("reset").addEventListener("click",()=>{state.progress=0;state.playing=false;});
  $("home").addEventListener("click",()=>{state.yaw=-.55;state.pitch=.18;state.zoom=1;});
  $("speed").addEventListener("input",e=>{state.speed=Number(e.target.value);$("speedValue").textContent=state.speed.toFixed(2)+"×";});
  canvas.addEventListener("pointerdown",e=>{state.dragging=true;state.lastX=e.clientX;state.lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{if(!state.dragging)return;state.yaw+=(e.clientX-state.lastX)*.008;state.pitch=clamp(state.pitch+(e.clientY-state.lastY)*.008,-1.15,1.15);state.lastX=e.clientX;state.lastY=e.clientY;});
  canvas.addEventListener("pointerup",()=>state.dragging=false);canvas.addEventListener("pointercancel",()=>state.dragging=false);
  canvas.addEventListener("wheel",e=>{e.preventDefault();state.zoom=clamp(state.zoom-e.deltaY*.001,.55,1.8);},{passive:false});
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{}).observe(canvas);
  requestAnimationFrame(draw);
}
}
