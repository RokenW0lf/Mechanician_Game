/* Campagne : deux parcours, ciel, végétation, village. Et la fumée. */
const Roads = (() => {
  const { V, T, grp, box, cyl, bar, ball, bake, mats, std, px, N1, N2, N3, mix, cl } = World,
    H = Math.PI / 2;
  let sd = 41;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const PTS = {
    /* karting, ovale des routiers, carrière en terre et grand anneau : un circuit à la taille de chacun */
    pistek: {
      k: 1,
      w: 4.7,
      P: [
        [0, -46, 2],
        [0, 0, 2],
        [0, 60, 2],
        [0, 118, 2],
        [13, 150, 2],
        [44, 152, 2],
        [58, 122, 2],
        [52, 86, 2],
        [68, 60, 2],
        [98, 66, 2],
        [108, 98, 2],
        [130, 122, 2],
        [160, 108, 2],
        [164, 72, 2],
        [142, 44, 2],
        [112, 26, 2],
        [84, 8, 2],
        [84, -20, 2],
        [112, -34, 2],
        [140, -52, 2],
        [136, -86, 2],
        [102, -98, 2],
        [62, -94, 2],
        [24, -98, 2],
        [4, -82, 2],
      ],
    },
    pisteo: {
      k: 1,
      w: 9.5,
      P: [
        [0, -260, 3],
        [0, -100, 3],
        [0, 50, 3],
        [0, 200, 3],
        [0, 320, 3],
        [38, 425, 3],
        [128, 478, 3],
        [222, 440, 4],
        [268, 345, 5],
        [262, 225, 6],
        [290, 110, 6],
        [332, 0, 6],
        [330, -120, 5],
        [290, -225, 4],
        [284, -330, 3],
        [236, -420, 3],
        [140, -460, 3],
        [46, -412, 3],
        [4, -340, 3],
      ],
    },
    pisteq: {
      k: 1,
      w: 6.4,
      te: 1,
      P: [
        [0, -90, 4],
        [0, 0, 4],
        [0, 100, 4],
        [0, 170, 4],
        [20, 220, 6],
        [70, 236, 10],
        [112, 206, 15],
        [118, 156, 18],
        [150, 118, 19],
        [200, 124, 17],
        [232, 90, 13],
        [226, 40, 9],
        [184, 12, 8],
        [154, -28, 10],
        [176, -72, 14],
        [214, -106, 15],
        [206, -154, 11],
        [156, -176, 8],
        [100, -158, 6],
        [60, -180, 5],
        [16, -158, 4],
      ],
    },
    pistew: {
      k: 1,
      w: 7.8,
      P: [
        [0, -300, 10],
        [0, -100, 10],
        [0, 100, 10],
        [0, 300, 10],
        [0, 520, 11],
        [30, 690, 13],
        [130, 780, 17],
        [270, 770, 22],
        [370, 680, 28],
        [400, 550, 34],
        [490, 450, 40],
        [630, 440, 46],
        [760, 510, 50],
        [900, 540, 50],
        [1020, 460, 46],
        [1060, 320, 40],
        [1000, 190, 34],
        [880, 120, 30],
        [830, 0, 27],
        [890, -120, 25],
        [1020, -190, 22],
        [1080, -320, 18],
        [1020, -450, 15],
        [880, -500, 13],
        [730, -450, 13],
        [610, -360, 15],
        [480, -340, 16],
        [380, -420, 14],
        [330, -550, 11],
        [220, -640, 10],
        [90, -620, 10],
        [16, -510, 10],
      ],
    },
    piste: {
      k: 0.74,
      w: 5,
      P: [
        [0, -300, 2],
        [0, -200, 2],
        [0, -100, 2],
        [0, 0, 2],
        [0, 100, 2],
        [0, 200, 2],
        [8, 262, 2],
        [45, 300, 2],
        [92, 290, 2],
        [118, 245, 2],
        [122, 190, 2],
        [122, 130, 2],
        [122, 70, 2],
        [130, 15, 2],
        [165, -30, 2],
        [215, -60, 2],
        [240, -115, 2],
        [215, -175, 2],
        [160, -195, 2],
        [125, -235, 2],
        [118, -290, 2],
        [95, -345, 2],
        [50, -372, 2],
        [12, -350, 2],
      ],
    },
    pisteg: {
      k: 1.8,
      w: 6.6,
      P: [
        [0, -300, 2],
        [0, -200, 2],
        [0, -100, 2],
        [0, 0, 2],
        [0, 100, 2],
        [0, 200, 2],
        [8, 262, 2],
        [45, 300, 2],
        [92, 290, 2],
        [118, 245, 2],
        [122, 190, 2],
        [122, 130, 2],
        [122, 70, 2],
        [130, 15, 2],
        [165, -30, 2],
        [215, -60, 2],
        [240, -115, 2],
        [215, -175, 2],
        [160, -195, 2],
        [125, -235, 2],
        [118, -290, 2],
        [95, -345, 2],
        [50, -372, 2],
        [12, -350, 2],
      ],
    },
    pistev: {
      k: 1,
      w: 7,
      P: [
        [0, -150, 2],
        [0, 0, 2],
        [0, 150, 2],
        [0, 300, 2],
        [0, 430, 2],
        [22, 535, 2],
        [90, 600, 2],
        [180, 575, 2],
        [215, 480, 2],
        [196, 370, 2],
        [222, 270, 2],
        [300, 215, 2],
        [385, 160, 2],
        [420, 60, 2],
        [396, -50, 2],
        [404, -170, 2],
        [440, -290, 2],
        [420, -415, 2],
        [330, -490, 2],
        [215, -505, 2],
        [110, -560, 2],
        [40, -535, 2],
        [0, -420, 2],
        [0, -300, 2],
      ],
    },
    pistet: {
      k: 1,
      w: 6.2,
      P: [
        [0, -110, 6],
        [0, 0, 6],
        [0, 110, 6],
        [0, 205, 6],
        [16, 268, 7],
        [62, 292, 9],
        [104, 258, 11],
        [108, 196, 13],
        [92, 136, 14],
        [118, 84, 14],
        [176, 82, 13],
        [206, 128, 12],
        [218, 190, 11],
        [262, 216, 10],
        [304, 186, 9],
        [306, 126, 8],
        [276, 66, 7],
        [240, 14, 6],
        [256, -46, 5],
        [300, -92, 4],
        [298, -150, 4],
        [246, -176, 4],
        [190, -146, 4],
        [150, -96, 4],
        [104, -104, 5],
        [92, -160, 5],
        [104, -222, 6],
        [76, -276, 6],
        [24, -272, 6],
        [0, -210, 6],
      ],
    },
    pistel: {
      k: 1,
      w: 7,
      P: [
        [0, -160, 8],
        [0, 0, 8],
        [0, 160, 8],
        [0, 320, 8],
        [6, 470, 9],
        [56, 556, 11],
        [140, 560, 14],
        [190, 490, 18],
        [196, 390, 22],
        [240, 310, 26],
        [330, 290, 30],
        [410, 340, 33],
        [470, 430, 34],
        [570, 470, 34],
        [670, 420, 32],
        [700, 310, 28],
        [650, 215, 24],
        [560, 160, 20],
        [520, 70, 17],
        [560, -25, 15],
        [650, -90, 14],
        [690, -190, 13],
        [650, -290, 12],
        [550, -330, 11],
        [440, -300, 10],
        [340, -250, 9],
        [250, -280, 8],
        [226, -370, 8],
        [250, -470, 8],
        [210, -565, 8],
        [110, -610, 8],
        [28, -575, 8],
        [0, -480, 8],
        [0, -320, 8],
      ],
    },
    village: {
      k: 0.75,
      w: 3,
      P: [
        [0, 0, 2],
        [140, -10, 2],
        [260, 20, 3],
        [330, 110, 5],
        [420, 190, 14],
        [470, 310, 26],
        [400, 420, 31],
        [270, 430, 31],
        [180, 350, 23],
        [90, 380, 14],
        [-30, 420, 8],
        [-150, 380, 5],
        [-200, 260, 4],
        [-150, 150, 3],
        [-210, 50, 2],
        [-130, -20, 2],
      ],
    },
    bois: {
      k: 1,
      w: 3.3,
      P: [
        [0, 0, 3],
        [120, -15, 3],
        [215, 25, 6],
        [250, 115, 12],
        [205, 190, 17],
        [235, 285, 22],
        [330, 330, 27],
        [355, 425, 31],
        [270, 490, 33],
        [165, 455, 30],
        [125, 365, 25],
        [45, 325, 20],
        [-45, 365, 18],
        [-135, 425, 19],
        [-230, 385, 17],
        [-245, 285, 13],
        [-165, 215, 9],
        [-185, 120, 6],
        [-140, 30, 4],
        [-70, 0, 3],
      ],
    },
    plaine: {
      k: 1.25,
      w: 4.6,
      P: [
        [0, 0, 2],
        [220, -10, 2],
        [440, -10, 2],
        [640, 30, 3],
        [740, 170, 4],
        [720, 340, 5],
        [590, 440, 6],
        [420, 450, 5],
        [250, 430, 4],
        [120, 350, 4],
        [-20, 330, 3],
        [-170, 390, 3],
        [-330, 380, 3],
        [-420, 260, 2],
        [-380, 110, 2],
        [-220, 30, 2],
      ],
    },
    corniche: {
      k: 1.05,
      w: 3.6,
      P: [
        [0, 0, 4],
        [180, -15, 6],
        [350, 20, 14],
        [440, 120, 25],
        [395, 225, 36],
        [290, 265, 45],
        [285, 365, 55],
        [390, 440, 64],
        [380, 560, 73],
        [260, 620, 78],
        [130, 585, 76],
        [90, 480, 69],
        [-20, 440, 60],
        [-130, 490, 50],
        [-245, 455, 38],
        [-255, 340, 28],
        [-160, 270, 20],
        [-180, 160, 12],
        [-120, 40, 6],
      ],
    },
    col: {
      k: 1,
      w: 3.8,
      P: [
        [0, 0, 2],
        [220, -20, 2],
        [430, 10, 4],
        [560, 130, 10],
        [545, 300, 25],
        [440, 400, 41],
        [480, 545, 57],
        [380, 660, 68],
        [230, 640, 63],
        [170, 520, 50],
        [50, 490, 39],
        [-70, 565, 30],
        [-210, 515, 20],
        [-240, 360, 11],
        [-140, 240, 7],
        [-200, 100, 4],
        [-130, 10, 2],
      ],
    },
  };
  const nz = (x, z) => N1[(((Math.floor(z) % 256) + 256) % 256) * 256 + (((Math.floor(x) % 256) + 256) % 256)];
  /* sols, feuillages, routes et toits partagent le même bruit de Perlin : teintes, relief, neige, flaques, ombres de nuages, vent */
  const LU = {
    nt: { value: World.NT },
    tm: { value: 0 },
    sn: { value: 0 },
    au: { value: 0 },
    sp: { value: 0 },
    wet: { value: 0 },
    cs: { value: 1 },
    gp: { value: V(0, -99, 0) },
  };
  const LF =
    'uniform sampler2D nt;uniform float tm,sn,au,sp,wet,cs;varying vec3 wP,wN;float fbm(vec2 p){return texture2D(nt,p).r*.55+texture2D(nt,p*3.1+.37).g*.3+texture2D(nt,p*9.7+.71).g*.15;}float SK=0.,PD=0.;\n' +
    World.UT;
  const LC = {
    g: `float a=fbm(wP.xz*.0043),b=fbm(wP.xz*.021+.3),dd=length(wP-cameraPosition),c=mix(ut(wP.xz*.11).g,texture2D(nt,wP.xz*vec2(.62,.23)+a*2.).r*.6+texture2D(nt,wP.xz*1.31).g*.4,smoothstep(70.,14.,dd)*.75);diffuseColor.rgb*=.3+1.42*(a*.25+b*.3+c*.45);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.02,.6),smoothstep(.46,.64,a)*.75);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.68,.92,.66),smoothstep(.54,.4,b)*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.135,.08)*(.6+c),smoothstep(.6,.68,b*.65+c*.35)*.8);float fl=texture2D(nt,wP.xz*1.7).g*texture2D(nt,wP.zx*2.3+.2).r;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.8,.72,.3),vec3(.75,.2,.14),step(.55,a)),smoothstep(.5,.54,fl)*smoothstep(60.,14.,dd)*(1.-au)*.8);
     diffuseColor.rgb*=mix(vec3(1.),vec3(1.2,.86,.52),au*.75)*mix(vec3(1.),vec3(.86,1.12,.7),sp*.7);SK=smoothstep(0.,.22,sn*1.35-(1.-wN.y)*1.5-c*.32);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.565,.66)*(.82+.36*c),SK);diffuseColor.rgb*=1.-.3*wet*(1.-SK);`,
    f: `vec3 vd=normalize(cameraPosition-wP);float rim=abs(dot(normalize(wN),vd)),dc=length(cameraPosition-wP);vec3 aw=abs(normalize(wN));vec2 lu=aw.y>aw.x&&aw.y>aw.z?wP.xz:aw.x>aw.z?wP.zy:wP.xy;float lf=texture2D(nt,lu*.34).g*.55+texture2D(nt,lu*.93+.3).r*.45;if(lf>.40+rim*.62+smoothstep(60.,240.,dc)*.5*(1.-sn)-sn*.17-au*.05)discard;float a=fbm(wP.xz*.012),c=lf;diffuseColor.rgb*=.34+1.25*smoothstep(.3,.72,lf);diffuseColor.rgb+=diffuseColor.rgb*vec3(.5,.55,.1)*pow(1.-rim,2.)*.7;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.42,.13,.03),vec3(.58,.33,.05),smoothstep(.4,.6,a))*(.25+1.4*c)*(.6+.4*wN.y+.3),au*smoothstep(.25,.55,a+au*.25));diffuseColor.rgb*=mix(vec3(1.),vec3(.95,1.14,.72),sp*.7);SK=smoothstep(.05,.4,sn*1.3-(1.-wN.y)*.75-c*.45);diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.75,vec3(.54,.60,.70),SK),sn);`,
    t: `float a=fbm(wP.xz*.012);diffuseColor.rgb*=mix(vec3(1.),vec3(1.3,.86,.45),au*.8)*mix(vec3(1.),vec3(.85,1.15,.7),sp*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.56,.64),sn*.7);`,
    r: `float a=fbm(wP.xz*.016),b=fbm(wP.xz*.09+.2),c=texture2D(nt,wP.xz*.8+a*1.7).g,gr=texture2D(nt,wP.xz*4.7).r;diffuseColor.rgb*=(.8+.42*(a*.5+b*.5))*(.72+.56*gr);vec4 rp=ut(wP.xz*.052+.3);diffuseColor.rgb*=1.-.3*smoothstep(.60,.612,rp.b*.85+gr*.12);{float eb=abs(vMapUv.x-.5)*2.,ew=.985-.13*texture2D(nt,wP.xz*.21+b).r-.05*c;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.18,.075)*(.6+.8*c),smoothstep(ew-.03,ew+.02,eb));}vec2 cw=wP.xz*.047+(vec2(texture2D(nt,wP.xz*.06).r,texture2D(nt,wP.zx*.06+.4).r)-.5)*.11;float ck=smoothstep(.10,.03,texture2D(nt,cw).a)*smoothstep(.47,.6,texture2D(nt,wP.xz*.013+.6).r*.6+c*.4);diffuseColor.rgb*=1.-.62*ck;float ed=abs(vMapUv.x-.5)*2.,tk=smoothstep(.2,.05,abs(ed-.47));PD=wet*smoothstep(.505,.545,b*.7+a*.3+.05*smoothstep(.55,.95,ed)-.03*tk);diffuseColor.rgb*=1.-.38*wet;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.3,PD);SK=smoothstep(.0,.3,sn*1.25-.95*tk*(1.-.3*c)-c*.45-.1);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.39,.44),vec3(.54,.60,.70),c),SK);`,
    p: `float a=fbm(wP.xz*.016),b=fbm(wP.xz*.09+.2),c=texture2D(nt,wP.xz*.8+a*1.7).g,gr=texture2D(nt,wP.xz*4.7).r;diffuseColor.rgb*=(.8+.42*(a*.5+b*.5))*(.86+.28*gr);float ed=abs(vMapUv.x-.5)*2.,tk=smoothstep(.2,.05,abs(ed-.47));PD=wet*smoothstep(.56,.60,b*.7+a*.3+.05*smoothstep(.55,.95,ed)-.03*tk);diffuseColor.rgb*=.66-.2*tk*.5;diffuseColor.rgb*=1.-.42*wet;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.3,PD);SK=smoothstep(.0,.3,sn*1.25-.95*tk*(1.-.3*c)-c*.45-.1);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.39,.44),vec3(.54,.60,.70),c),SK);`,
    h: `float c=texture2D(nt,wP.xz*.5+wP.y*.3).g;diffuseColor.rgb*=.8+.4*c;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.6,.42),smoothstep(.58,.7,c)*.5);SK=smoothstep(.1,.3,sn*1.2-(1.-wN.y)*1.1-c*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.54,.60,.70),SK);`,
  };
  function land(m, k) {
    const wind =
      k == 't'
        ? 'float wy=max(0.,position.y);vec3 io=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float gu=texture2D(nt,io.xz*.008-tm*vec2(.03,.018)).r;transformed.x+=(sin(tm*2.3+io.x*.7+io.z*.4)*.05+(gu-.35)*.75)*wy;transformed.z+=(cos(tm*1.9+io.z*.8)*.04+(gu-.4)*.4)*wy;'
        : k == 'f'
          ? 'vec3 io=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float gu=texture2D(nt,io.xz*.006-tm*vec2(.02,.013)).r;transformed.xz+=(vec2(sin(tm*1.3+io.x),cos(tm*1.1+io.z))*.018+vec2(gu-.4,gu-.45)*.16)*(position.y+1.);'
          : '';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, LU);
      s.vertexShader =
        'uniform sampler2D nt;uniform float tm;varying vec3 wP,wN;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n' +
            wind +
            '\nvec4 wq=vec4(transformed,1.);vec3 wn=normal;\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;wn=mat3(instanceMatrix)*wn;\n#endif\nwP=(modelMatrix*wq).xyz;wN=normalize(mat3(modelMatrix)*wn);',
        );
      s.fragmentShader =
        LF +
        s.fragmentShader
          .replace(
            '#include <color_fragment>',
            '#include <color_fragment>\n{' +
              LC[k] +
              '\nfloat q=texture2D(nt,wP.xz*.0011+tm*vec2(.0021,.0012)).r*.7+texture2D(nt,wP.xz*.0037+tm*.0031).g*.3;diffuseColor.rgb*=1.-.46*cs*smoothstep(.44,.6,q);}',
          )
          .replace(
            '#include <roughnessmap_fragment>',
            '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,SK);roughnessFactor=mix(roughnessFactor,.02,PD*(1.-SK));',
          )
          .replace(
            '#include <normal_fragment_maps>',
            k == 'g' || k == 'r'
              ? `#include <normal_fragment_maps>\n{float fd=smoothstep(90.,12.,length(wP-cameraPosition));vec2 e=vec2(.09,0.);float am=${k == 'g' ? '1.6' : '.42*(1.-PD)'}*fd;vec2 w=wP.xz*${k == 'g' ? '.5' : '1.4'};vec2 g=vec2(texture2D(nt,w+e*.12).g-texture2D(nt,w-e*.12).g,texture2D(nt,w+e.yx*.12).g-texture2D(nt,w-e.yx*.12).g);${k == 'r' ? 'g+=PD*.1*vec2(sin(tm*9.+wP.x*31.),cos(tm*8.+wP.z*27.))*step(.55,texture2D(nt,wP.xz*2.+tm).g);' : ''}normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*am);}`
              : '#include <normal_fragment_maps>',
          );
    };
    m.customProgramCacheKey = () => 'land' + k + m.type;
    return m;
  }
  /* reflets : le ciel et la terre, pour les carrosseries et les flaques */
  let envO = null,
    envC = null;
  const bothEnv = (R) => {
    if (!envO) {
      const a = mkEnv(R, 0),
        b = mkEnv(R, 1);
      envO = a;
      envC = b;
      for (const m of WET) m.envMap = envO;
    }
    return [envO, envC];
  };
  function mkEnv(R, cv) {
    const e = new THREE.Scene(),
      k = mkSky();
    k.material.uniforms.rn.value = cv;
    k.scale.setScalar(0.1);
    e.add(k);
    const g = new THREE.Mesh(
      new THREE.SphereGeometry(80, 24, 12, 0, 6.3, Math.PI / 2, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x4c5230, side: THREE.BackSide }),
    );
    e.add(g);
    const h = new THREE.Mesh(
      new THREE.CylinderGeometry(78, 78, 9, 40, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x3a4428, side: THREE.BackSide }),
    );
    h.position.y = 2;
    e.add(h);
    return new THREE.PMREMGenerator(R).fromScene(e, 0.012).texture;
  }
  const setEnv = (r) => {
    if (envO) for (const m of WET) m.envMap = r > 0.45 ? envC : envO;
  };
  function mkSky() {
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(900, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { ng: { value: 0 }, rn: { value: 0 }, nt: { value: World.NT }, tm: { value: 0 }, sd: { value: V(14, 24, 10).normalize() } },
        vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform sampler2D nt;uniform float tm,ng,rn;uniform vec3 sd;varying vec3 d;void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec3 c=mix(vec3(.62,.74,.80),vec3(.20,.42,.66),pow(h,.55));c=mix(c,vec3(.95,.86,.70),pow(1.-h,9.)*.55);float s=max(dot(n,sd),0.);c+=vec3(1.,.82,.55)*(pow(s,700.)*3.+pow(s,14.)*.16);
      vec2 u=n.xz/(h+.16)*.09+tm*.0012;float q=texture2D(nt,u).r*.62+texture2D(nt,u*2.7+.3).g*.38;q=q*.86+texture2D(nt,u*7.9+tm*.003).g*.14;float k=smoothstep(.50,.68,q)*smoothstep(.015,.16,h);float q2=texture2D(nt,u+sd.xz*.012).r*.62+texture2D(nt,u*2.7+.3).g*.38;vec3 w=mix(vec3(.70,.74,.79),vec3(1.,.98,.94),clamp(.62+(q-q2)*7.,0.,1.));float dk=4.*ng*(1.-ng);k=mix(k,smoothstep(.2,.45,q),rn);w=mix(w,vec3(.50,.54,.58)*(.8+.4*q),rn);vec3 o=mix(c,w,k*(.88+.1*rn));o=mix(o,o*vec3(1.05,.62,.45)+vec3(.35,.12,.05)*pow(1.-h,5.),dk*.75*(1.-.92*rn));o=mix(o,vec3(dot(o,vec3(.33)))*vec3(.86,.95,1.1),rn*.55);
      vec3 ni=vec3(.012,.022,.052)+vec3(.03,.045,.08)*pow(1.-h,4.);vec2 su=floor(n.xz/(h+.3)*170.);float st=fract(sin(dot(su,vec2(12.9,78.2)))*43758.5);ni+=vec3(.9,.95,1.)*smoothstep(.9965,1.,st)*smoothstep(.02,.25,h)*(1.-k);float mo=max(dot(n,normalize(vec3(-.5,.55,.45))),0.);ni+=vec3(.95,.95,.85)*smoothstep(.9992,.9995,mo)+vec3(.1,.13,.2)*pow(mo,60.);ni=mix(ni,vec3(.045,.05,.065),k*.8);o=mix(o,ni*1.6,ng);gl_FragColor=vec4(pow(o,vec3(2.2)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
      }),
    );
    sky.renderOrder = -5;
    return sky;
  }
  const crown = (q, lo) => {
    const gs = [],
      n = lo ? 4 : 6 + q;
    for (let j = 0; j < n; j++) {
      const g = new THREE.IcosahedronGeometry(1, lo ? 0 : 1),
        p = g.attributes.position,
        nn = g.attributes.normal,
        a = j * 2.4,
        r = j ? 0.5 : 0,
        s = j ? 0.48 + rnd() * 0.2 : 0.72,
        ox = Math.cos(a) * r,
        oy = j ? (rnd() - 0.35) * 0.75 : 0,
        oz = Math.sin(a) * r,
        col = new Float32Array(p.count * 3),
        v = V(0, 0, 0);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const k = s * (0.84 + 0.36 * nz(v.x * 44 + j * 31 + 90, v.z * 44 + v.y * 37 + 60));
        p.setXYZ(i, v.x * k + ox, v.y * k + oy, v.z * k + oz);
        const y = p.getY(i);
        nn.setXYZ(i, v.x * 0.7 + ox * 0.6, v.y * 0.7 + 0.25 + oy * 0.4, v.z * 0.7 + oz * 0.6);
        const l = 0.52 + 0.48 * cl(y, -0.7, 0.75) + (nz(v.x * 90, v.z * 90 + v.y * 60) - 0.5) * 0.5;
        col.set([l, l, l * 0.92], i * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      gs.push(g);
    }
    const o = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) {
      const a = new Float32Array(gs.reduce((s, g) => s + g.attributes[k].array.length, 0));
      let i = 0;
      for (const g of gs) {
        a.set(g.attributes[k].array, i);
        i += g.attributes[k].array.length;
      }
      o.setAttribute(k, new THREE.BufferAttribute(a, 3));
    }
    return o;
  };
  /* ramure : chaque branche en produit d'autres, plus courtes et plus fines (règle de Lindenmayer) */
  function tree(k) {
    const g = [],
      add = (p, d, l, r, n) => {
        const q = p.clone().addScaledVector(d, l),
          c = new THREE.CylinderGeometry(r * 0.62, r, l, n > 1 ? 6 : 4, 1, true);
        c.applyMatrix4(
          new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1)),
        );
        g.push(c.toNonIndexed());
        if (!n) return;
        const m = n > 1 ? 4 : 2,
          a0 = rnd() * 6;
        for (let i = 0; i < m; i++) {
          const a = a0 + (i * 6.283) / m,
            t = 0.55 + rnd() * 0.35,
            e = d
              .clone()
              .add(V(Math.cos(a) * t, 0.12, Math.sin(a) * t))
              .normalize();
          add(p.clone().lerp(q, n > 1 ? 0.72 + (0.28 * i) / m : 1), e, l * (0.5 + rnd() * 0.16), r * 0.56, n - 1);
        }
      };
    add(V(0, -0.5, 0), V(0, 1, 0), 0.82, 0.19, 2);
    const o = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) {
      const s = g[0].attributes[k].itemSize,
        a = new Float32Array(g.reduce((s, q) => s + q.attributes[k].array.length, 0));
      let i = 0;
      for (const q of g) {
        a.set(q.attributes[k].array, i);
        i += q.attributes[k].array.length;
      }
      o.setAttribute(k, new THREE.BufferAttribute(a, s));
    }
    return o;
  }
  /* plantations par secteurs : seuls ceux en vue sont dessinés, et les lointains passent en version légère */
  function scatter(scene, mat, list, { hi, lo, far = 75, max = 1e9, sh = 1, cell = 80 }) {
    const by = new Map(),
      L = (scene.userData.lod ??= []);
    for (const e of list) {
      const k = Math.floor(e[0] / cell) + ',' + Math.floor(e[2] / cell);
      (by.get(k) || by.set(k, []).get(k)).push(e);
    }
    for (const l of by.values()) {
      const mk = (g, s) => {
        const m = new THREE.InstancedMesh(g, mat, l.length),
          o = new THREE.Object3D(),
          c = new THREE.Color();
        l.forEach((e, i) => {
          o.position.set(e[0], e[1], e[2]);
          o.scale.set(e[3], e[4], e[3]);
          o.rotation.set(0, e[5] || 0, 0);
          o.updateMatrix();
          m.setMatrixAt(i, o.matrix);
          if (e[6]) m.setColorAt(i, c.set(e[6]));
        });
        m.castShadow = !!s;
        m.receiveShadow = !!sh;
        m.computeBoundingSphere();
        scene.add(m);
        return m;
      };
      const a = mk(hi, sh),
        b = lo && mk(lo, 0),
        q = a.boundingSphere;
      if (b) b.visible = false;
      L.push({ a, b, x: q.center.x, z: q.center.z, r: q.radius, far, max });
    }
  }
  function lod(scene, p) {
    for (const e of scene.userData.lod || []) {
      const d = Math.hypot(e.x - p.x, e.z - p.z) - e.r,
        near = d < e.far;
      e.a.visible = near && d < e.max;
      if (e.b) e.b.visible = !near && d < e.max;
    }
  }
  /* échantillonnage de Poisson : jamais deux arbres plus proches que r */
  function poisson(r) {
    const m = new Map(),
      k = (x, z) => Math.floor(x / r) + ',' + Math.floor(z / r);
    return (x, z) => {
      const i = Math.floor(x / r),
        j = Math.floor(z / r);
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++) for (const q of m.get(i + a + ',' + (j + b)) || []) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < r * r) return false;
      const c = k(x, z);
      (m.get(c) || m.set(c, []).get(c)).push([x, z]);
      return true;
    };
  }
  function tuft() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const g = c.getContext('2d');
    for (let i = 0; i < 70; i++) {
      const x = rnd() * 128,
        h = 20 + rnd() * 42,
        b = (rnd() - 0.5) * 18;
      g.strokeStyle = `hsl(${62 + rnd() * 26},${34 + rnd() * 18}%,${38 + rnd() * 26}%)`;
      g.lineWidth = 1.2 + rnd() * 1.6;
      g.beginPath();
      g.moveTo(x, 64);
      g.quadraticCurveTo(x, 64 - h * 0.6, x + b, 64 - h);
      g.stroke();
      if (rnd() < 0.1) {
        g.fillStyle = ['#d8482f', '#f1e9d0', '#e3c23c'][(rnd() * 3) | 0];
        g.beginPath();
        g.arc(x + b, 64 - h, 2.6, 0, 7);
        g.fill();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const a = new THREE.PlaneGeometry(1.7, 0.75).translate(0, 0.33, 0),
      b = a.clone().rotateY(H),
      o = new THREE.BufferGeometry();
    for (const k of ['position', 'uv']) {
      const n = a.attributes[k].itemSize,
        q = new Float32Array(a.attributes[k].array.length * 2);
      q.set(a.attributes[k].array);
      q.set(b.attributes[k].array, a.attributes[k].array.length);
      o.setAttribute(k, new THREE.BufferAttribute(q, n));
    }
    o.setAttribute('normal', new THREE.Float32BufferAttribute(Array(8).fill([0, 1, 0]).flat(), 3));
    {
      const q = [0, 2, 1, 2, 3, 1, 4, 6, 5, 6, 7, 5];
      o.setIndex([...q, ...q.map((_, i) => q[i - (i % 3) + [0, 2, 1][i % 3]])]);
    }
    return { o, t };
  }
  const WET = [],
    wetM = (o, k = 'r') => {
      const m = land(std(o), k);
      if (envO) m.envMap = envO;
      m.userData.r = o.roughness;
      WET.push(m);
      return m;
    };
  /* une seule fonction règle l'heure et le temps pour toutes les routes */
  const q1 = new THREE.Color();
  function ambience(o, n, r) {
    setEnv(r);
    o.sun.intensity = (3.5 - LU.sn.value * 0.9) * (1 - r * 0.75) * (1 - n) + 0.45 * n;
    o.sun.color
      .set(0xffe4bd)
      .lerp(q1.set(0xff9a55), 4 * n * (1 - n) * 0.7)
      .lerp(q1.set(0x8fb0ff), n);
    o.hemi.intensity = (1.7 + r * 0.5) * (1 - n) + 0.42 * n;
    o.hemi.color.set(0xc6ddf0).lerp(q1.set(0x35508a), n);
    o.hemi.groundColor.set(0x8a8450).lerp(q1.set(0x1c2230), n);
    const f = o.scene.fog;
    f.color
      .set(0xc3d2d8)
      .lerp(q1.set(0x9aa6ad), r)
      .lerp(q1.set(0xd9a184), 4 * n * (1 - n) * 0.5 * (1 - 0.95 * r))
      .lerp(q1.set(0x2f363e), Math.min(1, n * 2.2) * r * 0.8)
      .lerp(q1.set(0x0b1120), n);
    f.near = 110 - 85 * r;
    f.far = 620 - 330 * r - 120 * n;
    o.sky.material.uniforms.ng.value = n;
    o.sky.material.uniforms.rn.value = r;
    mats.win.emissiveIntensity = n * 1.7;
    for (const m of WET) {
      m.roughness = m.userData.r * (1 - r * 0.5);
      m.envMapIntensity = (0.35 + r * 0.75) * (1 - n * 0.82);
    }
    LU.wet.value = r;
    LU.cs.value = (1 - r) * (1 - n);
  }
  function rain(scene) {
    const N = 650,
      g = new THREE.BufferGeometry(),
      p = new Float32Array(N * 6),
      d = Array.from({ length: N }, () => [Math.random() * 36 - 18, Math.random() * 16, Math.random() * 36 - 18]);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xc9d6e2, transparent: true, opacity: 0.32, fog: false }));
    m.frustumCulled = false;
    m.visible = false;
    scene.add(m);
    return {
      tick(dt, c, r, vx, vz, snow) {
        m.material.color.set(snow ? 0xffffff : 0xc9d6e2);
        m.visible = r > 0.05;
        if (!m.visible) return;
        m.material.opacity = (snow ? 0.95 : 0.34) * r;
        const n = (N * r) | 0;
        g.setDrawRange(0, n * 2);
        for (let i = 0; i < n; i++) {
          const e = d[i];
          e[1] -= dt * (snow ? 2.6 : 19);
          if (snow) {
            e[0] += Math.sin(e[1] * 1.3 + i) * dt * 1.1;
            e[2] += Math.cos(e[1] + i) * dt * 0.9;
          }
          e[0] -= vx * dt;
          e[2] -= vz * dt;
          if (e[1] < -3) e[1] += 16;
          e[0] = ((((e[0] + 18) % 36) + 36) % 36) - 18;
          e[2] = ((((e[2] + 18) % 36) + 36) % 36) - 18;
          const x = c.x + e[0],
            y = c.y + e[1] - 5,
            z = c.z + e[2];
          snow ? p.set([x, y, z, x + 0.05, y + 0.06, z + 0.03], i * 6) : p.set([x, y, z, x + vx * 0.025, y + 0.55, z + vz * 0.025], i * 6);
        }
        g.attributes.position.needsUpdate = true;
      },
    };
  }
  const cache = {};
  const TRC = {};
  function trace(name) {
    if (TRC[name]) return TRC[name];
    const { k: K, P } = PTS[name],
      curve = new THREE.CatmullRomCurve3(
        P.map(([x, z, y]) => V(x * K, y * K * 1.04, z * K)),
        true,
      ),
      L = curve.getLength(),
      N = Math.round(L / 3),
      pts = curve.getSpacedPoints(N).slice(0, N),
      ds = L / N;
    for (let k = 0; k < 14; k++) {
      const y = pts.map((p) => p.y);
      pts.forEach((p, i) => (p.y = (y[(i + N - 1) % N] + y[i] * 2 + y[(i + 1) % N]) / 4));
    }
    const tan = pts.map((p, i) =>
        pts[(i + 1) % N]
          .clone()
          .sub(pts[(i + N - 1) % N])
          .setY(0)
          .normalize(),
      ),
      slope = pts.map((p, i) => (pts[(i + 1) % N].y - pts[(i + N - 1) % N].y) / (2 * ds));
    let cur = pts.map((p, i) => {
      const a = tan[(i + N - 1) % N],
        b = tan[(i + 1) % N];
      return Math.asin(Sim.clamp(a.z * b.x - a.x * b.z, -1, 1)) / (2 * ds);
    });
    for (let k = 0; k < 4; k++) cur = cur.map((c, i) => (cur[(i + N - 1) % N] + c + cur[(i + 1) % N]) / 3);
    const at = (s) => {
      s = ((s % L) + L) % L;
      const f = s / ds,
        i = Math.floor(f) % N,
        j = (i + 1) % N,
        k = f - Math.floor(f);
      return {
        p: pts[i].clone().lerp(pts[j], k),
        t: tan[i].clone().lerp(tan[j], k).normalize(),
        slope: slope[i] + (slope[j] - slope[i]) * k,
        cur: cur[i] + (cur[j] - cur[i]) * k,
      };
    };
    return (TRC[name] = { L, N, ds, pts, tan, slope, cur, at, HW: PTS[name].w, terre: PTS[name].te ? 1 : 0 });
  }
  /* le circuit du joueur : la ligne droite du départ est fixe, le reste se dessine */
  const CIR0 = [
    [0, -110],
    [0, 0],
    [0, 90],
  ];
  let CK0 = '';
  function circuit(P, K9 = 1, te = 0) {
    const kk = JSON.stringify([P, K9, te]);
    if (kk == CK0) return trace('pistec');
    CK0 = kk;
    PTS.pistec = { k: K9, w: 5.5 + Math.min(1.5, (K9 - 1) * 0.8), te, P: [...CIR0, ...P].map(([x, z, h = 0]) => [x, z, 2 + h / (K9 * 1.04)]) };
    delete TRC.pistec;
    const o = cache.pistec;
    delete cache.pistec;
    if (o)
      o.scene.traverse((m) => {
        m.geometry?.dispose?.();
      });
    return trace('pistec');
  }
  /* les circuits de course : nom au fronton, tribunes (abscisse, côté, longueur) */
  const CIRQ = {
    pistev: {
      n: 'CORVANE',
      g: [
        [150, -1, 60],
        [60, -1, 44],
      ],
    },
    pistet: { n: 'VALLOMBRE', g: [[96, -1, 46]] },
    pistek: { n: 'KARTING', g: [[52, -1, 30]] },
    pisteo: {
      n: 'OVALE DES ROUTIERS',
      g: [
        [70, -1, 60],
        [150, -1, 60],
      ],
    },
    pisteq: { n: 'LA CARRIÈRE', g: [[80, -1, 40]] },
    pistew: {
      n: "L'ANNEAU DES CRÊTES",
      g: [
        [70, -1, 60],
        [150, -1, 60],
      ],
    },
    pistel: {
      n: 'GRAND PRIX BRISCO',
      g: [
        [70, -1, 60],
        [150, -1, 60],
        [225, -1, 44],
      ],
    },
  };
  /* piste d'essai à louer : enrobé neuf, vibreurs, cônes, tour de contrôle, tableau des temps */
  function piste(name, { terre, scene, at, pts, tan, cur, N, ds, L, HW, strip, vil, field }) {
    const PI = Math.PI,
      CQ = CIRQ[name],
      big = ['pisteg', 'pistev', 'pistel', 'pisteo', 'pistew'].includes(name),
      M = (s, u, y = 0, r = 0) => {
        const a = at(s);
        return T(a.p.x - a.t.z * u, a.p.y + y, a.p.z + a.t.x * u, 0, Math.atan2(a.t.x, a.t.z) + r, 0);
      };
    const line = std({ color: 0xf1efe6, roughness: 0.7 });
    if (!terre)
      for (const k of [-1, 1])
        strip(
          [
            [k * (HW - 0.16) - 0.07, 0.052],
            [k * (HW - 0.16) + 0.07, 0.052],
          ],
          line,
          1,
        );
    // vibreurs dans les virages
    const K = [],
      TY = [];
    for (let i = 0; i < N; i++)
      if (Math.abs(cur[i]) > 0.0085) {
        if (!terre) for (const k of [-1, 1]) for (let j = 0; j < 2; j++) K.push([i * ds + (j * ds) / 2, k]);
        if (Math.abs(cur[i]) > 0.011) for (let j = 0; j < 3; j++) TY.push([i * ds + (j * ds) / 3, Math.sign(cur[i])]);
      }
    const im = (g, mat, L2, f) => {
      const m = new THREE.InstancedMesh(g, mat, L2.length),
        c = new THREE.Color();
      L2.forEach((e, i) => {
        const [x, col] = f(e, i);
        m.setMatrixAt(i, x);
        m.setColorAt(i, c.set(col));
      });
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    im(new THREE.BoxGeometry(0.62, 0.1, ds / 2 + 0.02).translate(0, 0.01, 0), std({ color: 0xffffff, roughness: 0.75 }), K, ([s, k], i) => {
      const q = M(s, k * (HW + 0.26)).multiply(T(0, 0, 0, 0, 0, k * 0.09));
      return [q, (i >> 1) % 2 ? 0xb8281c : 0xeeeae0];
    });
    const pn = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14),
      pneus = im(
        pn,
        std({ color: 0xffffff, roughness: 0.95 }),
        TY.flatMap(([s, k], i) => [0, 1, 2].map((j) => [s, k, j, i])),
        ([s, k, j, i]) => [M(s, k * (HW + 7.4), -0.12 + j * 0.245), i % 6 < 3 ? (j == 1 ? 0xe9e5da : 0x1d1d1e) : 0x1d1d1e],
      );
    pneus.castShadow = true;
    // glissière et panneaux du bord
    const alu = std({ color: 0xb9bdbf, roughness: 0.45, metalness: 0.5 });
    strip(
      [
        [HW + 8.2, 0.1],
        [HW + 8.14, 0.2],
        [HW + 8.2, 0.32],
        [HW + 8.14, 0.44],
        [HW + 8.2, 0.55],
      ],
      alu,
      1,
    );
    im(
      new THREE.BoxGeometry(0.12, 1.1, 0.12),
      std({ color: 0xffffff, roughness: 0.7 }),
      Array.from({ length: (N / 2) | 0 }, (_, i) => i * 2 * ds),
      (s) => [M(s, HW + 8.3, 0), 0x8b8f91],
    );
    const text = (t, w, h, bg, fg, px = 128) => {
      const c = document.createElement('canvas');
      c.height = px;
      c.width = Math.round((px * w) / h);
      const x = c.getContext('2d');
      x.fillStyle = bg;
      x.fillRect(0, 0, c.width, px);
      x.fillStyle = fg;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      let f = px * 0.74;
      do {
        x.font = `700 ${f}px "Barlow Semi Condensed",sans-serif`;
        f *= 0.94;
      } while (x.measureText(t).width > c.width * 0.9);
      x.fillText(t, c.width / 2, px * 0.54);
      const q = new THREE.CanvasTexture(c);
      q.colorSpace = THREE.SRGBColorSpace;
      q.anisotropy = 4;
      return new THREE.Mesh(new THREE.PlaneGeometry(w, h), std({ map: q, roughness: 0.7 }));
    };
    const put = (m, x) => {
        m.applyMatrix4(x);
        scene.add(m);
        return m;
      },
      board = (t, s, u, w, h, y, bg, fg) => {
        put(text(t, w, h, bg, fg), M(s, u, y, PI));
        box(vil, 'dark', w + 0.08, h + 0.08, 0.05, M(s, u, y).multiply(T(0, 0, 0.04)), 0.01);
        for (const k of [-0.36, 0.36]) box(vil, 'metal', 0.07, y + 0.8, 0.07, M(s, u, (y - 0.8) / 2).multiply(T(k * w, 0, 0.05)), 0.01);
      };
    let sb = 20;
    while (sb < N && Math.abs(cur[sb]) < 0.006) sb++;
    sb *= ds; // fin de la ligne droite
    for (let d = 100; d < sb - 90 && d < L * 0.7; d += 100) board(d + ' m', d + 4, HW + 3.2, 1.5, 0.7, 1.15, '#f4f1e8', '#22262a');
    for (const [i, n] of [
      [3, 45],
      [2, 30],
      [1, 15],
    ])
      board('I'.repeat(i), sb - n * (big ? 1.7 : 1), -HW - 2.2, 0.8, 1.3, 1.25, '#c23a26', '#f6efe0');
    board('FREIN', sb - 58 * (big ? 1.7 : 1), -HW - 2.8, 2.5, 0.8, 1.5, '#e9b22a', '#22262a');
    for (const [i, t, bg, fg] of [
      [0, 'CORVANE', '#1f3f5c', '#f0ead9'],
      [1, 'VALLOMBRE', '#e9e2cf', '#2d4a35'],
      [2, 'BRISCO & FILLES', '#b23421', '#f4ead6'],
      [3, 'CORVANE', '#1f3f5c', '#f0ead9'],
    ]) {
      const m = text(t, 5.2, 0.85, bg, fg, 96),
        a = 150 * (big ? 1.4 : 0.8) + i * 17;
      put(m, M(a, HW + 8.05, 0.75, PI / 2 + PI));
    }
    // zone de freinage peinte, damier de départ
    {
      const g = [],
        Z = big ? 14 : 9;
      for (let i = 0; i < (terre ? 0 : Z); i++) g.push(i);
      im(
        new THREE.PlaneGeometry(HW * 1.7, 0.28).rotateX(-H),
        std({ color: 0xffffff, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 }),
        g,
        (i) => [M(sb - (i * 5 + 6), 0, 0.088), 0xe2b53a],
      );
      im(
        new THREE.PlaneGeometry(HW / 8, 0.5).rotateX(-H),
        std({ color: 0xffffff, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 }),
        Array.from({ length: 48 }, (_, i) => i),
        (i) => [M(8 + ((i / 16) | 0) * 0.5, -HW + (HW / 8) * ((i % 16) + 0.5), 0.09), (i + ((i / 16) | 0)) % 2 ? 0xf4f1e8 : 0x1c1e20],
      );
    }
    // stands, tour, projecteurs
    {
      const B = (role, w, h, d, s, u, y, r = 0.03) => box(vil, role, w, h, d, M(s, u, y), r),
        u = HW + 19,
        l = 34,
        s0 = 98;
      mats.dalle ??= std({ color: 0xa7a69e, roughness: 0.95 });
      mats.bardp ??= std({ color: 0xe3e0d4, roughness: 0.7 });
      mats.portp ??= std({ color: 0xc8432b, roughness: 0.55 });
      B('dalle', 20, 3, l + 14, s0, HW + 18.6, -1.55, 0.02);
      B('bardp', 8, 4, l, s0, u + 1, 1.95);
      B('dark', 9.6, 0.22, l + 1, s0, u + 0.4, 4.05);
      B('bardp', 9.8, 0.5, 0.1, s0 - l / 2 - 0.5, u + 0.4, 4.1);
      for (let i = 0; i < 6; i++) {
        const s = s0 - l / 2 + 3.4 + i * 5.45;
        B('portp', 0.1, 2.9, 4, s, u - 3.02, 1.45);
        for (let j = 1; j < 4; j++) B('dark', 0.12, 0.03, 4, s, u - 3.03, j * 0.72);
        B('win', 0.12, 0.55, 3.4, s, u - 3.03, 3.4);
      }
      put(text(CQ ? CQ.n : "PISTE D'ESSAI", 11, 1.1, '#22262a', '#f2a51d'), M(s0, u - 4.5, 4.75, PI / 2 + PI));
      B('dark', 0.1, 1.2, 11.2, s0, u - 4.4, 4.75);
      const st = s0 + l / 2 + 6;
      B('bardp', 3.2, 8.6, 3.2, st, u - 1, 4);
      B('dark', 5, 0.2, 5, st, u - 1, 8.3);
      B('win', 4.4, 1.7, 4.4, st, u - 1, 9.3);
      B('bardp', 5.4, 0.3, 5.4, st, u - 1, 10.3);
      B('metal', 0.06, 3, 0.06, st, u - 1, 11.9);
      for (let i = 0; i < 9; i++) B('metal', 1, 0.07, 0.5, st - 2 - i * 0.28, u + 1.1, i * 0.92 + 0.3, 0.01);
      for (let i = 0; i < 5; i++) {
        const a = s0 - 12 + i * 5.4;
        for (let j = 0; j < 3; j++)
          for (const k of [0, 1]) World.tor(vil, 'rubber', 0.3, 0.1, M(a, u - 6 + k * 0.75, 0.12 + j * 0.2).multiply(T(0, 0, 0, H, 0, 0)));
      }
      for (let i = 0, n = big ? 16 : 11; i < n; i++) {
        const s = ((i + 0.4) * L) / n,
          y = 11;
        B('metal', 0.2, y + 1, 0.2, s, HW + 9.4, y / 2 - 0.5);
        const q = M(s, HW + 9.2, y);
        box(vil, 'dark', 0.3, 0.9, 2.4, q, 0.03);
        box(vil, 'win', 0.06, 0.75, 2.2, q.clone().multiply(T(0.17, 0, 0)), 0.02);
      }
    }
    if (CQ) {
      mats.beton ??= std({ color: 0xb3afa4, roughness: 0.95 });
      mats.toitt ??= std({ color: 0xc8432b, roughness: 0.55, side: THREE.DoubleSide });
      const A = [];
      let sd9 = 7;
      const rn = () => (sd9 = (sd9 * 16807) % 2147483647) / 2147483647;
      for (const [s0, e, l] of CQ.g) {
        const Q = (a, u, y) => M(s0 + a, e * (HW + u), y);
        box(vil, 'beton', 14, 3.2, l + 3, Q(0, 17, -1.7), 0.02);
        for (let i = 0; i < 7; i++) {
          box(vil, 'beton', 1.05, 0.5 + i * 0.46, l, Q(0, 12.4 + i * 1.02, -0.1 + (0.5 + i * 0.46) / 2), 0.01);
          for (let a = -l / 2 + 0.7; a < l / 2 - 0.5; a += 0.72)
            if (Math.abs(a % 15) > 1 && rn() < 0.8) A.push([s0 + a + (rn() - 0.5) * 0.2, e * (HW + 12.45 + i * 1.02), 0.42 + i * 0.46, -e, rn()]);
        }
        box(vil, 'dark', 0.25, 6.6, l, Q(0, 19.8, 3.2), 0.02);
        for (let a = -l / 2 + 0.3; a <= l / 2; a += (l - 0.6) / 5) {
          box(vil, 'metal', 0.18, 7, 0.18, Q(a, 19.4, 3.4), 0.01);
          bar(vil, 'metal', V(0, 0, 0).applyMatrix4(Q(a, 19.4, 6.9)), V(0, 0, 0).applyMatrix4(Q(a, 11.6, 6.1)), 0.07);
        }
        box(vil, 'toitt', 8.8, 0.12, l + 1.4, Q(0, 15.6, 6.75).multiply(T(0, 0, 0, 0, 0, e * 0.1)), 0.01);
        for (let a = -l / 2 + 2; a < l / 2; a += 4) box(vil, (a | 0) % 3 ? 'white' : 'red', 0.05, 0.9, 2.6, Q(a, 11.75, 0.5), 0.01);
      }
      const cp = im(new THREE.CapsuleGeometry(0.19, 0.42, 2, 6), std({ color: 0xffffff, roughness: 0.9 }), A, ([s, u, y, , c]) => [
          M(s, u, y + 0.32),
          [0xb23a2a, 0x2f5a7a, 0xe6dfcc, 0x3d4a35, 0xd9a02c, 0x4a4a4e, 0x7c3f58, 0x6f8fa3][(c * 8) | 0],
        ]),
        hd = im(new THREE.SphereGeometry(0.125, 7, 5), std({ color: 0xffffff, roughness: 0.8 }), A, ([s, u, y, , c]) => [
          M(s, u, y + 0.86),
          [0xd9a582, 0x8a5a3c, 0xeec1a0, 0x5d3b28, 0xe9e2d2, 0xb23a2a][((c * 48) | 0) % 6],
        ]);
      cp.frustumCulled = hd.frustumCulled = false;
    }
    // cônes du slalom
    const cg = (() => {
      const a = new THREE.ConeGeometry(0.17, 0.62, 12).translate(0, 0.36, 0),
        b = new THREE.BoxGeometry(0.42, 0.05, 0.42).translate(0, 0.03, 0).toNonIndexed(),
        a2 = a.toNonIndexed(),
        n = a2.attributes.position.count,
        m = b.attributes.position.count,
        g = new THREE.BufferGeometry(),
        c = new Float32Array((n + m) * 3);
      for (const k of ['position', 'normal', 'uv']) {
        const z = a.attributes[k].itemSize,
          f = new Float32Array((n + m) * z);
        f.set(a2.attributes[k].array);
        f.set(b.attributes[k].array, n * z);
        g.setAttribute(k, new THREE.BufferAttribute(f, z));
      }
      for (let i = 0; i < n + m; i++) {
        const y = g.attributes.position.getY(i),
          w = i < n && y > 0.28 && y < 0.5;
        c.set(w ? [0.9, 0.9, 0.86] : [0.86, 0.24, 0.05], i * 3);
      }
      g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      return g;
    })();
    const sans = name == 'pistec' || !!CQ;
    let s1 = sans ? 1e9 : sb;
    while ((!sans && s1 < N * ds && Math.abs(cur[Math.round(s1 / ds) % N]) > 0.004) || s1 < sb + 60) s1 += ds;
    const gap = big ? 27 : 17,
      C = Array.from({ length: sans ? 0 : 7 }, (_, i) => ({ s: s1 + 14 + i * gap, u: 0 })),
      cm = new THREE.InstancedMesh(cg, std({ vertexColors: true, roughness: 0.6 }), Math.max(1, C.length));
    if (sans) cm.visible = false;
    cm.castShadow = true;
    cm.frustumCulled = false;
    scene.add(cm);
    const o = new THREE.Object3D(),
      pose = (c, i) => {
        const a = at(c.s);
        o.position.set(a.p.x - a.t.z * c.u, a.p.y + 0.06 + (c.y || 0), a.p.z + a.t.x * c.u);
        o.rotation.set(c.a || 0, Math.atan2(a.t.x, a.t.z), c.b || 0);
        o.updateMatrix();
        cm.setMatrixAt(i, o.matrix);
        cm.instanceMatrix.needsUpdate = true;
      };
    const reset = () =>
      C.forEach((c, i) => {
        c.u = 0;
        c.s = s1 + 14 + i * gap;
        c.y = c.a = c.b = 0;
        c.f = null;
        pose(c, i);
      });
    reset();
    const touch = (s, u, v, w) => {
        let n = 0;
        C.forEach((c, i) => {
          if (!c.f && Math.abs(c.s - s) < 0.5 + v * 0.03 && Math.abs(c.u - u) < w) {
            c.f = { v: v * 0.8 + 1, w: Math.sign(c.u - u || 1) * (1.5 + v * 0.12), h: 1.6 + v * 0.1, r: 5 + v * 0.5 };
            n++;
          }
        });
        return n;
      },
      tick = (dt) =>
        C.forEach((c, i) => {
          const f = c.f;
          if (!f || f.fin) return;
          c.s += f.v * dt;
          c.u += f.w * dt;
          f.h -= 9.8 * dt;
          c.y = Math.max(0, c.y + f.h * dt);
          c.a += f.r * dt;
          if (!c.y) {
            f.h = -f.h * 0.3;
            f.v *= 0.5;
            f.w *= 0.5;
            f.r *= 0.5;
            if (f.v < 0.4) {
              f.fin = 1;
              c.a = H;
              c.y = 0.1;
            }
          }
          pose(c, i);
        });
    // tableau des temps
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 288;
    const cx = cv.getContext('2d'),
      tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    const lum = new THREE.MeshBasicMaterial({ map: tx, fog: true });
    put(new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.6), lum), M(52, HW + 6.4, 4.4, PI + 0.16));
    box(vil, 'dark', 6.8, 4, 0.4, M(52, HW + 6.4, 4.4, 0.16).multiply(T(0, 0, 0.24)), 0.04);
    for (const k of [-2.4, 2.4]) box(vil, 'metal', 0.22, 4, 0.22, M(52, HW + 6.4, 0.8, 0.16).multiply(T(k, 0, 0.3)), 0.02);
    const tab = (R) => {
      cx.fillStyle = '#0c0f11';
      cx.fillRect(0, 0, 512, 288);
      cx.fillStyle = '#ffb52e';
      cx.textBaseline = 'middle';
      R.slice(0, 4).forEach(([a, b], i) => {
        const y = 42 + i * 68;
        cx.font = '600 38px "Barlow Semi Condensed",sans-serif';
        cx.textAlign = 'left';
        cx.fillStyle = '#d8d2c0';
        cx.fillText(a, 24, y);
        cx.font = '700 52px "Barlow Semi Condensed",sans-serif';
        cx.textAlign = 'right';
        cx.fillStyle = '#ffb52e';
        cx.fillText(b, 490, y);
      });
      tx.needsUpdate = true;
    };
    tab([['PISTE', 'libre']]);
    // arroseurs : une base tous les trente mètres
    const AR = [];
    for (let s = 20; s < (CQ ? 0 : L); s += 30) AR.push([s, (AR.length % 2 ? 1 : -1) * (HW + 1.1)]);
    im(new THREE.CylinderGeometry(0.06, 0.09, 0.35, 8).translate(0, 0.15, 0), std({ color: 0xffffff, roughness: 0.5 }), AR, ([s, u]) => [
      M(s, u, 0),
      0x2b6d8a,
    ]);
    return { reset, touch, tick, tab, AR, sb, gap, s1, C };
  }
  /* décor de chaque circuit : couleurs des champs, relief, nombre d'arbres, feuillages */
  const DEC = {
    pistev: { c: [0xc9a94c, 0xd0b45c, 0x9aa04a, 0xb9a253, 0xa8a24a, 0x9a8a48], h: 20, t: 200 },
    pistet: { c: [0x4f6a34, 0x5c6f36, 0x48602f, 0x6a7438, 0x557034, 0x5a5a34], h: 46, t: 700, f: [0x3f6234, 0x4c7038, 0x5b7d3c, 0x35562f, 0x6b8a44] },
    pistel: { c: [0x7d8a45, 0x8f9450, 0x64783c, 0x9a8f56, 0x74873f, 0x857a4a], h: 60, t: 420, f: [0x4a6a44, 0x5a7448, 0x7d8650, 0x54704a, 0x9a7a40] },
    pistek: { c: [0x7d8f4a, 0x8a9a50, 0x6f8244, 0x94a058, 0x7a8c48, 0x86904c], h: 14, t: 240 },
    pisteo: { c: [0xb9a860, 0xa89c58, 0x8f9450, 0xc4b068, 0x9aa052, 0xa2945a], h: 24, t: 220 },
    pisteq: { c: [0xa88c5c, 0xb89a66, 0x8f8a50, 0xa07c50, 0x98904e, 0xb0935e], h: 70, t: 260 },
    pistew: { c: [0x6f8244, 0x7d8a45, 0x5c7440, 0x8a8a4e, 0x64783c, 0x74803f], h: 84, t: 620, f: [0x3f6234, 0x4c7038, 0x5b7d3c, 0x35562f, 0x6b8a44] },
    bois: {
      c: [0x4f6a34, 0x5c6f36, 0x48602f, 0x6a7438, 0x557034, 0x5a5a34],
      h: 40,
      t: 1150,
      f: [0x3f6234, 0x4c7038, 0x5b7d3c, 0x35562f, 0x6b8a44],
      dr: 0.3,
    },
    plaine: { c: [0xc9a94c, 0xd6b75a, 0xa9a24a, 0xdcc06a, 0xbfa24a, 0x9a8a48], h: 16, t: 170, b: 110 },
    corniche: {
      c: [0x8c8458, 0xa08f63, 0x7a7c4c, 0x9c8a66, 0x857a52, 0x8f7a58],
      h: 86,
      t: 260,
      f: [0x4a6a44, 0x5a7448, 0x6b7f4c, 0x54704a, 0x7d8650],
      r: 1,
    },
  };
  /* on ne garde en mémoire que le circuit en cours et le précédent */
  let KP = [];
  function libere(name) {
    KP = [name, ...KP.filter((k) => k != name)];
    const out = [];
    for (const k of Object.keys(cache))
      if (k != 'pistec' && !KP.slice(0, 2).includes(k)) {
        const o = cache[k];
        delete cache[k];
        o.scene.traverse((m) => {
          m.geometry?.dispose?.();
          if (m.isInstancedMesh) m.dispose();
        });
        out.push([k, o]);
      }
    return out;
  }
  function get(name) {
    if (cache[name]) return cache[name];
    const terre = !!PTS[name].te,
      pi = name.startsWith('piste'),
      HW = PTS[name].w,
      { L, N, ds, pts, tan, slope, cur, at } = trace(name);
    const TH = DEC[name] || {},
      scene = new THREE.Scene(),
      FOG = 0xc3d2d8;
    scene.fog = new THREE.Fog(FOG, 90, 620);
    // ciel : dégradé, soleil, nuages
    const sky = mkSky();
    scene.add(sky);
    const near = pts.filter((_, i) => i % 3 == 0),
      ed = HW + (pi ? 11 : 5.6);
    const bb = new THREE.Box3().setFromPoints(pts),
      cx = (bb.min.x + bb.max.x) / 2,
      cz = (bb.min.z + bb.max.z) / 2,
      SX = bb.max.x - bb.min.x + 560,
      SZ = bb.max.z - bb.min.z + 560;
    const field = (x, z) => {
      let w = 0,
        y = 0,
        dm = 1e9;
      for (const p of near) {
        const d = (p.x - x) ** 2 + (p.z - z) ** 2,
          k = 1 / (d + 40) ** 1.6;
        w += k;
        y += k * p.y;
        if (d < dm) dm = d;
      }
      dm = Math.sqrt(dm);
      const far = cl(dm, 26, 170);
      return [y / w + far * (nz(x * 0.3, z * 0.3) - 0.4) * (TH.h || 52) - 1.75 * (1 - cl(dm, ed, ed + 17)), dm];
    };
    /* un très grand circuit a besoin d'un sol plus fin */
    const NG = Math.round(Math.min(190, Math.max(112, Math.max(SX, SZ) / 11)));
    let GY;
    const C = (TH.c || [0x7f8d45, 0xc0a650, 0x64813f, 0xcdb465, 0x74873f, 0x8f7a4a]).map((c) => new THREE.Color(c)),
      fid = (x, z) => Math.abs(Math.floor((x + z * 0.3) / 92) * 3 + Math.floor((z - x * 0.2) / 78) * 2) % 6;
    {
      const n = NG,
        g = new THREE.PlaneGeometry(SX, SZ, n, n).rotateX(-H);
      g.translate(cx, 0, cz);
      const p = g.attributes.position,
        col = new Float32Array(p.count * 3),
        uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          z = p.getZ(i),
          [y] = field(x, z);
        p.setY(i, y);
        const q = C[fid(x, z)],
          k = 0.84 + nz(x * 2, z * 2) * 0.34;
        col.set([q.r * k, q.g * k, q.b * k], i * 3);
        uv.setXY(i, x / 9, z / 9);
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      g.computeVertexNormals();
      GY = new Float32Array(p.count);
      for (let i = 0; i < p.count; i++) GY[i] = p.getY(i);
      const m = new THREE.Mesh(g, land(std({ vertexColors: true, roughness: 1, color: 0xdedcce }), 'g'));
      m.receiveShadow = true;
      scene.add(m);
    }
    const sol = (x, z) => {
        const n = NG,
          u = Math.min(n - 0.001, Math.max(0, ((x - cx + SX / 2) / SX) * n)),
          v = Math.min(n - 0.001, Math.max(0, ((z - cz + SZ / 2) / SZ) * n)),
          i = u | 0,
          j = v | 0,
          a = u - i,
          b = v - j,
          q = (e, f) => GY[(j + f) * (n + 1) + i + e],
          y = a + b < 1 ? q(0, 0) * (1 - a - b) + q(1, 0) * a + q(0, 1) * b : q(1, 1) * (a + b - 1) + q(1, 0) * (1 - b) + q(0, 1) * (1 - a);
        let k = 0,
          dm = 1e9;
        for (let e = 0; e < N; e += 4) {
          const o = (pts[e].x - x) ** 2 + (pts[e].z - z) ** 2;
          if (o < dm) {
            dm = o;
            k = e;
          }
        }
        if (dm > (HW + 22) ** 2) return y;
        for (let e = k - 4; e <= k + 4; e++) {
          const p = pts[(e + N) % N],
            o = (p.x - x) ** 2 + (p.z - z) ** 2;
          if (o < dm) {
            dm = o;
            k = (e + N) % N;
          }
        }
        const p = pts[k],
          t = tan[k],
          w = Math.abs((z - p.z) * t.x - (x - p.x) * t.z) - HW,
          ps = pi
            ? [
                [0.6, -0.08],
                [10, -0.45],
                [15, -2],
              ]
            : [
                [0.6, -0.1],
                [5, -1.1],
                [9, -1.9],
              ];
        if (w > ps[2][0]) return y;
        let h = 0,
          pw = 0,
          ph = 0;
        for (const [a2, b2] of ps) {
          if (w <= a2) {
            h = ph + ((b2 - ph) * Math.max(0, w - pw)) / (a2 - pw);
            break;
          }
          pw = a2;
          ph = b2;
        }
        return Math.max(y, p.y + h);
      },
      pose = (x, z) => [sol(x, z), field(x, z)[1]];
    const strip = (off, mat, tx, ty = tx) => {
      const M = off.length,
        pos = [],
        uv = [],
        ix = [];
      for (let i = 0; i <= N; i++) {
        const p = pts[i % N],
          t = tan[i % N];
        off.forEach(([u, y], j) => {
          pos.push(p.x - t.z * u, p.y + y, p.z + t.x * u);
          uv.push(u / tx + 0.5, (i * ds) / ty);
          if (i < N && j < M - 1) {
            const a = i * M + j;
            ix.push(a, a + 1, a + M, a + 1, a + M + 1, a + M);
          }
        });
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      mat.side = THREE.DoubleSide;
      scene.add(m);
    };
    const verge = land(std({ color: 0x6f7d38, roughness: 1 }), 'g');
    if (pi) {
      strip(
        [
          [-HW - 15, -2],
          [-HW - 10, -0.45],
          [-HW - 0.6, -0.08],
          [-HW + 0.15, 0],
        ],
        verge,
        5,
      );
      strip(
        [
          [HW - 0.15, 0],
          [HW + 0.6, -0.08],
          [HW + 10, -0.45],
          [HW + 15, -2],
        ],
        verge,
        5,
      );
    } else {
      strip(
        [
          [-HW - 9, -1.9],
          [-HW - 5, -1.1],
          [-HW - 0.6, -0.1],
          [-HW + 0.15, 0.0],
        ],
        verge,
        5,
      );
      strip(
        [
          [HW - 0.15, 0],
          [HW + 0.6, -0.1],
          [HW + 5, -1.1],
          [HW + 9, -1.9],
        ],
        verge,
        5,
      );
    }
    // bitume : granulat, traces de roues, rustines, bords rongés
    strip(
      [
        [-HW, 0.02],
        [-HW * 0.5, 0.06],
        [0, 0.075],
        [HW * 0.5, 0.06],
        [HW, 0.02],
      ],
      terre
        ? land(
            std({
              roughness: 1,
              map: px(
                128,
                (i, x, y) => {
                  const u = Math.abs(x / 127 - 0.5),
                    o = cl(Math.abs(u - 0.22), 0.09, 0),
                    v = 0.8 + N2[i] * 0.34 - o * 0.16 + (N1[i] - 0.5) * 0.12;
                  return [146 * v, 104 * v, 68 * v];
                },
                1,
              ),
            }),
            'h',
          )
        : wetM(
            {
              roughness: 0.9,
              map: px(
                64,
                (i, x) => {
                  const u = Math.abs(x / 63 - 0.5),
                    v = 108 + cl(Math.abs(u - 0.24), 0.07, 0) * -9;
                  return [v, v * 0.985, v * 0.95];
                },
                1,
              ),
            },
            pi ? 'p' : 'r',
          ),
      HW * 2,
      HW * 2,
    );
    if (name == 'col' || name == 'plaine' || name == 'corniche') {
      const g = [],
        tx = std({ color: 0xe8e4d6, roughness: 0.8 }),
        geo = new THREE.PlaneGeometry(0.13, 2.4).rotateX(-H),
        m = new THREE.InstancedMesh(geo, tx, Math.floor(N / 3)),
        o = new THREE.Object3D();
      for (let i = 0; i < m.count; i++) {
        const p = pts[i * 3],
          t = tan[i * 3];
        o.position.set(p.x, p.y + 0.092, p.z);
        o.rotation.set(0, Math.atan2(t.x, t.z), 0, 'YXZ');
        o.rotateX(-Math.atan(slope[i * 3]));
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.receiveShadow = true;
      scene.add(m);
    }
    const inst = (g, mat, list, sh = 1) => {
      const m = new THREE.InstancedMesh(g, mat, list.length),
        o = new THREE.Object3D(),
        c = new THREE.Color();
      list.forEach((e, i) => {
        o.position.set(e[0], e[1], e[2]);
        o.scale.set(e[3], e[4], e[3]);
        o.rotation.set(0, e[5] || 0, 0);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        if (e[6]) m.setColorAt(i, c.set(e[6]));
      });
      m.castShadow = !!sh;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    // feuillages : plusieurs masses soudées, ombrées vers le bas
    const pois = poisson(TH.dr ? 3.3 : 4.4),
      trees = [[], [], []],
      trunks = [],
      bush = [],
      pop = [];
    const want = TH.t || (name == 'col' ? 420 : 340);
    for (let i = 0; i < (TH.t > 500 ? 5200 : 1500) && trunks.length < want; i++) {
      const row = !pi && (TH.dr ? i % 8 < 7 : name == 'plaine' ? i % 9 == 0 : i % 3 == 0);
      let X = cx + (rnd() - 0.5) * (SX - 160),
        Z = cz + (rnd() - 0.5) * (SZ - 160);
      if (row) {
        const k = (i * 7) % N,
          p = pts[k],
          t = tan[k],
          u = (i % 2 ? 1 : -1) * (HW + 4.4 + rnd() * (TH.dr ? 5 + rnd() * 16 : 3.5));
        X = p.x - t.z * u;
        Z = p.z + t.x * u;
      }
      const [y, d] = pose(X, Z);
      if (d < HW + (name == 'pistet' ? 25 : pi ? 34 : 3.7) || (row && rnd() < (TH.dr ? 0.05 : 0.5)) || !pois(X, Z)) continue;
      const h = (2.6 + rnd() * 3.2) * (TH.dr ? 1.45 : 1),
        w = h * (TH.dr ? 0.8 : 1) * (0.62 + rnd() * 0.3),
        c = (TH.f || [0x6d8a44, 0x82984a, 0x76903f, 0x9aa355, 0x58793f])[i % 5];
      trees[i % 3].push([X, y + 1.2 + h * 0.95, Z, w, h * 0.85, rnd() * 6, c]);
      trunks.push([X, y + 0.9 + h * 0.2, Z, 0.8 + h * 0.12, h * 0.8 + 1.4, 0]);
    }
    for (let i = 0; i < 260; i++) {
      const k = (i * 13) % N,
        p = pts[k],
        t = tan[k],
        u = (i % 2 ? 1 : -1) * (HW + 5.5 + (pi ? 15 : 0) + rnd() * 4),
        X = p.x - t.z * u,
        Z = p.z + t.x * u,
        [y, d] = pose(X, Z);
      if (d > HW + 4.6) bush.push([X, y + 0.35, Z, 0.8 + rnd() * 0.9, 0.7 + rnd() * 0.6, rnd() * 6, [0x66823f, 0x7a8f46, 0x8c9a50][i % 3]]);
    }
    const fm = land(std({ vertexColors: true, roughness: 1 }), 'f');
    trees.forEach((l, i) => l.length && scatter(scene, fm, l, { hi: crown(i), lo: crown(i, 1) }));
    scatter(scene, fm, bush, { hi: crown(0), lo: crown(0, 1), far: 40, max: 260, sh: 0 });
    scatter(scene, std({ color: 0x66503b, roughness: 1 }), trunks, {
      hi: tree(0),
      lo: new THREE.CylinderGeometry(0.1, 0.2, 1, 5, 1, true),
      far: 110,
    });
    // herbes hautes et fleurs au bord de la route
    {
      const { o, t } = tuft();
      const l = [];
      for (let i = 0; i < 4600; i++) {
        const k = (rnd() * N) | 0,
          p = pts[k],
          t = tan[k],
          q = Math.pow(rnd(), 1.5) * (i > 2600 ? 13 : 6.5) + 0.5,
          u = (rnd() < 0.5 ? -1 : 1) * (HW + q + (pi ? 9.4 : 0)),
          y = pi ? -0.5 - q * 0.28 : q < 0.6 ? -0.1 : -0.1 - Math.min(1, (q - 0.6) / 4.4) - Math.max(0, Math.min(q, 9) - 5) * 0.2;
        l.push([
          p.x - t.z * u + (rnd() - 0.5),
          p.y + y,
          p.z + t.x * u + (rnd() - 0.5),
          0.7 + rnd() * 0.7,
          0.6 + rnd() * 0.75,
          rnd() * 3,
          [0xffffff, 0xe6e8b8, 0xd4dca0][i % 3],
        ]);
      }
      scatter(scene, land(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.42 }), 't'), l, { hi: o, sh: 0, max: 95, cell: 45 });
    }
    // corniche : rochers au bord et muret de pierre côté vide
    if (TH.r) {
      const R1 = [],
        MU = [],
        rk = land(std({ color: 0xffffff, roughness: 1 }), 'h');
      for (let i = 0; i < 420; i++) {
        const k = (rnd() * N) | 0,
          p = pts[k],
          t = tan[k],
          u = (rnd() < 0.5 ? -1 : 1) * (HW + 5 + rnd() * rnd() * 34),
          X = p.x - t.z * u,
          Z = p.z + t.x * u,
          [y, d] = pose(X, Z);
        if (d < HW + 4.2) continue;
        const q = 0.4 + rnd() * rnd() * 2.6;
        R1.push([X, y + q * 0.15, Z, q, q * (0.6 + rnd() * 0.5), rnd() * 6, [0x9a9382, 0x857f70, 0xa89f8a][i % 3]]);
      }
      inst(new THREE.IcosahedronGeometry(1, 1), rk, R1);
      for (let k = 0; k < N; k++) {
        if (k * ds < 130 || k * ds > L - 130 || k % 9 == 8) continue;
        const p = pts[k],
          t = tan[k],
          sd = cur[k] > 0 ? 1 : -1;
        MU.push([
          p.x - t.z * -sd * (HW + 0.95),
          p.y + 0.22,
          p.z + t.x * -sd * (HW + 0.95),
          1,
          1,
          Math.atan2(t.x, t.z),
          [0xb5ac98, 0xa59c88, 0xc0b7a2][k % 3],
        ]);
      }
      inst(new THREE.BoxGeometry(0.42, 0.75, ds * 0.98), rk, MU);
    }
    // bottes de paille, vaches, poteaux, bornes
    const bales = [],
      cows = [];
    for (let i = 0; i < 900 && (bales.length < (TH.b || 36) || cows.length < 14); i++) {
      const X = cx + (rnd() - 0.5) * (SX - 220),
        Z = cz + (rnd() - 0.5) * (SZ - 220),
        [y, d] = pose(X, Z),
        f = fid(X, Z);
      if (d < HW + (pi ? 40 : 11) || d > (pi ? 120 : 70)) continue;
      if ((f == 1 || f == 3 || TH.b) && bales.length < (TH.b || 36)) bales.push([X, y + 0.62, Z, 1, 1, rnd() * 3]);
      else if ((f == 0 || f == 2 || f == 4) && cows.length < 14) cows.push([X, y, Z, rnd() * 6]);
    }
    inst(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 18).rotateX(H), std({ color: 0xd9bd6c, roughness: 1 }), bales);
    {
      const G = grp(scene);
      cows.forEach(([x, y, z, r], i) => {
        const c = i % 3 ? 'white' : 'leather',
          M = T(x, y, z, 0, r, 0),
          at = (a, b, c2, sx, sy, sz, ro) =>
            World.put?.(
              G,
              ro,
              new THREE.SphereGeometry(1, 12, 9),
              M.clone().multiply(new THREE.Matrix4().compose(V(a, b, c2), new THREE.Quaternion(), V(sx, sy, sz))),
            );
        at(0, 1.02, 0, 0.95, 0.42, 0.38, c);
        at(0.35, 1.1, 0.1, 0.3, 0.3, 0.32, i % 3 ? 'leather' : 'white');
        at(1.12, i % 2 ? 0.55 : 1.25, 0, 0.27, 0.19, 0.17, c);
        for (const a of [-0.62, 0.6]) for (const b of [-0.2, 0.2]) bar(G, c, V(a, 0.85, b).applyMatrix4(M), V(a, 0, b).applyMatrix4(M), 0.075);
      });
      bake(G);
    }
    const poles = [],
      wires = [];
    let prev = null;
    for (let k = 6; k < (pi ? 0 : N); k += 14) {
      const p = pts[k],
        t = tan[k],
        x = p.x - t.z * (HW + 2.4),
        z = p.z + t.x * (HW + 2.4),
        y = p.y - 0.5;
      poles.push([x, y + 3.4, z, 1, 6.8, 0]);
      const top = V(x, y + 6.5, z);
      if (prev)
        for (let i = 0; i < 6; i++) {
          const f = (j) =>
            prev
              .clone()
              .lerp(top, j / 6)
              .setY(prev.y + ((top.y - prev.y) * j) / 6 - Math.sin((j / 6) * Math.PI) * 0.9);
          wires.push(f(i), f(i + 1));
        }
      prev = top;
    }
    inst(new THREE.CylinderGeometry(0.09, 0.14, 1, 8), std({ color: 0x6a5542, roughness: 1 }), poles);
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wires), new THREE.LineBasicMaterial({ color: 0x3a3d3e })));
    const posts = [];
    for (let k = 10; k < (pi ? 0 : N); k += 33) {
      const p = pts[k],
        t = tan[k];
      posts.push([p.x + t.z * (HW + 0.75), p.y + 0.3, p.z - t.x * (HW + 0.75), 1, 1, Math.atan2(t.x, t.z)]);
    }
    inst(new THREE.BoxGeometry(0.3, 0.75, 0.22), std({ color: 0xe9e6db, roughness: 0.9 }), posts);
    const vil = grp(scene),
      PI = Math.PI;
    mats.wallx ??= World.proc('crepi', 1);
    mats.tile ??= land(
      std({
        color: 0xffffff,
        roughness: 0.95,
        map: px(
          128,
          (i, x, y) => {
            const k = (y % 32 < 5 ? 0.55 : 1) * (x % 32 < 3 ? 0.72 : 1) * (0.72 + N2[i] * 0.55);
            return [168 * k, 88 * k, 60 * k];
          },
          0.8,
        ),
      }),
      'h',
    );
    for (const [k, c] of [
      ['shut', 0x5c7a80],
      ['shut2', 0x7d5a3a],
      ['shut3', 0x6c7f58],
    ])
      mats[k] ??= std({ color: c, roughness: 0.8 });
    let hi = 0;
    const house = (s, u, w, d, h, role) => {
      const a = at(s),
        x = a.p.x - a.t.z * u,
        z = a.p.z + a.t.x * u,
        r = Math.atan2(a.t.x, a.t.z),
        A9 = assise(vil, sol, x, z, r, w, d),
        y = A9.y,
        M = (px, py, pz, q = 0) => T(x, y, z, 0, r, 0).multiply(T(px, py, pz, 0, 0, q)),
        sh = ['shut', 'shut2', 'shut3'][hi++ % 3];
      box(vil, 'wallx', w, h, d, M(0, h / 2, 0), 0.04);
      const sl = w / 2 + 0.5,
        an = 0.62;
      for (const k of [-1, 1])
        box(vil, 'tile', sl / Math.cos(an) + 0.15, 0.16, d + 0.8, M((k * sl) / 2, h + (sl * Math.tan(an)) / 2 - 0.16, 0, -k * an), 0.03);
      const q = new THREE.Shape();
      q.moveTo(-w / 2, 0);
      q.lineTo(w / 2, 0);
      q.lineTo(0, (w / 2) * Math.tan(an));
      World.put(
        vil,
        'wallx',
        new THREE.ExtrudeGeometry(q, { depth: d - 0.06, bevelEnabled: false }).translate(0, 0, -d / 2 + 0.03),
        M(0, h - 0.02, 0),
      );
      const f = u > 0 ? -1 : 1;
      for (let i = 0; i < Math.floor(d / 2.4); i++)
        for (let j = 0; j < Math.floor(h / 2.5); j++) {
          const zz = -d / 2 + 1.3 + i * 2.4;
          if (role && !j && i == 1) continue;
          const door = !j && i == Math.floor(d / 4.8);
          if (door && !role) {
            A9.porte(f, zz);
            box(vil, sh, 0.1, 2.1, 0.95, M((f * w) / 2, 1.1, zz), 0.02);
            continue;
          }
          box(vil, 'win', 0.08, 1.2, 0.85, M((f * w) / 2, 1.5 + j * 2.5, zz), 0.02);
          box(vil, 'white', 0.1, 0.08, 1.0, M((f * w) / 2, 0.87 + j * 2.5, zz), 0.01);
          for (const e of [-0.64, 0.64]) box(vil, sh, 0.1, 1.25, 0.38, M(f * (w / 2 + 0.03), 1.5 + j * 2.5, zz + e), 0.02);
          if (j)
            for (let n = 0; n < 4; n++)
              ball(
                vil,
                n % 2 ? 'red' : 'shut3',
                ...V(f * (w / 2 + 0.16), 0.98 + j * 2.5, zz - 0.33 + n * 0.22)
                  .applyMatrix4(M(0, 0, 0))
                  .toArray(),
                0.11,
                0.1,
                0.11,
              );
        }
      for (const e of [-1, 1])
        for (let j = 0; j < Math.floor(h / 2.5); j++)
          for (const g of w > 6.5 ? [-1.7, 1.7] : [0]) {
            box(vil, 'win', 0.85, 1.2, 0.08, M(g, 1.5 + j * 2.5, (e * d) / 2), 0.02);
            for (const o of [-0.64, 0.64]) box(vil, sh, 0.38, 1.25, 0.1, M(g + o, 1.5 + j * 2.5, e * (d / 2 + 0.03)), 0.02);
          }
      if (role) {
        A9.porte(f, 0, 3.1, 1);
        box(vil, 'body', 0.12, 2.6, 3, M((f * w) / 2, 1.3, 0), 0.03);
        box(vil, 'white', 0.06, 0.5, 2.6, M(f * (w / 2 + 0.05), 2.9, 0), 0.01);
      }
      box(vil, 'wallx', 0.6, 1.3, 0.6, M(w * 0.22, h + w * 0.32, d * 0.25), 0.03);
    };
    const q = HW - 3,
      HS = TH.dr
        ? [
            [6, 10, 8, 10, 3, 1],
            [48, -11, 7, 11, 5],
            [L - 44, 11, 7, 12, 3],
          ]
        : name == 'col'
          ? [
              [6, 10, 8, 10, 3, 1],
              [52, -11, 8, 13, 5],
              [84, 12, 7, 10, 5],
              [L - 45, 12, 7, 12, 5],
              [L - 88, -12, 8, 9, 3],
              [900, 14, 8, 12, 5],
              [1500, -14, 9, 14, 4],
              [1540, 14, 7, 10, 3],
              [2100, 13, 8, 11, 5],
            ]
          : [
              [6, 10, 8, 10, 3, 1],
              [45, -11, 7, 11, 5],
              [72, 11, 7, 9, 5],
              [100, -10.5, 6, 12, 5],
              [L - 40, 11, 7, 12, 5],
              [L - 72, -11, 8, 9, 3],
              [640, 13, 7, 14, 5],
              [675, -13, 7, 9, 5],
              [1010, -14, 9, 16, 4],
            ];
    if (!pi) for (const [s, u, w, d, h, r] of HS) house(s, u + Math.sign(u) * q, w, d, h, r);
    if (!pi) {
      const a = at(name == 'col' ? 1520 : 660),
        x = a.p.x - a.t.z * 30,
        z = a.p.z + a.t.x * 30,
        y = assise(vil, sol, x, z + 1.75, 0, 6, 17.5, 3).y;
      box(vil, 'wallx', 6, 6, 14, T(x, y + 3, z), 0.05);
      for (const k of [-1, 1]) box(vil, 'tile', 4.6, 0.2, 14.6, T(x + k * 1.7, y + 7.2, z, 0, 0, -k * 0.72), 0.03);
      box(vil, 'wallx', 4, 13, 4, T(x, y + 6.5, z + 8.5), 0.05);
      World.put(vil, 'tile', new THREE.ConeGeometry(3.1, 6, 4).rotateY(PI / 4), T(x, y + 16, z + 8.5));
    }
    // plaine : un moulin près de la grande ligne droite
    if (name == 'plaine') {
      const a = at(330),
        x = a.p.x - a.t.z * 34,
        z = a.p.z + a.t.x * 34,
        y = sol(x, z) - 0.4;
      cyl(vil, 'wallx', 3.1, 10, T(x, y + 5, z), 2.2, 22);
      World.put(vil, 'tile', new THREE.ConeGeometry(2.7, 2.8, 22), T(x, y + 11.4, z));
      const r = Math.atan2(-a.t.z, a.t.x) + Math.PI,
        c = T(x, y + 9.6, z, 0, r, 0);
      for (let i = 0; i < 4; i++) {
        const m = c.clone().multiply(T(0, 0, -2.9, 0, 0, (i * Math.PI) / 2 + 0.4));
        box(vil, 'shut2', 0.16, 6.4, 0.12, m.clone().multiply(T(0, 3.2, 0)), 0.02);
        for (let j = 0; j < 9; j++) box(vil, 'shut2', 1.1, 0.08, 0.05, m.clone().multiply(T(0.5, 1.2 + j * 0.6, 0)), 0.01);
        box(vil, 'white', 1, 5, 0.02, m.clone().multiply(T(0.52, 3.7, 0.04)), 0.01);
      }
      box(vil, 'shut2', 1.1, 2.1, 0.12, c.clone().multiply(T(0, -8.6, -3.05)), 0.02);
    }
    // ligne de départ, banderole pour les courses
    const px9 = pi && piste(name, { terre, scene, at, pts, tan, cur, N, ds, L, HW, strip, vil, field });
    bake(vil);
    const ban = grp(scene);
    {
      const a = at(12),
        M = T(a.p.x, a.p.y, a.p.z, 0, Math.atan2(a.t.x, a.t.z), 0),
        P2 = (x, y, z) => V(x, y, z).applyMatrix4(M);
      for (const x of [-HW - 0.5, HW + 0.5]) bar(ban, 'white', P2(x, -0.3, 0), P2(x, 6.9, 0), 0.09);
      mats.flag ??= std({ color: 0xc8321f, roughness: 0.7 });
      box(ban, 'flag', HW * 2 + 1, 0.8, 0.06, M.clone().multiply(T(0, 6.4, 0)), 0.01);
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 2; j++)
          box(ban, (i + j) % 2 ? 'white' : 'dark', HW / 8, 0.02, 0.5, M.clone().multiply(T(-HW + ((i + 0.5) * HW) / 8, 0.085, j * 0.5)), 0.002);
      for (let i = 0; i < 26; i++) {
        const sx = i % 2 ? -1 : 1,
          x = sx * (HW + 1.6 + rnd() * 1.4),
          z = -9 + i * 0.75;
        World.person(
          ban,
          M.clone().multiply(T(x, -0.1 - (Math.abs(x) - HW - 0.6) / 4.4, z, 0, sx > 0 ? Math.PI + (rnd() - 0.5) : rnd() - 0.5, 0)),
          i,
          { lo: 1 },
        );
      }
      bake(ban);
      ban.traverse((m) => {
        if (m.isMesh) m.castShadow = false;
      });
      /* pas d'ombre pour la foule */ ban.visible = false;
    }
    const sun = World.light(scene, 24, 1024);
    sun.color.set(0xffe4bd);
    sun.intensity = 3.5;
    const hemi = new THREE.HemisphereLight(0xc6ddf0, 0x8a8450, 1.7);
    scene.add(hemi);
    return (cache[name] = { name, scene, sun, hemi, L, at, HW, sky, ban, field, sol, pi: px9, terre });
  }
  /* fumée, poussière : petites bouffées qui grossissent et s'effacent */
  /* pose un bâtiment sur un sol en pente : le plancher suit le point haut, un soubassement de pierre descend jusqu'au point bas, des marches rattrapent la porte */
  function assise(G, sol, x, z, a, w, d, haut = 2.4) {
    mats.socle ??= land(
      std({
        color: 0xffffff,
        roughness: 1,
        map: px(
          128,
          (i, X, Y) => {
            const r = Y >> 5,
              u = (X + r * 23) % 128,
              c = u % 43,
              j = Y % 32 < 3 || c < 3 ? 0.58 : 1,
              k = j * (0.8 + ((r * 7 + ((u / 43) | 0) * 5) % 6) * 0.05) * (0.8 + N2[i] * 0.4);
            return [150 * k, 142 * k, 126 * k];
          },
          0.8,
        ),
      }),
      'h',
    );
    const c = Math.cos(a),
      s = Math.sin(a),
      at = (u, v) => sol(x + u * c + v * s, z - u * s + v * c);
    let hi = -1e9,
      lo = 1e9;
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++) {
        const y = at((i / 4) * (w + 0.4), (j / 4) * (d + 0.4));
        hi = Math.max(hi, y);
        lo = Math.min(lo, y);
      }
    const y = Math.min(hi + 0.08, lo + haut),
      b = y - lo + 0.7;
    box(G, 'socle', w + 0.3, b, d + 0.3, T(x, y - b / 2 + 0.02, z, 0, a, 0), 0.03);
    return {
      y,
      lo,
      hi,
      porte(f, v, l = 1.3, ramp = 0) {
        const g = y - at(f * (w / 2 + 0.5), v);
        if (g < 0.16) return;
        const n = Math.min(12, Math.ceil(g / 0.21)),
          M = (u, h, q) => T(x, y, z, 0, a, 0).multiply(T(u, h, q));
        if (ramp) {
          box(
            G,
            'socle',
            1.1 + g * 2.2,
            0.16,
            l,
            T(x, y, z, 0, a, 0).multiply(T(f * (w / 2 + 0.1 + g * 1.1), -g / 2 - 0.06, v, 0, 0, -f * Math.atan2(g, 1.1 + g * 2.2))),
            0.02,
          );
          return;
        }
        for (let i = 0; i < n; i++) {
          const h = ((n - i) * g) / n;
          box(G, 'socle', 0.34, h + 0.5, l, M(f * (w / 2 + 0.28 + i * 0.32), h - g - (h + 0.5) / 2 + 0.02 - (g / n) * 0, v), 0.01);
        }
      },
    };
  }
  function smoke(scene) {
    const n = 90,
      g = new THREE.BufferGeometry(),
      P = new Float32Array(n * 3),
      A = new Float32Array(n * 2),
      C = new Float32Array(n * 3),
      q = Array.from({ length: n }, () => ({ l: 0, m: 1, v: V(0, 0, 0), s: 1 }));
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('a', new THREE.BufferAttribute(A, 2));
    g.setAttribute('c', new THREE.BufferAttribute(C, 3));
    const m = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { h: { value: 800 }, nt: { value: World.NT } },
        vertexShader:
          'attribute vec2 a;attribute vec3 c;varying float o;varying vec3 k;varying float r;uniform float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=a.x*h/-p.z;o=a.y*(1.-.92*smoothstep(.08,.3,a.x/-p.z));k=c;r=a.x*7.;}',
        fragmentShader:
          'varying float o;varying vec3 k;varying float r;uniform sampler2D nt;void main(){vec2 u=gl_PointCoord-.5;float d=length(u)*2.;float n=texture2D(nt,gl_PointCoord*.35+r).g;gl_FragColor=vec4(pow(k,vec3(2.2)),o*smoothstep(1.,.25,d+(n-.5)*.9));\n#include <colorspace_fragment>\n}',
      }),
    );
    m.frustumCulled = false;
    scene.add(m);
    let i = 0;
    return {
      m,
      emit(p, v, col, s, l, o) {
        const e = q[i];
        P.set([p.x, p.y, p.z], i * 3);
        C.set(col, i * 3);
        e.v.copy(v);
        e.l = e.m = l;
        e.s = s;
        e.o = o;
        i = (i + 1) % n;
      },
      tick(dt, hh) {
        m.material.uniforms.h.value = hh;
        for (let j = 0; j < n; j++) {
          const e = q[j];
          if (e.l <= 0) {
            A[j * 2 + 1] = 0;
            continue;
          }
          e.l -= dt;
          const t = 1 - e.l / e.m;
          P[j * 3] += e.v.x * dt;
          P[j * 3 + 1] += (e.v.y + 0.25) * dt;
          P[j * 3 + 2] += e.v.z * dt;
          e.v.multiplyScalar(1 - dt * 1.6);
          A[j * 2] = e.s * (0.35 + t * 1.5);
          A[j * 2 + 1] = Math.max(0, e.o * (1 - t) * Math.min(1, t * 9));
        }
        g.attributes.position.needsUpdate = g.attributes.a.needsUpdate = g.attributes.c.needsUpdate = true;
      },
    };
  }
  return {
    libere,
    assise,
    tree,
    scatter,
    lod,
    poisson,
    LU,
    land,
    env: bothEnv,
    setEnv,
    ambience,
    rain,
    wetM,
    get,
    trace,
    circuit,
    has: (n, t) => !!(t ? TRC[n] : cache[n]),
    smoke,
    mkSky,
    crown,
    tuft,
    nz,
    village: 0,
  };
})();
