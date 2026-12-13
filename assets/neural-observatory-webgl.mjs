const FIXTURE = Object.freeze({
  input: Object.freeze([2, 1]),
  dense: Object.freeze([4, 3]),
  output: Object.freeze([4, 3]),
  modelVersion: "browser-teaching-fixture"
});

export function fixtureFromTraceDocument(document) {
  if (!document || document.schemaVersion !== "fsm-neuralnetworks.execution-trace.v1" ||
      document.evaluatorId !== "cpu-reference" || document.elementType !== "float64" ||
      typeof document.modelVersion !== "string" || !document.modelVersion.trim() ||
      document.truncated !== false || !Array.isArray(document.records)) {
    throw new RangeError("Unsupported or malformed CPU reference trace document.");
  }
  const expected = [["input-0", "values"], ["dense-0", "pre-activation"], ["relu-0", "values"]];
  const vectors = expected.map(([nodeId, outputPort], sequence) => {
    const record = document.records[sequence];
    if (!record || record.sequence !== sequence || record.nodeId !== nodeId ||
        record.outputPort !== outputPort || record.elementType !== "float64" ||
        !Array.isArray(record.shape) || record.shape.length !== 1 || record.shape[0] !== 2 ||
        !Array.isArray(record.values) || record.values.length !== 2 ||
        !record.values.every(Number.isFinite)) {
      throw new RangeError("Trace records do not match the Observatory Input → Dense → ReLU contract.");
    }
    return Object.freeze([...record.values]);
  });
  if (document.records.length !== expected.length) {
    throw new RangeError("The Observatory requires exactly three complete node records.");
  }
  return Object.freeze({ input: vectors[0], dense: vectors[1], output: vectors[2], modelVersion: document.modelVersion });
}

