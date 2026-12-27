// Shared orthographic 3D renderer. Coordinates are in metres, with Y pointing up.
// The height distribution is illustrative and does not enter the PCM equations.
function makeModuleMesh(dimensions, thickness, mode, internal) {
  const [l, b, h] = dimensions;
  const x = l/2, z = b/2, s = Math.min(l,b);
  const exploded = mode === 'exploded', finsOnly = mode === 'fins';
  const expose = mode === 'assembled' && internal;
  const tim = s*.012, base = s*.022, wall = s*.027;
  const pcm = thickness, gap = exploded ? Math.max(l,b)*.125 : 0;
  const actualPeak = .78*pcm;
  const peak = exploded || finsOnly ? Math.max(actualPeak, s*.17) : actualPeak;
  const vertices = [], faces = [];
  const battery = [77,94,116], seam = [42,58,78], blue = [45,108,255];
  const silver = [174,193,209], teal = [32,196,185], shell = [201,211,222];
  function point(x,y,z) {
    vertices.push([x,y,z]);
    return vertices.length-1;
  }
  function face(a,b,c,normal,color,metal=0) {
    faces.push([a,b,c,normal,color,metal]);
  }
  function quad(a,b,c,d,normal,color,metal=0) {
    face(a,b,c,normal,color,metal);
    face(c,d,a,normal,color,metal);
  }
  // Rounded vertical edges and a narrow top bevel catch the light on thin layers.
  function block(x0,x1,y0,y1,z0,z1,color,radius=0,metal=0) {
    if (y1<=y0 || x1<=x0 || z1<=z0) return;
    const r = Math.min(radius, (x1-x0)*.4, (z1-z0)*.4);
    const bevel = Math.min(r*.48,(y1-y0)*.22);
    const ring = [];
    for (let k=0;k<4;k++) {
      const cx = k===0 || k===3 ? x1-r : x0+r;
      const cz = k<2 ? z1-r : z0+r;
      for (let i=0;i<=(r ? 4 : 0);i++) {
        const a = (k+i/4)*Math.PI/2, u = Math.cos(a), v = Math.sin(a);
        const X=cx+r*u, Z=cz+r*v;
        const lo=point(X,y0,Z), mid=point(X,y1-bevel,Z);
        const hi=bevel ? point(X-bevel*u,y1,Z-bevel*v) : mid;
        ring.push({lo,mid,hi,X,Z});
      }
    }
    for (let i=0;i<ring.length;i++) {
      const a=ring[i], c=ring[(i+1)%ring.length];
      const dx=c.X-a.X, dz=c.Z-a.Z, span=Math.hypot(dx,dz);
      if (!span) continue;
      const nx=dz/span, nz=-dx/span;
      quad(a.lo,c.lo,c.mid,a.mid,[nx,0,nz],color,metal);
      if (bevel) quad(a.mid,c.mid,c.hi,a.hi,[nx*.707,.707,nz*.707],color,metal);
      if (i>0 && i<ring.length-1) {
        face(ring[0].hi,a.hi,c.hi,[0,1,0],color,metal);
        face(ring[0].lo,a.lo,c.lo,[0,-1,0],color,metal);
      }
    }
  }
  function pin(cx,y,cz,r,height) {
    const n=20, ring=[], lip=Math.min(height*.14,r*.15);
    for(let k=0;k<n;k++){
      const a=k*2*Math.PI/n, u=Math.cos(a), v=Math.sin(a);
      ring.push([point(cx+r*u,y,cz+r*v),point(cx+r*u,y+height-lip,cz+r*v),
        point(cx+(r-lip)*u,y+height,cz+(r-lip)*v)]);
    }
    for (let k=0;k<n;k++) {
      const a=ring[k], c=ring[(k+1)%n], ang=(k+.5)*2*Math.PI/n;
      const u=Math.cos(ang), v=Math.sin(ang);
      quad(a[0],c[0],c[1],a[1],[u,0,v],[131,152,173],1);
      quad(a[1],c[1],c[2],a[2],[.707*u,.707,.707*v],[205,222,235],1);
      if (k>0 && k<n-1) face(ring[0][2],a[2],c[2],[0,1,0],[218,228,236],1);
    }
  }
  if (!finsOnly) {
    const rim=Math.min(s*.013,h*.06);
    block(-x,x,0,rim,-z,z,seam,s*.025);
    block(-x,x,rim,h-rim,-z,z,battery,s*.025);
    block(-x,x,h-rim,h,-z,z,seam,s*.025);
    block(-x,x,h+gap,h+gap+tim,-z,z,blue,s*.013);
  }
  const floor = finsOnly ? 0 : h+tim+2*gap, deck=floor+base;
  block(-x,x,floor,deck,-z,z,silver,s*.014,.65);
  const nx=10, nz=6, radius=Math.min(l/nx,b/nz)*.158;
  // An even grid has four central pins. Normalise the dome to give them
  // the same peak while every pin on the perimeter has the minimum height.
  const profile=(i,count)=>1-((2*i-count+1)/(count-1))**2;
  const norm=profile(Math.floor(nx/2),nx)*profile(Math.floor(nz/2),nz);
  if (exploded || finsOnly || expose) {
    for (let i=0;i<nx;i++) for(let j=0;j<nz;j++){
      const dome=profile(i,nx)*profile(j,nz)/norm;
      const height=peak*(.30+.70*dome);
      pin(-x+(i+.5)*l/nx,deck,-z+(j+.5)*b/nz,radius,height);
    }
  }
  if (!finsOnly && !expose) {
    const start=deck+(exploded ? peak+gap*1.3 : 0);
    block(-x,x,start,start+pcm,-z,z,teal,s*.014,.12);
    const ceil=start+pcm+gap, X=x+wall, Z=z+wall;
    const bottom=exploded ? ceil : floor;
    const lid=exploded ? bottom+Math.max(base+pcm,s*.105) : start+pcm;
    const rail=bottom+(lid-bottom)*.58;
    block(-X,X,lid,lid+wall,-Z,Z,shell,s*.017,.55);
    for (const sign of [-1,1]) {
      const x0=sign<0?-X:x, x1=sign<0?-x:X;
      const z0=sign<0?-Z:z, z1=sign<0?-z:Z;
      block(-X,X,rail,lid,z0,z1,shell,0,.55);
      block(x0,x1,rail,lid,-z,z,shell,0,.55);
      block(x0,x1,bottom,rail,-Z,-z+wall*2,shell,0,.55);
      block(x0,x1,bottom,rail,z-wall*2,Z,shell,0,.55);
      block(-x,-x+wall*2,bottom,rail,z0,z1,shell,0,.55);
      block(x-wall*2,x,bottom,rail,z0,z1,shell,0,.55);
    }
  }
  return {vertices,faces,exaggerated:peak>actualPeak};
}

