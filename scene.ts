import { balanced, adaptive } from "./quality";
import { journey } from "./journey";
import { space } from "./space";
import * as T from "three";
import { gsap } from "gsap";
export function start(nodes: HTMLElement[], fail: () => void) {
  const canvas = document.querySelector("canvas")!,
    renderer = new T.WebGLRenderer({ canvas, antialias: !balanced, alpha: true }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.025, 680),
    system = new T.Group(),
    V = T.Vector3,
    loader = new T.TextureLoader();
  scene.add(system);
  const lifecycle=new AbortController();
  const signal=lifecycle.signal;
  let pending=0,disposed=false;
  const profile=new URLSearchParams(location.search).has('profile');
  const budget={gpuMs:0,drawCalls:0,triangles:0,frames:0,pixelRatio:0,textures:0,compileMs:0};
  if(profile)Object.assign(window,{tvtProfile:budget});
  const upgrades:{map:T.Texture,name:string}[]=[];
  const maps=new Set<T.Texture>();
  const tex = (name:string)=>{
    const low=name==="milky8.jpg"?"stars_milky_way.jpg":
      ["stars_milky_way.jpg","halo.webp"].includes(name)?name:"light/"+name.replace(/\.jpg$/, ".webp");
    pending++;
    const map=loader.load("/"+low,()=>{pending--;dirty=true},undefined,()=>{if(!disposed){dispose();fail()}});
    maps.add(map);
    map.colorSpace=T.SRGBColorSpace;
    if(low!==name && (!balanced || ["earth_daymap.jpg","jupiter.jpg","sun.jpg"].includes(name)))
      upgrades.push({map,name});
    return map;
  };
  let loading=false;
  function upgrade(){
    if(loading || disposed || !upgrades.length || document.hidden || document.querySelector("#cinema,dialog[open]"))return;
    const {map,name}=upgrades.shift()!;
    loading=true;
    const next=new Image();
    next.decoding="async";
    next.fetchPriority="low";
    next.src="/"+name;
    next.decode().then(()=>{
      if(disposed || next.width>renderer.capabilities.maxTextureSize)return;
      map.dispose();
      map.image=next;
      map.needsUpdate=true;
      dirty=true;
    }).catch(()=>{}).finally(()=>{loading=false;});
  }
  let flight: gsap.core.Timeline | undefined,
    deadline = 0;
  let dirty = true,
    portrait = false,
    span = 100,
    angle = 0,
    clock = 0,
    last = 0,
    selected = -1,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { mix: 0, intro: paused ? 0 : 1 },
    sun = new T.PointLight(0xffe3bb, 5, 0, 0);
  system.add(sun, new T.AmbientLight(0xadcfff, 0.63));
  scene.background = new T.Color(0x071227);
  const radii = [11, 1.05, 1.94, 2.22, 1.52, 5.3, 3.88, 2.26, 2, 0.83],
    dist = [0, 16, 23, 31, 38, 54, 70, 82, 90, 97];
  const sphere = new T.SphereGeometry(1, balanced ? 48 : 80, balanced ? 32 : 56);
  const planets = [
    "sun",
    "mercury",
    "venus_atmosphere",
    "earth_daymap",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto",
  ].map((name, i) => {
    const map = tex(name + (i === 9 ? ".webp" : ".jpg"));
    const mesh = new T.Mesh(
      sphere,
      i
        ? new T.MeshStandardMaterial({
            map,
            bumpMap: map,
            bumpScale: i === 3 ? 0.025 : 0.07,
            roughness: 0.87,
          })
        : new T.MeshBasicMaterial({ map, color: new T.Color(3, 1.8, 0.85) }),
    );
    const group = new T.Group();
    group.scale.setScalar(radii[i]);
    group.add(mesh);
    system.add(group);
    if (!i) {
      const flare = new T.Sprite(
        new T.SpriteMaterial({
          map: tex("halo.webp"),
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
      flare.scale.set(6, 6, 1);
      group.add(flare);
    } else {
      const rim = new T.Mesh(
        sphere,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader:
            "varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}",
          fragmentShader:
            "varying float edge;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,pow(max(edge,0.),3.)*.68);}",
          uniforms: {
            tint: {
              value: new T.Color([3, 7, 8].includes(i) ? 0x88cbff : 0xffbb77),
            },
          },
        }),
      );
      rim.scale.setScalar(1.008);
      group.add(rim);
      const pts = Array.from({ length: 401 }, (_, k) =>
        orbit(dist[i], (k * Math.PI) / 200),
      );
      system.add(
        new T.Line(
          new T.BufferGeometry().setFromPoints(pts),
          new T.LineBasicMaterial({
            color: 0xffc586,
            transparent: true,
            opacity: 0.22,
          }),
        ),
      );
    }
    if (i === 6) {
      const ring = new T.Group();
      ring.rotation.set(1.26, 0.12, -0.48, "ZXY");
      group.add(ring);
      // Share one indexed surface and retain the Cassini gap and band opacity.
      const xyz:number[]=[],rgba:number[]=[],indices:number[]=[];
      const tint=new T.Color(0xedd1a3), segments=128;
      for(let k=0;k<75;k++){
        if(k>49&&k<54)continue;
        const alpha=(k<10?.24:.5)+Math.random()*.45;
        for(let j=0;j<=segments;j++){
          const a=j*Math.PI*2/segments, n=xyz.length/3;
          for(const r of [1.2+k*.013,1.2+(k+1)*.013]){
            xyz.push(r*Math.cos(a),r*Math.sin(a),0);
            rgba.push(tint.r,tint.g,tint.b,alpha);
          }
          if(j)indices.push(n-2,n-1,n,n,n-1,n+1);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setIndex(indices);
      geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
      geo.setAttribute("color",new T.Float32BufferAttribute(rgba,4));
      const bands=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide});
      bands.forceSinglePass=true;
      ring.add(new T.Mesh(geo,bands));
    }
    return { mesh, group };
  });
  function orbit(d: number, a: number) {
    return new V(
      d * Math.cos(a),
      d * 0.29 * Math.sin(a),
      d * 0.957 * Math.sin(a),
    );
  }
  nodes.forEach((el, i) => {
    el.onpointerenter = el.onfocus = () => {
      if (!paused)
        gsap.to(planets[i].group.scale, {
          x: radii[i] * 1.07,
          y: radii[i] * 1.07,
          z: radii[i] * 1.07,
          duration: 0.3,
        });
    };
    el.onpointerleave = el.onblur = () =>
      gsap.to(planets[i].group.scale, {
        x: radii[i],
        y: radii[i],
        z: radii[i],
        duration: 0.3,
      });
  });
  const density={value:1};
  const updateSpace = space(
    scene,
    planets[3].group,
    renderer.capabilities.maxTextureSize,
    tex,density,
  );
  const priority=["earth_daymap.jpg","sun.jpg","jupiter.jpg","saturn.jpg","milky8.jpg"];
  const rank=(name:string)=>priority.includes(name)?priority.indexOf(name):priority.length;
  upgrades.sort((a,b)=>rank(a.name)-rank(b.name));
  const tour = { value: 0 };
  let destination = 0,
    dragY = 0;
  function move(delta: number) {
    if(disposed)return;
    if (document.body.matches(".open,.single,.grid") || document.querySelector("dialog[open]")) return;
    destination = T.MathUtils.clamp(destination + delta, -0.55, 1);
    gsap.to(tour, {
      value: destination,
      duration: paused ? 0 : 0.72,
      ease: "power3.out",
      overwrite: true,
      onUpdate: () => {
        dirty = true;
      },
    });
  }
  addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) move(e.deltaY * (e.deltaMode ? 0.025 : 0.0012));
    },
    { passive: true,signal },
  );
  addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "Home"].includes(e.key))
      move(
        e.key === "Home" ? -destination : e.key === "ArrowDown" ? 0.15 : -0.15,
      );
  },{signal});
  const stars = new T.Group();
  scene.add(stars);
  function points(
    parent: T.Group,
    count: number,
    size: number,
    color: number,
    fn: () => T.Vector3,
  ) {
    const geo = new T.BufferGeometry().setFromPoints(
      Array.from({ length: count }, fn),
    );
    parent.add(
      new T.Points(
        geo,
        new T.PointsMaterial({
          size,
          color,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      ),
    );
  }
  const belt = new T.Group();
  system.add(belt);
  belt.rotation.x = -1.277;
  for (let j = 1; j <= 3; j++) {
    points(stars, (balanced ? 2600 : 28000) / j ** 2, 0.16 * j, 0xe0eaff, () =>
      new V().randomDirection().multiplyScalar(270),
    );
    points(
      belt,
      (balanced ? 1600 : innerWidth < 700 ? 7000 : 20000) / j ** 2,
      0.066 * j,
      0xffbc76,
      () => {
        let d = 44 + (Math.random() - 0.5) * 7,
          a = Math.random() * 6.28;
        return new V(
          d * Math.cos(a),
          d * Math.sin(a),
          (Math.random() - 0.5) * 1.6,
        );
      },
    );
  }
  const rocks = new T.InstancedMesh(
    new T.DodecahedronGeometry(1),
    new T.MeshStandardMaterial({ color: 0xb59577 }),
    balanced ? 150 : 900,
  );
  belt.add(rocks);
  for (let i = 0; i < rocks.count; i++) {
    let a = i * 2.4,
      d = 41 + Math.random() * 6,
      s = 0.08 + Math.random() ** 4 * 0.38;
    rocks.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationX(i)
        .scale(new V(s, s * 0.72, s))
        .setPosition(d * Math.cos(a), d * Math.sin(a), Math.sin(i)),
    );
  }
  let scaleCap=balanced ? 1 : 1.65;
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    portrait = h > w;
    span = portrait ? 144 : 104;
    camera.aspect = w / h;
    camera.fov =
      (360 / Math.PI) * Math.atan(span / 220 / (portrait ? 1 : w / h));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, scaleCap, Math.sqrt((balanced ? 680000 : 3200000)/(w*h))));
    renderer.setSize(w,h,false);
    density.value=Math.min(1,renderer.getPixelRatio());
    // Subpixel points rasterize at one pixel. Compensate as the buffer shrinks.
    for(const set of [stars,belt])for(const part of set.children)
      if(part instanceof T.Points)part.material.opacity=.72*density.value**1.6;
    system.rotation.z = portrait ? 1.27 : 0.135;
    system.position.set(portrait ? -12 : -50, portrait ? -44 : -6, 0);
    dirty = true;
  }
  resize();
  addEventListener("resize", resize);
  let drag: number | undefined;
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag !== undefined) {
      move((dragY - e.clientY) * 0.002);
      dragY = e.clientY;
      angle += (e.clientX - drag) * 0.004;
      angle = Math.max(-0.45, Math.min(0.45, angle));
      drag = e.clientX;
      dirty = true;
    }
  };
  canvas.onlostpointercapture = () => (drag = undefined);
  let stopped = false;
  canvas.addEventListener("webglcontextlost", () => { stopped = true; dispose(); fail(); },{signal});
  const gl=renderer.getContext() as WebGL2RenderingContext;
  const ext=gl.getExtension("EXT_disjoint_timer_query_webgl2");
  let query:WebGLQuery|null=null;
  let id=0, rendered=0, samples=0,avg=0,slow=0,frames=0;
  const maxScale=scaleCap;
  function adapt(ms:number){
    if(ms<=0 || paused || document.body.matches(".open,.returning") || document.querySelector("#cinema,dialog[open]"))return;
    avg=avg?avg*.8+ms*.2:ms;
    if(++samples<10)return;
    samples=0;
    const floor=.55;
    if(avg>35){
      slow++;
      if(scaleCap>floor){
        scaleCap=Math.max(floor,renderer.getPixelRatio()*.85);
        resize();
      }
      if(adaptive && avg>68 && slow>=3){
        stopped=true;
        dispose();
        fail();
      }
    }else{
      slow=0;
      if(avg<14 && scaleCap<maxScale){scaleCap=Math.min(maxScale,scaleCap+.08);resize()}
    }
  }
  function draw(now: number) {
    if (disposed || stopped || document.body.matches(".fallback:not(.warming)")) return;
    id = requestAnimationFrame(draw);
    if(!pending && !frames)clearTimeout(limit);
    if (pending || document.hidden || document.body.matches(".grid:not(.open)"))return;
    if(frames && !dirty && document.querySelector("#cinema:not(.exit),dialog[open]"))return;
    if(frames && upgrades.length && !document.body.matches(".open,.returning"))upgrade();
    if (paused && !dirty) return;
    const elapsed=now-rendered;
    const interval=document.body.matches(".open:not(.returning)") ? 83 : balanced ? 30 : 0;
    if(elapsed<interval&&!dirty)return;
    if(query && gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
      const valid=!gl.getParameter(ext.GPU_DISJOINT_EXT);
      const ms=valid?gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6:0;
      gl.deleteQuery(query);query=null;
      if(valid){budget.gpuMs=ms;adapt(ms)}
    }else if(!ext && frames>2 && !dirty)adapt(elapsed);
    if(stopped)return;
    rendered = now;
    dirty = false;
    if (!paused) clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    belt.rotation.z = clock * 0.012 + angle;
    planets.forEach(({ mesh, group }, i) => {
      mesh.rotation.y = clock * 0.072 + (i===3 ? -1.9 : i * 0.7);
      group.position.copy(
        orbit(
          dist[i],
          angle + (clock * 0.0004 * (11 - i)) / 4 + Math.sin(i * 3.8) * 0.039,
        ),
      );
    });
    system.updateMatrixWorld();
    const feature = document.body.matches(".single:not(.open)") && !location.hash;
    const m = feature ? 1 : state.mix,
      idx = feature ? journey.index : selected === 10 ? 0 : Math.max(selected, 0),
      target = planets[idx].group.getWorldPosition(new V()),
      r = radii[idx];
    const travel = tour.value;
    const wide = new V(
        (portrait ? -6 : -15) * travel,
        (portrait ? -13 : 9) * travel,
        110 + state.intro * 14 - 35 * travel,
      ),
      dir = new V(-0.48 + 0.16 * Math.sin(clock * 0.24), 0.16, 1).normalize();
    const aspect = camera.aspect;
    const sat = idx===6;
    const short = innerHeight <= 540 && !portrait;
    const tablet = innerWidth>=700 && innerHeight>=600 && innerWidth<=1366;
    const size = feature && tablet ? (portrait?1.28:1.56) : feature ? (short ? 1.55 : Math.max(.96,Math.min(1.72,aspect*1.93)))
      : portrait ? Math.min(.62,1.44*aspect) : Math.min(.84*aspect,1.48);
    const diameter = size * (sat ? (feature ? .77 : .72) : 1);
    const depth = r * Math.hypot(1,1/(diameter*Math.tan(camera.fov*Math.PI/360)));
    if(feature) dir.set(-.58,-.35,1).normalize();
    const close = target.clone().addScaledVector(dir,depth);
    const aim = target.clone();
    const panel = !feature && selected >= 0 && selected < 10;
    const x = feature ? .5 : panel ? 0 : .5;
    const y = feature ? (short ? .75 : tablet ? .59 : .612) + diameter/2 : panel ? 1 : .5;
    camera.setViewOffset(innerWidth,innerHeight,innerWidth*(.5-x)*m,innerHeight*(.5-y)*m,innerWidth,innerHeight);
    if (selected === 10 && !feature) {
      const path = (a: number) =>
        belt.localToWorld(new V(44 * Math.cos(a), 44 * Math.sin(a), 0.3));
      const phase = clock * 0.033;
      close.copy(path(phase));
      aim.copy(path(phase + 0.32));
    }
    camera.position.copy(wide).lerp(close, m);
    camera.lookAt(
      new V(
        (portrait ? -3 : -12) * travel,
        (portrait ? -11 : 0) * travel,
        0,
      ).lerp(aim, m),
    );
    for (const obj of system.children)
      if (obj instanceof T.Line) obj.material.opacity = 0.22 * (1 - m);
    const isolated = panel && m > .55;
    updateSpace(clock, travel, camera, portrait, isolated || feature);
    camera.updateMatrixWorld();
    belt.visible = !feature && !isolated;
    planets.forEach(({group},i)=>{
      group.visible = i === idx || (!feature && !isolated);
    });
    stars.position.copy(camera.position);
    if (m === 0)
      planets.forEach(({ group }, i) => {
        let p = group.getWorldPosition(new V()).project(camera),
          el = nodes[i],
          scale =
            innerHeight /
            2 /
            Math.tan((camera.fov * Math.PI) / 360) /
            -group
              .getWorldPosition(new V())
              .applyMatrix4(camera.matrixWorldInverse).z;
        el.style.left = (p.x + 1) * 50 + "%";
        el.style.top = (1 - p.y) * 50 + "%";
        el.style.setProperty("--r", radii[i] * scale + "px");
      });
    const sample=ext&&!query&&!paused&&!document.body.matches(".open");
    if(sample){query=gl.createQuery();if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query)}
    renderer.render(scene, camera);
    if(sample&&query)gl.endQuery(ext.TIME_ELAPSED_EXT);
    frames++;
    if(profile)Object.assign(budget,{frames,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,pixelRatio:renderer.getPixelRatio(),textures:renderer.info.memory.textures});
    if(frames===1)performance.mark("tvt-first-render");
    if(document.body.matches(".warming"))document.body.classList.remove("warming","fallback","lite");
    if(!location.hash && selected===-1 && (feature || m===0))document.body.classList.remove("returning");
  }
  // Compile while the motion layers remain interactive.
  scene.updateMatrixWorld();
  const begin=performance.now();
  const limit=window.setTimeout(()=>{if(!disposed&&!frames){dispose();fail()}},15000);
  signal.addEventListener("abort",()=>clearTimeout(limit));
  renderer.compileAsync(scene,camera).catch(()=>{}).finally(()=>{
    budget.compileMs=performance.now()-begin;
    if(!disposed)draw(performance.now())
  });
  gsap.to(state, { intro: 0, duration: 1.7, ease: "power3.out" });
  function dispose(){
    if(disposed)return;
    disposed=true;
    lifecycle.abort();
    canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;
    nodes.forEach(el=>{el.onpointerenter=el.onpointerleave=el.onfocus=el.onblur=null});
    planets.forEach(p=>gsap.killTweensOf(p.group.scale));
    cancelAnimationFrame(id);
    removeEventListener("resize",resize);
    if(query){gl.deleteQuery(query);query=null}
    flight?.kill();clearTimeout(deadline);
    gsap.killTweensOf([state,tour]);
    maps.forEach(map=>map.dispose());
    scene.traverse((o:any)=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});
    renderer.dispose();
    if(!gl.isContextLost())renderer.forceContextLoss();
  }
  addEventListener("pagehide",e=>{if(!e.persisted)dispose()},{signal});
  return {
    refresh(){dirty=true;},
    pause(v: boolean) {
      paused = v;
      dirty = true;
      if (v) gsap.getTweensOf(state).forEach((t) => t.progress(1));
    },
    go(i: number, done: () => void) {
      flight?.kill();
      clearTimeout(deadline);
      gsap.killTweensOf(state);
      state.intro = 0;
      const t = gsap.timeline({
          onUpdate: () => {
            dirty = true;
          },
          onComplete: done,
        }),
        duration = paused
          ? 0
          : balanced ? 0.36
          : innerWidth < 650
            ? 0.52
            : innerWidth < 1100
              ? 0.82
              : 1.35;
      if (selected !== i && state.mix)
        t.to(state, {
          mix: 0,
          duration: i < 0 ? Math.min(.32,duration*.72) : duration*.72,
          ease: "power2.inOut",
        });
      t.call(() => {
        selected = i;
        dirty = true;
      });
      if (i >= 0) t.to(state, { mix: 1, duration, ease: "power2.inOut" });
      flight = t;
      if (duration)
        deadline = window.setTimeout(
          () => {
            if (t.progress() < 1) t.progress(1);
          },
          t.duration() * 1000 + 180,
        );
    },
  };
}
