const canvas = document.querySelector('canvas');
if (canvas) initGlobe(canvas);

async function initGlobe(canvas) {
  const ctx = canvas.getContext('2d');
  const button = canvas.nextElementSibling.querySelector('button');
  const reduced = () => motionMedia.matches || root.hasAttribute('data-motion');
  const {sin,cos,PI} = Math;
  const rad = PI/180;
  const point = (lat,lon) => [cos(lat*rad)*sin(lon*rad),sin(lat*rad),cos(lat*rad)*cos(lon*rad)];
  // Natural Earth 1:110m public domain land polygons sampled along parallels.
  let dots = [];
  const sample = fn => Array.from({length:181},(_,i)=>fn(i/180));
  const grid = [];
  for(let i=-75;i<=75;i+=15) grid.push(sample(t=>point(i,t*360)));
  for(let i=0;i<360;i+=15) grid.push(sample(t=>point(t*180-90,i)));

  const origin = point(19,73);
  const routes = [[51,0],[-34,151],[36,140],[-26,28],[1,104],[40,116],[30,31],[56,38]].map(([lat,lon])=>{
    const end = point(lat,lon);
    return sample(t=>{
      const v = origin.map((x,i)=>x*(1-t)+end[i]*t);
      const scale = (1+.28*sin(PI*t))/Math.hypot(...v);
      return v.map(x=>x*scale);
    });
  });
  const accent = getComputedStyle(document.body).getPropertyValue('--accent');
  const originColor = getComputedStyle(document.body).getPropertyValue('--yellow');
  let elapsed=0, last=0, frame, visible=false, playing=!reduced();
  let pointer=0, tilt=0;

  function draw(){
    const angle = 1.08+.18*sin(elapsed/4100)+pointer*.28;
    const pitch = .36+tilt*.2;
    const a=cos(angle), b=sin(angle), c=cos(pitch), d=sin(pitch);
    function rotate([x,y,z]){
      const depth=x*b+z*a;
      return [x*a-z*b,depth*d-y*c,depth*c+y*d];
    }
    ctx.clearRect(-300,-300,600,600);
    ctx.beginPath();
    ctx.arc(0,0,230,0,2*PI);
    ctx.strokeStyle=accent;
    ctx.lineWidth=.85;
    ctx.stroke();
    function trace(path){
      let pen=false;
      for(const p of path){
        const [x,y,z]=rotate(p);
        if(z<0 && x*x+y*y<1){pen=false;continue}
        if(pen) ctx.lineTo(x*230,y*230);
        else ctx.moveTo(x*230,y*230);
        pen=true;
      }
    }
    ctx.globalAlpha=.27;
    ctx.beginPath();
    grid.forEach(trace);
    ctx.stroke();
    ctx.globalAlpha=1;
    ctx.fillStyle=accent;
    for(const p of dots){
      const [x,y,z]=rotate(p);
      if(z>0) ctx.fillRect(x*230-1.42,y*230-1.42,2.84,2.84);
    }
    ctx.lineWidth=1.45;
    routes.forEach((path,i)=>{
      ctx.beginPath();
      trace(path);
      ctx.stroke();
      for(const j of [0,180,Math.floor((elapsed/35+39*i)%180)]){
        const [x,y,z]=rotate(path[j]);
        if(z<0 && x*x+y*y<1) continue;
        ctx.beginPath();
        ctx.arc(x*230,y*230,j===0?6:4,0,2*PI);
        ctx.fillStyle=j===0||j===180?originColor:accent;
        ctx.fill();
      }
    });
  }
  function tick(now){
    if(now-last>=32){
      elapsed+=Math.min(now-last,64);
      last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.textContent=playing?'Pause':'Play';
    button.setAttribute("aria-label", button.textContent + " globe animation");
    if(visible && playing) frame=requestAnimationFrame(tick);
    else draw();
  }
  button.onclick=()=>{playing=!playing;sync()};
  function updateMotion(){playing=!reduced();sync()}
  motionMedia.addEventListener('change',updateMotion);
  new MutationObserver(updateMotion).observe(root,{attributes:true,attributeFilter:['data-motion']});
  canvas.onpointermove=e=>{
    if (!playing) return;
    pointer=e.offsetX/canvas.clientWidth-.5;
    tilt=e.offsetY/canvas.clientHeight-.5;
  };
  new ResizeObserver(()=>{
    const size=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
    canvas.width=canvas.height=size;
    ctx.setTransform(size/600,0,0,size/600,size/2,size/2);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  sync();
  const land = await fetch('/portfolio/persona/static/land.json').then(r=>r.json()).catch(()=>[]);
  dots = land.flatMap(([lat,count,row])=>row.map(i=>point(lat,360*i/count-180)));
  draw();
}