// Depth is tested per sample, including the small triangles on each pin.
// This also works in embedded browsers where WebGL is unavailable.
function paintModule(mesh,yaw,pitch,zoom,width,height,pixels,depth) {
  depth.fill(-Infinity);
  pixels.fill(0);
  const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
  function rotate([x,y,z]) {
    const d=-sy*x+cy*z;
    return [cy*x+sy*z,cp*y-sp*d,sp*y+cp*d];
  }
  const points=mesh.vertices.map(rotate);
  let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
  for(const [x,y] of points){
    left=Math.min(left,x); right=Math.max(right,x);
    bottom=Math.min(bottom,y); top=Math.max(top,y);
  }
  const scale=.91*zoom*Math.min(width/(right-left),height/(top-bottom));
  for(const p of points) {
    p[0]=(width-1)/2+(p[0]-(left+right)/2)*scale;
    p[1]=(height-1)/2-(p[1]-(bottom+top)/2)*scale;
    p[2]*=scale;
  }
  for(const [i,j,k,normal,rgb,metal] of mesh.faces) {
    const [nx,ny,nz]=rotate(normal);
    if (nz<=1e-8) continue;
    const [ax,ay,az]=points[i], [bx,by,bz]=points[j], [cx,cy2,cz]=points[k];
    const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)));
    const x1=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)));
    const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy2)));
    const y1=Math.min(height-1,Math.floor(Math.max(ay,by,cy2)));
    if (x1<x0 || y1<y0) continue;
    const ux=bx-ax, uy=by-ay, vx=cx-ax, vy=cy2-ay;
    const det=ux*vy-uy*vx;
    if(Math.abs(det)<1e-9) continue;
    const dudx=vy/det, dudy=-vx/det, dvdx=-uy/det, dvdy=ux/det;
    const diffuse=Math.max(0,-.49*nx+.80*ny+.345*nz);
    const gloss=metal*62*Math.max(0,-.36*nx+.40*ny+.842*nz)**25;
    const light=.53+.53*diffuse+.073*normal[1]+.062*nz;
    const r=Math.min(255,rgb[0]*light+gloss),g=Math.min(255,rgb[1]*light+gloss);
    const b=Math.min(255,rgb[2]*light+gloss);
    const color=(255<<24)|(b<<16)|(g<<8)|Math.round(r);
    for (let y=y0;y<=y1;y++) {
      let u=(x0-ax)*dudx+(y-ay)*dudy;
      let v=(x0-ax)*dvdx+(y-ay)*dvdy;
      let index=y*width+x0;
      for(let x=x0;x<=x1;x++,index++,u+=dudx,v+=dvdx) {
        if (u< -1e-7 || v< -1e-7 || u+v>1.0000001) continue;
        const z=az+u*(bz-az)+v*(cz-az);
        if (z>depth[index]) { depth[index]=z; pixels[index]=color; }
      }
    }
  }
}

