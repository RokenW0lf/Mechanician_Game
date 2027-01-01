/* Image finale : occlusion ambiante, halos, rayons de soleil, brume, étalonnage. Tout est calculé après le rendu 3D. */
const FX = (() => {
  let R = null,
    q = 3,
    rt = null,
    A1,
    A2,
    B1,
    B2,
    G1,
    W = 0,
    H = 0,
    qq = -1;
  const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new THREE.Mesh(geo),
    sc = new THREE.Scene();
  quad.frustumCulled = false;
  sc.add(quad);
  const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    mk = (f, un, o = {}) =>
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: 'varying vec2 u;\n' + f,
        uniforms: un,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        ...o,
      }),
    U = (v) => ({ value: v });
  const POS = 'uniform sampler2D d;uniform mat4 ip;vec3 P(vec2 c){float z=texture2D(d,c).r;vec4 q=ip*vec4(c*2.-1.,z*2.-1.,1.);return q.xyz/q.w;}\n';
  const ao = mk(
    POS +
      `uniform vec2 px;uniform float pj,rad;uniform int n;uniform vec3 sl;uniform mat4 pm;uniform float cs;float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){float z0=texture2D(d,u).r;if(z0>.99999){gl_FragColor=vec4(1.,1e3,0.,1.);return;}vec3 p=P(u),r=P(u+vec2(px.x,0.)),l=P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y)),b=P(u-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b;vec3 N=normalize(cross(dx,dy));
    float a0=ign(gl_FragCoord.xy)*6.2831,s=0.,far=smoothstep(rad*90.,rad*45.,-p.z),rr=clamp(rad*pj*.5/-p.z,px.y*2.,.22);vec2 as=vec2(px.x/px.y,1.);
    for(int i=0;i<16;i++){if(i>=n)break;float f=(float(i)+.5)/float(n),a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*rr*sqrt(f)*as;vec3 v=P(u+o)-p;float vv=dot(v,v),vn=dot(v,N);float w=max(0.,1.-vv/(rad*rad*2.2));s+=max(0.,vn-.012*rad-.0009*-p.z)/(vv+.006*rad*rad)*w*rad;}
    float k=0.;if(cs>.01&&dot(N,sl)>.02){float L=rad*.62,j=ign(gl_FragCoord.xy+7.);vec3 o=p+N*(.012+.0012*-p.z);for(int i=0;i<8;i++){vec3 q=o+sl*L*(float(i)+j)/8.;vec4 c=pm*vec4(q,1.);vec2 w=c.xy/c.w*.5+.5;float z=P(w).z-q.z;if(z>.008*rad&&z<L*.55){k=1.-float(i)/9.;break;}}}gl_FragColor=vec4(1.-min(.92,s*1.15/float(n))*far,-p.z,1.-k*cs*far,1.);}`,
    {
      d: U(null),
      ip: U(new THREE.Matrix4()),
      px: U(new THREE.Vector2()),
      pj: U(1),
      rad: U(0.6),
      n: U(12),
      sl: U(new THREE.Vector3()),
      pm: U(new THREE.Matrix4()),
      cs: U(0),
    },
  );
  const blur = mk(
    `uniform sampler2D t;uniform vec2 px;void main(){vec4 c=texture2D(t,u);vec2 s=c.rb*.28;float w=.28;for(int i=1;i<4;i++){float k=.24/float(i);for(int j=-1;j<2;j+=2){vec4 q=texture2D(t,u+px*float(i*j)*1.35);float g=k*exp(-abs(q.g-c.g)*18./(c.g*.12+.4));s+=q.rb*g;w+=g;}}gl_FragColor=vec4(s.x/w,c.g,s.y/w,1.);}`,
    { t: U(null), px: U(new THREE.Vector2()) },
  );
  const bright = mk(
    `uniform sampler2D t,d;uniform vec2 px;uniform float th,ray;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.)*px;c+=min(texture2D(t,u+o).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));float sky=step(.99999,texture2D(d,u).r);gl_FragColor=vec4(c*smoothstep(th,th+.8,l),sky*ray*min(l,1.6));}`,
    { t: U(null), d: U(null), px: U(new THREE.Vector2()), th: U(1), ray: U(0) },
  );
  const gb = mk(
    `uniform sampler2D t;uniform vec2 px;void main(){vec4 s=texture2D(t,u)*.2;for(int i=1;i<5;i++){float k=i==1?.16:i==2?.12:i==3?.08:.04;s+=(texture2D(t,u+px*float(i)*1.7)+texture2D(t,u-px*float(i)*1.7))*k;}gl_FragColor=s;}`,
    { t: U(null), px: U(new THREE.Vector2()) },
  );
  const rays = mk(
    `uniform sampler2D t;uniform vec2 s;void main(){vec2 g=(s-u)*.055;vec2 c=u;float a=0.,w=1.;for(int i=0;i<15;i++){a+=texture2D(t,c).a*w;w*=.93;c+=g;}gl_FragColor=vec4(a/11.);}`,
    { t: U(null), s: U(new THREE.Vector2()) },
  );
  const fin = mk(
    POS +
      `uniform sampler2D c,a,b,g,nt;uniform mat4 cw;uniform vec3 fc,rc;uniform float ka,kb,kr,mi,tm,vg,sat;void main(){vec3 x=texture2D(c,u).rgb;vec2 oc=texture2D(a,u).rb;float o=oc.x;x*=mix(1.,.5+.5*oc.y,min(1.,ka));float l=dot(x,vec3(.3,.6,.1));vec3 ob=mix(vec3(o*o*.55+o*.45),vec3(1.),clamp(l*.22-.1,0.,.5));x*=mix(vec3(1.),mix(ob,ob*vec3(1.04,1.,.96),1.-o),ka);
    if(mi>.01){float z=texture2D(d,u).r;vec3 p=P(u);float L=length(p);vec3 w=(cw*vec4(p,1.)).xyz,e=cw[3].xyz;vec2 q=w.xz*.011+vec2(tm*.012,tm*.004);float n=texture2D(nt,q).r*.6+texture2D(nt,q*2.9+.4).g*.4;float h=smoothstep(e.y+7.*n+3.,e.y-6.,w.y);float f=1.-exp(-min(L,260.)*.016*mi*(.15+1.5*smoothstep(.32,.72,n)));x=mix(x,fc,f*h*(z>.99999?0.:.86));}
    x+=texture2D(b,u).rgb*kb+rc*texture2D(g,u).r*kr;float m=dot(x,vec3(.3,.59,.11));x=mix(vec3(m),x,sat);x=mix(x,x*vec3(.94,1.,1.07),smoothstep(.35,.0,m)*.5);x=mix(x,x*vec3(1.05,1.01,.95),smoothstep(.3,1.2,m)*.6);vec2 v=u-.5;x*=1.-vg*smoothstep(.12,.62,dot(v,v)*1.35);gl_FragColor=vec4(max(x,0.),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+tm,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;}`,
    {
      c: U(null),
      a: U(null),
      b: U(null),
      g: U(null),
      d: U(null),
      nt: U(null),
      ip: U(new THREE.Matrix4()),
      cw: U(new THREE.Matrix4()),
      fc: U(new THREE.Color()),
      rc: U(new THREE.Color(1, 0.86, 0.62)),
      ka: U(1),
      kb: U(0.5),
      kr: U(0),
      mi: U(0),
      tm: U(0),
      vg: U(0.42),
      sat: U(1.08),
    },
    { toneMapped: true },
  );
  const one = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1),
    zero = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  one.needsUpdate = zero.needsUpdate = true;
  const T = (w, h, o) =>
    new THREE.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), {
      type: THREE.HalfFloatType,
      depthBuffer: false,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      ...o,
    });
  const sz = new THREE.Vector2(),
    v3 = new THREE.Vector3();
  let mm = 0;
  function alloc() {
    R.getDrawingBufferSize(sz);
    if (rt && sz.x == W && sz.y == H && qq == q && mm == FX.ms) return;
    for (const t of [rt, A1, A2, B1, B2, G1]) {
      t?.depthTexture?.dispose();
      t?.dispose();
    }
    W = sz.x;
    H = sz.y;
    qq = q;
    mm = FX.ms;
    rt = T(W, H, { samples: FX.ms || 4, depthBuffer: true });
    rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    rt.depthTexture.format = THREE.DepthFormat;
    const h = [W >> 1, H >> 1],
      k = [W >> 2, H >> 2];
    A1 = T(...h);
    A2 = T(...h);
    B1 = T(...k);
    B2 = T(...k);
    G1 = T(...k);
  }
  const pass = (m, t) => {
    quad.material = m;
    R.setRenderTarget(t);
    R.render(sc, ortho);
  };
  /* o : sun (direction), n (nuit), mist, fog, rad (rayon d'occlusion en unités de la scène) */
  function render(scene, cam, o = {}) {
    if (!q) {
      R.setRenderTarget(null);
      return R.render(scene, cam);
    }
    alloc();
    const au = R.info.autoReset;
    R.setRenderTarget(rt);
    R.render(scene, cam);
    const calls = R.info.render.calls,
      tris = R.info.render.triangles;
    const D = rt.depthTexture;
    fin.uniforms.a.value = one;
    fin.uniforms.g.value = zero;
    fin.uniforms.kr.value = 0;
    if (q > 1) {
      const a = ao.uniforms;
      a.d.value = D;
      a.ip.value.copy(cam.projectionMatrixInverse);
      a.px.value.set(2 / W, 2 / H);
      a.pj.value = cam.projectionMatrix.elements[5];
      a.rad.value = o.rad || 0.6;
      a.n.value = q > 2 ? 14 : 8;
      a.pm.value.copy(cam.projectionMatrix);
      let sun = scene.userData.sunL;
      if (sun === undefined) {
        sun = null;
        scene.traverse((m) => {
          if (!sun && m.isDirectionalLight && m.castShadow) sun = m;
        });
        scene.userData.sunL = sun;
      }
      if (sun && q > 2) {
        a.sl.value.copy(sun.position).sub(sun.target.position).normalize().transformDirection(cam.matrixWorldInverse);
        a.cs.value = Math.max(0, 1 - (o.n || 0) * 1.6) * (1 - (o.r || 0) * 0.8);
      } else a.cs.value = 0;
      pass(ao, A1);
      blur.uniforms.t.value = A1.texture;
      blur.uniforms.px.value.set(2 / W, 0);
      pass(blur, A2);
      blur.uniforms.t.value = A2.texture;
      blur.uniforms.px.value.set(0, 2 / H);
      pass(blur, A1);
      fin.uniforms.a.value = A1.texture;
    }
    let kr = 0;
    if (o.sun && q > 2) {
      v3.copy(o.sun).multiplyScalar(500).add(cam.position).project(cam);
      const f = v3.z < 1 ? 1 - Math.min(1, Math.max(0, Math.hypot(v3.x, v3.y) - 0.8) / 1.1) : 0;
      kr = f * (1 - (o.n || 0)) * (1 - (o.r || 0));
    }
    const b = bright.uniforms;
    b.t.value = rt.texture;
    b.d.value = D;
    b.px.value.set(1.2 / W, 1.2 / H);
    b.th.value = o.th || 1.25;
    b.ray.value = kr > 0.02 ? 1 : 0;
    pass(bright, B1);
    if (kr > 0.02) {
      rays.uniforms.t.value = B1.texture;
      rays.uniforms.s.value.set(v3.x * 0.5 + 0.5, v3.y * 0.5 + 0.5);
      pass(rays, G1);
      fin.uniforms.g.value = G1.texture;
    }
    for (const [x, y] of [
      [4, 0],
      [0, 4],
    ]) {
      gb.uniforms.t.value = x ? B1.texture : B2.texture;
      gb.uniforms.px.value.set(x / W, y / H);
      pass(gb, x ? B2 : B1);
    }
    const f = fin.uniforms;
    f.c.value = rt.texture;
    f.b.value = B1.texture;
    f.d.value = D;
    f.nt.value = World.NT;
    f.ip.value.copy(cam.projectionMatrixInverse);
    f.cw.value.copy(cam.matrixWorld);
    f.kb.value = o.kb ?? 0.55;
    f.kr.value = kr * 0.42;
    f.mi.value = q > 1 ? o.mist || 0 : 0;
    if (o.fog) f.fc.value.copy(o.fog);
    f.tm.value = (o.t || 0) % 600;
    f.ka.value = o.ka ?? 1;
    f.vg.value = o.vg ?? 0.42;
    pass(fin, null);
    FX.calls = calls;
    FX.tris = tris;
  }
  let ok = true;
  return {
    init(r) {
      R = r;
      ok = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float');
    },
    render,
    cible() {
      if (!q) return null;
      alloc();
      return rt;
    },
    get q() {
      return q;
    },
    set q(v) {
      q = ok ? Math.max(0, Math.min(3, v)) : 0;
    },
    calls: 0,
    tris: 0,
  };
})();