const canvas = typeof document !== "undefined" ? document.getElementById("network") : null;
const $ = id => document.getElementById(id);
if (canvas) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) {
    $("traceStatus").textContent = "WebGL unavailable";
    $("traceStatus").title = "This browser cannot create a WebGL context. The numerical trace remains available in the page.";
  } else {
    const vertexSource = `
      attribute vec3 aPosition;
      attribute vec3 aColor;
      uniform mat4 uMvp;
      uniform float uPointSize;
      varying vec3 vColor;
      void main() {
        gl_Position = uMvp * vec4(aPosition, 1.0);
        gl_PointSize = uPointSize;
        vColor = aColor;
      }`;
    const fragmentSource = `
      precision mediump float;
      varying vec3 vColor;
      uniform float uRoundPoint;
      void main() {
        if (uRoundPoint > 0.5) {
          vec2 p = gl_PointCoord - vec2(0.5);
          float d = length(p);
          if (d > 0.5) discard;
          float halo = (1.0 - smoothstep(0.18, 0.5, d));
          gl_FragColor = vec4(mix(vColor * 0.42, vColor, halo), 1.0);
        } else {
          gl_FragColor = vec4(vColor, 0.88);
        }
      }`;
    function shader(type, text) {
      const item = gl.createShader(type);
      gl.shaderSource(item, text);
      gl.compileShader(item);
      if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(item) || "Shader compilation failed.");
      return item;
    }
    function program() {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vertexSource));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fragmentSource));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "WebGL program link failed.");
      return p;
    }
    try {
      const p = program();
      gl.useProgram(p);
      const positionLocation = gl.getAttribLocation(p, "aPosition");
      const colorLocation = gl.getAttribLocation(p, "aColor");
      const mvpLocation = gl.getUniformLocation(p, "uMvp");
      const pointSizeLocation = gl.getUniformLocation(p, "uPointSize");
      const roundPointLocation = gl.getUniformLocation(p, "uRoundPoint");
      const buffer = gl.createBuffer();
      const state = {
        yaw: -0.48, pitch: 0.16, zoom: 1, progress: 0, playing: !matchMedia("(prefers-reduced-motion: reduce)").matches,
        speed: 0.45, dragging: false, lastX: 0, lastY: 0, lastTime: 0
      };
      let fixture = FIXTURE;
      const nodes = [
        { layer: 0, y: -0.7, z: -0.38, color: [0.28, 0.78, 1] },
        { layer: 0, y: 0.7, z: 0.38, color: [0.28, 0.78, 1] },
        { layer: 1, y: -0.7, z: 0.38, color: [0.72, 0.61, 1] },
        { layer: 1, y: 0.7, z: -0.38, color: [0.72, 0.61, 1] },
        { layer: 2, y: -0.7, z: -0.38, color: [0.48, 0.94, 0.72] },
        { layer: 2, y: 0.7, z: 0.38, color: [0.48, 0.94, 0.72] }
      ];
      const edges = [[0,2],[0,3],[1,2],[1,3],[2,4],[3,5]];
      fetch("./assets/neural-execution-trace.json")
        .then(response => { if (!response.ok) throw new Error("Trace artifact unavailable."); return response.json(); })
        .then(document => {
          fixture = fixtureFromTraceDocument(document);
          $("inputValue").textContent = JSON.stringify(fixture.input);
          $("modelVersion").textContent = fixture.modelVersion;
          $("traceStatus").textContent = "CPU reference · complete";
          $("traceStatus").title = "Captured by the .NET CpuReferenceEvaluator during the Pages build; rendered here without recomputation.";
        })
        .catch(() => {
          $("inputValue").textContent = JSON.stringify(FIXTURE.input);
          $("modelVersion").textContent = "Teaching fixture";
          $("traceStatus").textContent = "Teaching fixture fallback";
          $("traceStatus").title = "The .NET trace could not be loaded. The displayed values are the independent browser teaching fixture.";
        });

      const identity = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
      function multiply(a,b) {
        const out = new Float32Array(16);
        for (let c=0;c<4;c++) for (let r=0;r<4;r++)
          out[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];
        return out;
      }
      function perspective(fov, aspect, near, far) {
        const f=1/Math.tan(fov/2), nf=1/(near-far), out=new Float32Array(16);
        out[0]=f/aspect; out[5]=f; out[10]=(far+near)*nf; out[11]=-1; out[14]=2*far*near*nf;
        return out;
      }
      function rotationX(a) { const c=Math.cos(a),s=Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); }
      function rotationY(a) { const c=Math.cos(a),s=Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); }
      function translation(z) { const m=identity(); m[14]=z; return m; }
      function transform() {
        const model=multiply(translation(-7.2/state.zoom),multiply(rotationX(state.pitch),rotationY(state.yaw)));
        return multiply(perspective(Math.PI/4,canvas.width/Math.max(1,canvas.height),0.1,80),model);
      }
      function draw(vertices, mode, pointSize, round) {
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation,3,gl.FLOAT,false,24,0);
        gl.enableVertexAttribArray(colorLocation);
        gl.vertexAttribPointer(colorLocation,3,gl.FLOAT,false,24,12);
        gl.uniform1f(pointSizeLocation,pointSize);
        gl.uniform1f(roundPointLocation,round?1:0);
        gl.drawArrays(mode,0,vertices.length/6);
      }
      function vertex(position,color) { return [...position,...color]; }
      function updateReadout() {
        const stage=state.progress<0.34?0:state.progress<0.68?1:2;
        $("stageName").textContent=["Input values","Dense weighted sums","ReLU outputs"][stage];
        $("denseValue").textContent=stage>=1?JSON.stringify(fixture.dense):"[—, —]";
        $("outputValue").textContent=stage>=2?JSON.stringify(fixture.output):"[—, —]";
        [0,1,2].forEach(i=>$("beat"+i).classList.toggle("active",i===stage));
        $("play").textContent=state.playing?"Pause flow":"Play flow";
      }
      function frame(now=0) {
        const rect=canvas.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);
        const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
        if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
        gl.clearColor(0.018,0.045,0.075,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        gl.uniformMatrix4fv(mvpLocation,false,transform());
        const positions=nodes.map(n=>[(n.layer-1)*2.35,n.y,n.z]);
        const lines=[];
        edges.forEach(([a,b],i)=>{
          const color=i<4?[0.57,0.48,0.88]:[0.32,0.78,0.88];
          lines.push(...vertex(positions[a],color),...vertex(positions[b],color));
        });
        draw(lines,gl.LINES,1,false);
        const dots=[];
        nodes.forEach((node,i)=>dots.push(...vertex(positions[i],node.color)));
        draw(dots,gl.POINTS,Math.max(16,Math.min(34,rect.width*0.035*dpr)),true);
        const particles=[];
        edges.forEach(([a,b],i)=>{
          const threshold=i<4?0.34:0.68;
          if(state.progress>=threshold){
            const t=(state.progress-threshold)/Math.max(0.0001,1-threshold);
            const pulse=(t*1.8+(now/1800*state.speed))%1;
            const from=positions[a],to=positions[b];
            const point=from.map((value,j)=>value+(to[j]-value)*pulse);
            particles.push(...vertex(point,[0.65,0.96,1]));
          }
        });
        if(particles.length)draw(particles,gl.POINTS,Math.max(7,12*dpr),true);
        if(state.playing){const dt=state.lastTime?Math.min(50,now-state.lastTime):0;state.progress+=dt/10000*state.speed;if(state.progress>1)state.progress=0;}
        state.lastTime=now;updateReadout();requestAnimationFrame(frame);
      }
      $("play").addEventListener("click",()=>{state.playing=!state.playing;});
      $("step").addEventListener("click",()=>{state.playing=false;state.progress=state.progress<0.34?0.34:state.progress<0.68?0.68:0;});
      $("reset").addEventListener("click",()=>{state.progress=0;state.playing=false;});
      $("home").addEventListener("click",()=>{state.yaw=-0.48;state.pitch=0.16;state.zoom=1;});
      $("speed").addEventListener("input",event=>{state.speed=Number(event.target.value);$("speedValue").textContent=state.speed.toFixed(2)+"×";});
      canvas.addEventListener("keydown",event=>{
        const step=0.08;
        if(event.key==="ArrowLeft")state.yaw-=step;
        else if(event.key==="ArrowRight")state.yaw+=step;
        else if(event.key==="ArrowUp")state.pitch=Math.max(-1.1,state.pitch-step);
        else if(event.key==="ArrowDown")state.pitch=Math.min(1.1,state.pitch+step);
        else if(event.key==="+"||event.key==="=")state.zoom=Math.min(1.65,state.zoom*1.08);
        else if(event.key==="-")state.zoom=Math.max(0.65,state.zoom/1.08);
        else return;
        event.preventDefault();
      });
      canvas.addEventListener("pointerdown",event=>{state.dragging=true;state.lastX=event.clientX;state.lastY=event.clientY;canvas.setPointerCapture(event.pointerId);});
      canvas.addEventListener("pointermove",event=>{if(!state.dragging)return;state.yaw+=(event.clientX-state.lastX)*0.008;state.pitch=Math.max(-1.1,Math.min(1.1,state.pitch+(event.clientY-state.lastY)*0.008));state.lastX=event.clientX;state.lastY=event.clientY;});
      canvas.addEventListener("pointerup",()=>{state.dragging=false;});
      canvas.addEventListener("pointercancel",()=>{state.dragging=false;});
      canvas.addEventListener("wheel",event=>{event.preventDefault();state.zoom=Math.max(0.65,Math.min(1.65,state.zoom*(event.deltaY>0?0.92:1.08)));},{passive:false});
      matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",event=>{if(event.matches)state.playing=false;});
      requestAnimationFrame(frame);
    } catch(error) {
      $("traceStatus").textContent="WebGL scene unavailable";
      $("traceStatus").title=error instanceof Error?error.message:"WebGL initialization failed.";
    }
  }
}