function createModuleViewer(canvas,controls) {
  const context=canvas.getContext('2d');
  let dimensions=[.42,.28,.18], thickness=.00694;
  let mode='exploded', yaw=.59, pitch=.22, zoom=1;
  let mesh, image, pixels, depth, frame=0, pointer=null, lastX=0, lastY=0;
  function paint(){
    frame=0;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h || !mesh) return;
    const ratio=Math.min(pointer===null?2.5:1.4,Math.sqrt(2600000/(w*h)));
    const W=Math.max(1,Math.round(w*ratio)), H=Math.max(1,Math.round(h*ratio));
    if (!image || image.width!==W || image.height!==H) {
      canvas.width=W; canvas.height=H;
      image=context.createImageData(W,H);
      pixels=new Uint32Array(image.data.buffer);
      depth=new Float32Array(W*H);
    }
    paintModule(mesh,yaw,pitch,zoom,W,H,pixels,depth);
    context.putImageData(image,0,0);
  }
  function schedule(){ if (!frame) frame=requestAnimationFrame(paint); }
  function rebuild(){
    mesh=makeModuleMesh(dimensions,thickness,mode,controls.cut.checked);
    controls.cutLabel.hidden=mode!=='assembled';
    controls.note.textContent=mode==='assembled'
      ? (controls.cut.checked?'Casing and PCM hidden':'Complete assembly')
      : (mesh.exaggerated?'Pin heights enlarged for clarity':'Illustrative pin heights');
    for (const name of ['assembled','exploded','fins']) {
      controls[name].setAttribute('aria-pressed',String(name===mode));
    }
    canvas.setAttribute('aria-label',mode==='fins'
      ? 'Pin fin matrix with four tallest central pins and a lower perimeter'
      : mode+' battery module with a centre-high pin fin matrix');
    schedule();
  }
  function reset(){
    yaw=mode==='fins' ? .34 : .59;
    pitch=mode==='assembled' ? .42 : mode==='fins' ? .26 : .22;
    zoom=1; schedule();
  }
  for(const name of ['assembled','exploded','fins']) controls[name].onclick=()=>{
    if (name!==mode) { mode=name; reset(); rebuild(); }
  };
  controls.cut.onchange=rebuild;
  controls.reset.onclick=reset;
  const changeZoom=ratio=>{zoom=Math.min(3,Math.max(.55,zoom*ratio));schedule();};
  controls.plus.onclick=()=>changeZoom(1.17);
  controls.minus.onclick=()=>changeZoom(1/1.17);
  function orbit(dx,dy) {
    yaw+=dx;
    pitch=Math.max(-1.54,Math.min(1.54,pitch+dy));
    schedule();
  }
  canvas.addEventListener('pointerdown',event=>{
    if(pointer!==null || event.button!==0) return;
    pointer=event.pointerId; lastX=event.clientX; lastY=event.clientY;
    canvas.setPointerCapture(pointer);
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove',event=>{
    if(event.pointerId!==pointer) return;
    orbit((event.clientX-lastX)*.011,(event.clientY-lastY)*.011);
    lastX=event.clientX; lastY=event.clientY;
  });
  function release(event) {
    if(event.pointerId!==pointer) return;
    pointer=null; canvas.classList.remove('dragging'); schedule();
  }
  for(const type of ['pointercancel','pointerup','lostpointercapture']) canvas.addEventListener(type,release);
  canvas.addEventListener('wheel',event=>{
    if(event.ctrlKey || event.metaKey) return;
    event.preventDefault(); changeZoom(Math.exp(-event.deltaY*.001));
  },{passive:false});
  controls.keyboard.addEventListener('keydown',event=>{
    const actions={ArrowLeft:()=>orbit(-.1,0),ArrowRight:()=>orbit(.1,0),
      ArrowUp:()=>orbit(0,-.1),ArrowDown:()=>orbit(0,.1),
      '+':()=>changeZoom(1.17),'-':()=>changeZoom(1/1.17),'0':reset};
    if(Object.hasOwn(actions,event.key)){ event.preventDefault(); actions[event.key](); }
  });
  new ResizeObserver(schedule).observe(canvas);
  rebuild();
  return (values,t)=>{
    if(!values.every(n=>Number.isFinite(n)&&n>0)) return;
    dimensions=values.slice();
    if (Number.isFinite(t)&&t>0) thickness=t;
    rebuild();
  };
}

const part=id=>document.getElementById(id);
window.updateModuleView=createModuleViewer(part('moduleCanvas'),{
  exploded:part('explodedMode'), assembled:part('assembledMode'), fins:part('finsMode'),
  cut:part('cutawayToggle'),cutLabel:part('cutawayControl'),note:part('geometryNote'),
  reset:part('viewReset'),plus:part('zoomIn'),minus:part('zoomOut'),keyboard:part('viewStage')
});
