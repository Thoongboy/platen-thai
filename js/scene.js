/* Platen Thai — Smooth Sculpted Vintage Portable 3D Typewriter
   Modeled after classic 1920s Underwood Standard Portable silhouette:
   - Continuous tubular rounded cast-iron frame (zero hard boxy edges)
   - Twin domed cylindrical ribbon spool drums with rolled fillets
   - Open basket showcasing machined semicircular segment plate & 42 gleaming steel typebars
   - Ivory glass-rimmed round nickel-bezel keycaps (EN + Thai Kedmanee)
   - Fitted leather carrying-case tray with front metal latch on warm quarter-sawn oak
   - Moody chiaroscuro studio lighting with calibrated PMREM reflections
   Three.js r147 UMD — zero external textures/HDRIs, works offline & file:// */
(function (global) {
  'use strict';

  const Thai = global.ThaiEngine;

  const COLORWAYS = {
    black: {
      name: 'Piano Black',
      body: 0x050507,
      bodyDark: 0x040405,
      bodyInner: 0x030304,
      felt: 0x181312,
      accent: 0xd0a858, // antique gold lettering / crest
      nickel: 0xc5cad0, // warm vintage brushed nickel
      keycapBg: '#dfd3b6', // warm aged ivory cream!
      keycapFg: '#191613',
      keycapTh: '#581f17', // rich sepia-crimson Thai glyph
      keycapRing: '#807462',
      badgeBg: '#050507',
      badgeFg: '#d8b468',
      swatch: 'linear-gradient(135deg, #27272b, #08080a)'
    },
    green: {
      name: 'Hunter Green',
      body: 0x112821,
      bodyDark: 0x0a1914,
      bodyInner: 0x07120e,
      felt: 0x561616,
      accent: 0xcda558,
      nickel: 0xc9ced4,
      keycapBg: '#ece2ca',
      keycapFg: '#181a18',
      keycapTh: '#1e4a38',
      keycapRing: '#877d6b',
      badgeBg: '#10241e',
      badgeFg: '#e0bd72',
      swatch: 'linear-gradient(135deg, #244a3d, #0d1f19)'
    },
    oxblood: {
      name: 'Oxblood',
      body: 0x361013,
      bodyDark: 0x20090b,
      bodyInner: 0x140506,
      felt: 0x1f1411,
      accent: 0xd4ac62,
      nickel: 0xc8ccd2,
      keycapBg: '#eee3cb',
      keycapFg: '#1b1414',
      keycapTh: '#6b1d1c',
      keycapRing: '#8c7e6d',
      badgeBg: '#2e0d10',
      badgeFg: '#e7c37c',
      swatch: 'linear-gradient(135deg, #5e1d20, #230a0c)'
    },
    navy: {
      name: 'Midnight Navy',
      body: 0x111d33,
      bodyDark: 0x0a1220,
      bodyInner: 0x070c16,
      felt: 0x4d1619,
      accent: 0xc9cfd6,
      nickel: 0xcfd5dc,
      keycapBg: '#eae3d1',
      keycapFg: '#151b26',
      keycapTh: '#1b3561',
      keycapRing: '#828791',
      badgeBg: '#101b2f',
      badgeFg: '#d6dce6',
      swatch: 'linear-gradient(135deg, #22385e, #0b1424)'
    },
    ivory: {
      name: 'Vintage Ivory',
      body: 0xc8bba2,
      bodyDark: 0xa29377,
      bodyInner: 0x5c503e,
      felt: 0x5c1a18,
      accent: 0x8f6e38,
      nickel: 0xc9ccd0,
      keycapBg: '#241d17',
      keycapFg: '#f2e6cf',
      keycapTh: '#e6bc74',
      keycapRing: '#5c4d3e',
      badgeBg: '#241d17',
      badgeFg: '#e8c47e',
      swatch: 'linear-gradient(135deg, #dfd3bc, #a69578)'
    },
    teal: {
      name: 'Retro Teal',
      body: 0x17444a,
      bodyDark: 0x0e2a2e,
      bodyInner: 0x091c1f,
      felt: 0x5a1d1c,
      accent: 0xd4b26a,
      nickel: 0xd2d7dc,
      keycapBg: '#ede4d0',
      keycapFg: '#152527',
      keycapTh: '#164d52',
      keycapRing: '#7c8a88',
      badgeBg: '#11353a',
      badgeFg: '#ebd08a',
      swatch: 'linear-gradient(135deg, #276870, #103034)'
    },
    copper: {
      name: 'Burnt Copper',
      body: 0x4f2617,
      bodyDark: 0x2f150c,
      bodyInner: 0x1d0d07,
      felt: 0x221712,
      accent: 0xdba963,
      nickel: 0xd0c6b8,
      keycapBg: '#f0e4ce',
      keycapFg: '#241610',
      keycapTh: '#753318',
      keycapRing: '#8f7b65',
      badgeBg: '#3e1d11',
      badgeFg: '#f0c784',
      swatch: 'linear-gradient(135deg, #7c3c24, #33160c)'
    },
    sage: {
      name: 'Olive Sage',
      body: 0x313c2a,
      bodyDark: 0x1e261a,
      bodyInner: 0x131910,
      felt: 0x4d201c,
      accent: 0xcab06a,
      nickel: 0xcad0c8,
      keycapBg: '#ede6d3',
      keycapFg: '#1e241b',
      keycapTh: '#3d4f2e',
      keycapRing: '#7d806f',
      badgeBg: '#273022',
      badgeFg: '#e2ca82',
      swatch: 'linear-gradient(135deg, #4b5c40, #20291b)'
    }
  };

  const CAMERA_PRESETS = {
    write: {
      pos: { x: 0.0, y: 4.55, z: 5.15 },
      target: { x: 0.0, y: 2.02, z: -0.78 },
      fov: 35
    },
    overview: {
      pos: { x: 5.5, y: 6.15, z: 9.85 },
      target: { x: 0.45, y: 1.42, z: -0.15 },
      fov: 35
    },
    paper: {
      pos: { x: 0.0, y: 3.85, z: 3.05 },
      target: { x: 0.0, y: 2.86, z: -1.32 },
      fov: 36
    },
    side: {
      pos: { x: -5.4, y: 2.7, z: -0.95 },
      target: { x: -0.8, y: 2.1, z: -1.2 },
      fov: 36
    }
  };

  class TypewriterScene {
    constructor(canvas, paper, opts = {}) {
      this.canvas = canvas;
      this.paper = paper;
      this.colorwayKey = opts.colorway || 'black';
      this.onKeyClick = opts.onKeyClick || null;

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      // Moody chiaroscuro exposure (deep piano black, silky amber oak, crisp silver highlights!)
      this.renderer.toneMappingExposure = 0.80;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x090604);
      this.scene.fog = new THREE.FogExp2(0x0b0705, 0.028);

      // Calibrated dark-studio PMREM environment with tight crisp specular strips
      this._initEnvironmentMap();

      const p = CAMERA_PRESETS.write;
      this.camera = new THREE.PerspectiveCamera(p.fov, window.innerWidth / window.innerHeight, 0.1, 80);

      this.camPreset = 'write';
      this.camTarget = new THREE.Vector3(p.target.x, p.target.y, p.target.z);
      this.camDesiredTarget = this.camTarget.clone();
      this.camOffset = new THREE.Vector3(p.pos.x - p.target.x, p.pos.y - p.target.y, p.pos.z - p.target.z);
      this.camSpherical = new THREE.Spherical().setFromVector3(this.camOffset);
      this.camDesiredSpherical = this.camSpherical.clone();

      // Mechanical geometry constants (exact alignment with paper UV & cylinder equator!)
      this.paperW = 4.45;
      this.paperH = this.paperW * (this.paper.height / this.paper.width);
      this.platenRadius = 0.41;
      this.platenCenterY = 1.98;
      this.platenCenterZ = -1.26;
      this.strikeY = this.platenCenterY; // exact front equator of platen cylinder = 1.98!
      this.strikeZ = this.platenCenterZ + this.platenRadius; // exact front tangent = -0.85

      // Camera movement mode + WASD state
      this.moveMode = false;
      this._pressedKeys = new Set();
      this.strikeHoldTimer = 0;

      // Multi-phase physical carriage return animation state
      this.returnAnim = null;
      this._returnCallbacks = [];

      // Animation state
      this.carriageX = 0;
      this.carriageTargetX = 0;
      this.paperFeedV = 0;
      this.paperTargetFeedV = 0;
      this.platenAngle = 0;
      this.spoolAngle = 0;
      this.ribbonLift = 0;
      this.leverSwing = 0;
      this.bodyRecoil = 0;
      this.inkColor = 'black';

      this.keyMeshes = new Map();
      this.keyPickables = [];
      this.typebars = [];
      this.enamelMaterials = [];
      this.enamelDarkMaterials = [];
      this.enamelInnerMaterials = [];
      this.feltMaterials = [];
      this.accentMaterials = [];

      // Reusable procedural textures
      this._enamelRoughTex = this._makeLacquerMicroTexture();
      this._brushedMetalTex = this._makeBrushedMetalTexture();
      this._knurlBumpTex = this._makeKnurlBumpTexture();
      this._leatherTex = this._makeLeatherTextures();

      this._initBackdropDome();
      this._initLights();
      this._initDesk();
      this._initCaseTray();
      this._initBody();
      this._initSegmentPlate();
      this._initSpoolsAndRibbon();
      this._initTypebars();
      this._initCarriageAndPaper();
      this._initKeyboard();
      this._initInteraction();

      this.paper.onTextureUpdate = () => {
        if (this.paperTex) this.paperTex.needsUpdate = true;
      };

      this.syncCarriageImmediate();
      this.lastTime = performance.now();
      this._rafId = null;
      this._loop = this._loop.bind(this);
      this._loop(this.lastTime);

      this._onResize = this._onResize.bind(this);
      window.addEventListener('resize', this._onResize);
    }

    /**
     * Dark studio PMREM with tight crisp reflection strips!
     * Crucial for authentic glossy black piano lacquer: wide bright softboxes
     * wash black enamel into flat milky grey; narrow crisp warm/cool strips
     * paint razor-sharp liquid-glass edge ribbons just like the ref photos!
     */
    _initEnvironmentMap() {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      pmrem.compileEquirectangularShader();

      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x050302);

      const addStrip = (color, intensity, pos, scale, rot) => {
        const geo = new THREE.PlaneGeometry(1, 1);
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(intensity),
          side: THREE.DoubleSide
        });
        const m = new THREE.Mesh(geo, mat);
        m.position.set(pos[0], pos[1], pos[2]);
        m.scale.set(scale[0], scale[1], 1);
        if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
        envScene.add(m);
      };

      // Primary warm tungsten key strip (right-upper — gleaming golden ribbon on spool drums & rails!)
      addStrip(0xffd89e, 3.8, [7.6, 6.4, 3.4], [1.8, 4.8], [0.35, -0.95, 0]);
      // Narrow overhead bar (liquid glass rim highlight on platen & drum curves!)
      addStrip(0xffefd6, 2.4, [0.2, 9.0, 1.0], [8.5, 0.95], [Math.PI / 2, 0, 0]);
      // Subtle cool slate rim strip (left-rear — defines silhouette cleanly against black backdrop!)
      addStrip(0xaac6eb, 2.1, [-8.0, 4.8, -2.6], [2.0, 5.2], [0.1, 1.15, 0]);
      // Low subtle warm reflection bar for nickel keycap bezels
      addStrip(0xffdfae, 0.72, [0, 2.0, 9.6], [5.4, 1.0], [0, Math.PI, 0]);
      // Deep amber oak tabletop bounce below
      addStrip(0x3a1e08, 0.45, [0, -4.5, 0], [16, 16], [-Math.PI / 2, 0, 0]);

      const rt = pmrem.fromScene(envScene, 0.024);
      this.scene.environment = rt.texture;
      this._envRT = rt;
      pmrem.dispose();
    }

    /** Deep dark espresso/black vignette studio backdrop (matches Ref Image 2!) */
    _initBackdropDome() {
      const geo = new THREE.SphereGeometry(38, 32, 20);
      const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color(0x050403) },
          uMid: { value: new THREE.Color(0x0e0906) },
          uGlow: { value: new THREE.Color(0x2b180b) },
          uGlowDir: { value: new THREE.Vector3(0.45, 0.30, -0.84).normalize() }
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uTop;
          uniform vec3 uMid;
          uniform vec3 uGlow;
          uniform vec3 uGlowDir;
          varying vec3 vDir;
          void main() {
            float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 col = mix(uMid, uTop, smoothstep(0.42, 0.95, h));
            float glow = pow(max(dot(vDir, uGlowDir), 0.0), 4.5);
            col += uGlow * glow * 0.42;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      this.scene.add(new THREE.Mesh(geo, mat));
    }

    /** Moody warm museum chiaroscuro lighting (low fill, sculpted highlights, zero washout!) */
    _initLights() {
      // Low warm-dark bounce so piano black stays deep & velvety
      const hemi = new THREE.HemisphereLight(0xf0d2aa, 0x160c05, 0.16);
      this.scene.add(hemi);

      // Primary warm tungsten desk-lamp key light from upper-right-front
      const key = new THREE.DirectionalLight(0xffd599, 1.05);
      key.position.set(5.4, 7.2, 4.2);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.camera.near = 2;
      key.shadow.camera.far = 20;
      key.shadow.camera.left = -5.8;
      key.shadow.camera.right = 5.8;
      key.shadow.camera.top = 5.8;
      key.shadow.camera.bottom = -5.8;
      key.shadow.bias = -0.0003;
      key.shadow.normalBias = 0.02;
      this.scene.add(key);

      // Focused warm grazing spot bringing out the brushed-nickel segment plate & silver slugs!
      const basketSpot = new THREE.SpotLight(0xffd190, 0.92, 16, Math.PI * 0.22, 0.78, 1.8);
      basketSpot.position.set(2.4, 5.4, 2.8);
      basketSpot.target.position.set(0.0, 1.42, -0.32);
      this.scene.add(basketSpot);
      this.scene.add(basketSpot.target);

      // Cool subtle rim light delineating left spool drum & curved S-bend return lever
      const rim = new THREE.DirectionalLight(0xaac4e6, 0.46);
      rim.position.set(-5.8, 4.6, -4.0);
      this.scene.add(rim);

      // Restrained front low fill strictly to keep keycap legends & Thai text legible
      const readFill = new THREE.PointLight(0xffe2be, 0.22, 10);
      readFill.position.set(-0.4, 3.4, 3.5);
      this.scene.add(readFill);
    }

    /** Subtle glossy antique lacquer micro-roughness texture (tiny hand-buffed sheen variation) */
    _makeLacquerMicroTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#282828';
      ctx.fillRect(0, 0, 256, 256);
      let s = 7331;
      for (let i = 0; i < 4500; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const x = s & 255;
        const y = (s >>> 8) & 255;
        const v = 24 + ((s >>> 16) & 30);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 3);
      return tex;
    }

    /** Fine directional satin brushed-nickel grain */
    _makeBrushedMetalTexture() {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y++) {
        const v = 108 + Math.floor(Math.random() * 40);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, 256, 1);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      return tex;
    }

    /** Fine knurling bump ridges for platen knobs */
    _makeKnurlBumpTexture() {
      const c = document.createElement('canvas');
      c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#505050';
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = '#e0e0e0';
      for (let y = 0; y < 128; y += 5) {
        ctx.fillRect(0, y, 128, 2.5);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 4);
      return tex;
    }

    /** Vintage pebbled leatherette case textures (color + bump) */
    _makeLeatherTextures() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#181817';
      ctx.fillRect(0, 0, 512, 512);

      const b = document.createElement('canvas');
      b.width = 512; b.height = 512;
      const bCtx = b.getContext('2d');
      bCtx.fillStyle = '#606060';
      bCtx.fillRect(0, 0, 512, 512);

      let s = 31415;
      const rand = () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 4294967296;
      };
      for (let i = 0; i < 14000; i++) {
        const x = rand() * 512;
        const y = rand() * 512;
        const r = 1.0 + rand() * 2.2;
        const tone = 16 + Math.floor(rand() * 18);
        ctx.fillStyle = `rgb(${tone},${tone},${tone - 1})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        const bv = 70 + Math.floor(rand() * 130);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.beginPath(); bCtx.arc(x, y, r, 0, Math.PI * 2); bCtx.fill();
      }

      const map = new THREE.CanvasTexture(c);
      map.encoding = THREE.sRGBEncoding;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(3, 3);
      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.repeat.set(3, 3);
      return { map, bumpMap };
    }

    /** Golden Quarter-Sawn Tiger Oak tabletop texture (matching Ref Image 2!) */
    _makeQuarterSawnOakTextures() {
      const w = 1024, h = 1024;
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');

      const b = document.createElement('canvas');
      b.width = w; b.height = h;
      const bCtx = b.getContext('2d');

      ctx.fillStyle = '#6c3e14';
      ctx.fillRect(0, 0, w, h);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, w, h);

      let s = 481516;
      const rand = () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 4294967296;
      };

      // Warm golden-amber quarter-sawn oak grain stripes
      for (let y = 0; y < h; y += 2) {
        const wave = Math.sin(y * 0.018) * 18 + Math.sin(y * 0.005) * 32;
        const streak = Math.sin((y + wave) * 0.095) * 0.5 + 0.5;
        const shade = 0.72 + streak * 0.42 + (rand() - 0.5) * 0.07;

        const r = Math.min(255, Math.floor(132 * shade));
        const g = Math.min(255, Math.floor(78 * shade));
        const bl = Math.min(255, Math.floor(26 * shade));
        ctx.fillStyle = `rgb(${r},${g},${bl})`;
        ctx.fillRect(0, y, w, 2);

        const bv = Math.min(255, Math.max(0, Math.floor(110 + streak * 40)));
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(0, y, w, 2);
      }

      // Signature golden medullary ray flecks ("tiger oak" shimmer from Ref Image 2!)
      for (let i = 0; i < 650; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const fw = 12 + rand() * 38;
        const fh = 2.5 + rand() * 7;
        ctx.fillStyle = `rgba(182, 122, 52, ${0.12 + rand() * 0.16})`;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rand() - 0.5) * 0.35);
        ctx.beginPath();
        ctx.ellipse(0, 0, fw * 0.5, fh * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Fine dark wood pores (subtle silky satin grain, no harsh horizontal dashes!)
      ctx.fillStyle = 'rgba(42, 20, 6, 0.22)';
      bCtx.fillStyle = '#686868';
      for (let i = 0; i < 2800; i++) {
        const px = rand() * w;
        const py = rand() * h;
        const len = 14 + rand() * 44;
        ctx.fillRect(px, py, len, 1.0);
        bCtx.fillRect(px, py, len, 1.0);
      }

      const map = new THREE.CanvasTexture(c);
      map.encoding = THREE.sRGBEncoding;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(1.6, 1.6);

      const bumpMap = new THREE.CanvasTexture(b);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.repeat.set(1.6, 1.6);
      return { map, bumpMap };
    }

    _initDesk() {
      const oak = this._makeQuarterSawnOakTextures();
      const deskGeo = new THREE.PlaneGeometry(34, 34);
      const deskMat = new THREE.MeshStandardMaterial({
        map: oak.map,
        bumpMap: oak.bumpMap,
        bumpScale: 0.008,
        roughness: 0.58,
        metalness: 0.03
      });
      const desk = new THREE.Mesh(deskGeo, deskMat);
      desk.rotation.x = -Math.PI / 2;
      desk.receiveShadow = true;
      this.scene.add(desk);
    }

    /** Fitted vintage black leather carrying-case base tray with front metal latch (both ref images!) */
    _initCaseTray() {
      const trayGroup = new THREE.Group();
      this.scene.add(trayGroup);

      const leatherMat = new THREE.MeshStandardMaterial({
        map: this._leatherTex.map,
        bumpMap: this._leatherTex.bumpMap,
        bumpScale: 0.026,
        roughness: 0.78,
        metalness: 0.05
      });
      const trayInnerMat = new THREE.MeshStandardMaterial({
        color: 0x0d0d0c,
        roughness: 0.94,
        metalness: 0.02
      });
      const wornEdgeMat = new THREE.MeshStandardMaterial({
        color: 0x2e2a23,
        roughness: 0.85,
        metalness: 0.08
      });
      const latchMat = new THREE.MeshStandardMaterial({
        color: 0xbec3c9,
        metalness: 0.9,
        roughness: 0.28,
        bumpMap: this._brushedMetalTex,
        bumpScale: 0.005
      });

      const tw = 6.32;
      const td = 5.42;
      const wallH = 0.34;
      const wallT = 0.16;
      const trayCenterZ = 0.22;

      // Solid leather tray bottom slab
      const floor = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.12, td), leatherMat);
      floor.position.set(0, 0.06, trayCenterZ);
      floor.castShadow = true;
      floor.receiveShadow = true;
      trayGroup.add(floor);

      // Matte felt inner lining visible right between open typewriter key levers!
      const innerPad = new THREE.Mesh(new THREE.PlaneGeometry(tw - wallT * 2.2, td - wallT * 2.2), trayInnerMat);
      innerPad.rotation.x = -Math.PI / 2;
      innerPad.position.set(0, 0.125, trayCenterZ);
      innerPad.receiveShadow = true;
      trayGroup.add(innerPad);

      // Smooth rounded perimeter tray rim rails
      const addWall = (w, d, x, z) => {
        const s = this._roundedRectShape(w, d, 0.05);
        const geo = new THREE.ExtrudeGeometry(s, {
          depth: wallH - 0.04,
          bevelEnabled: true,
          bevelThickness: 0.025,
          bevelSize: 0.02,
          bevelSegments: 3
        });
        geo.rotateX(Math.PI / 2);
        const m = new THREE.Mesh(geo, leatherMat);
        m.position.set(x, wallH - 0.02, z);
        m.castShadow = true;
        m.receiveShadow = true;
        trayGroup.add(m);
      };

      addWall(tw, wallT, 0, trayCenterZ + td * 0.5 - wallT * 0.5); // front
      addWall(tw, wallT, 0, trayCenterZ - td * 0.5 + wallT * 0.5); // rear
      addWall(wallT, td - wallT, -tw * 0.5 + wallT * 0.5, trayCenterZ); // left
      addWall(wallT, td - wallT, tw * 0.5 - wallT * 0.5, trayCenterZ); // right

      // Subtle worn vintage top edge strip on front rim
      const wear = new THREE.Mesh(new THREE.BoxGeometry(tw - 0.16, 0.012, 0.03), wornEdgeMat);
      wear.position.set(0, wallH + 0.008, trayCenterZ + td * 0.5 - wallT * 0.5);
      trayGroup.add(wear);

      // Signature front metal clasp latch + protruding pin button!
      const frontZ = trayCenterZ + td * 0.5 + 0.015;
      const latchPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.30, 0.06), latchMat);
      latchPlate.position.set(0, 0.21, frontZ);
      latchPlate.castShadow = true;
      trayGroup.add(latchPlate);

      const latchLip = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.055, 0.09), latchMat);
      latchLip.position.set(0, 0.35, frontZ - 0.015);
      trayGroup.add(latchLip);

      const latchPin = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.12, 16), latchMat);
      latchPin.rotation.x = Math.PI / 2;
      latchPin.position.set(0, 0.21, frontZ + 0.055);
      trayGroup.add(latchPin);

      const latchCap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.035, 16), latchMat);
      latchCap.rotation.x = Math.PI / 2;
      latchCap.position.set(0, 0.21, frontZ + 0.115);
      trayGroup.add(latchCap);
    }

    _createEnamelMat(colorHex) {
      const m = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.12,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.038,
        roughnessMap: this._enamelRoughTex
      });
      this.enamelMaterials.push(m);
      return m;
    }

    _createDarkEnamelMat(colorHex) {
      const m = new THREE.MeshPhysicalMaterial({
        color: colorHex,
        roughness: 0.16,
        metalness: 0.10,
        clearcoat: 0.96,
        clearcoatRoughness: 0.055,
        roughnessMap: this._enamelRoughTex
      });
      this.enamelDarkMaterials.push(m);
      return m;
    }

    _createInnerMat(colorHex) {
      const m = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.80,
        metalness: 0.14
      });
      this.enamelInnerMaterials.push(m);
      return m;
    }

    _createFeltMat(colorHex) {
      const m = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.96, metalness: 0.0 });
      this.feltMaterials.push(m);
      return m;
    }

    _createAccentMat(colorHex) {
      const m = new THREE.MeshStandardMaterial({
        color: colorHex,
        metalness: 0.88,
        roughness: 0.22,
        bumpMap: this._brushedMetalTex,
        bumpScale: 0.003
      });
      this.accentMaterials.push(m);
      return m;
    }

    _roundedRectShape(w, h, r) {
      const s = new THREE.Shape();
      const hw = w * 0.5, hh = h * 0.5;
      s.moveTo(-hw + r, -hh);
      s.lineTo(hw - r, -hh);
      s.quadraticCurveTo(hw, -hh, hw, -hh + r);
      s.lineTo(hw, hh - r);
      s.quadraticCurveTo(hw, hh, hw - r, hh);
      s.lineTo(-hw + r, hh);
      s.quadraticCurveTo(-hw, hh, -hw, hh - r);
      s.lineTo(-hw, -hh + r);
      s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      return s;
    }

    /** Gold serif decal on front tubular rail: "PLATEN THAI STANDARD PORTABLE" */
    _makeFrontRailDecalTexture(cw) {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 96;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 1024, 96);
      ctx.fillStyle = cw.badgeFg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 38px Georgia, serif';
      ctx.fillText('PLATEN THAI  STANDARD  PORTABLE', 512, 48);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    /** Gold serif "PLATEN THAI" + vintage red-gold shield crest for the angled paper table (both ref images!) */
    _makePaperTableDecalTexture(cw) {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.clearRect(0, 0, 1024, 256);

      // Small classic shield crest on left (inspired by Underwood trademark shield!)
      ctx.save();
      ctx.translate(225, 132);
      ctx.fillStyle = '#c89b4d';
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(44, -40);
      ctx.lineTo(38, 18);
      ctx.quadraticCurveTo(22, 48, 0, 62);
      ctx.quadraticCurveTo(-22, 48, -38, 18);
      ctx.lineTo(-44, -40);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#6d1b18';
      ctx.beginPath();
      ctx.moveTo(0, -45);
      ctx.lineTo(34, -32);
      ctx.lineTo(29, 14);
      ctx.quadraticCurveTo(17, 38, 0, 49);
      ctx.quadraticCurveTo(-17, 38, -29, 14);
      ctx.lineTo(-34, -32);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#ecd088';
      ctx.lineWidth = 4;
      ctx.strokeRect(-14, -18, 28, 30);
      ctx.restore();

      // Gold embossed serif lettering across paper table
      ctx.fillStyle = cw.badgeFg;
      ctx.font = '700 84px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('PLATEN THAI', 298, 132);

      // Tiny subtle Thai subtitle underneath
      ctx.fillStyle = cw.badgeFg;
      ctx.globalAlpha = 0.78;
      ctx.font = '500 28px "IBM Plex Sans Thai", Tahoma, sans-serif';
      ctx.fillText('แท่นพิมพ์ดีด • STANDARD MODEL', 302, 198);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    /** Ultra-smooth glossy Underwood Standard Portable cast-iron open frame (ZERO hard edges!) */
    _initBody() {
      const cw = COLORWAYS[this.colorwayKey];
      this.machineGroup = new THREE.Group();
      this.scene.add(this.machineGroup);

      const enamel = this._createEnamelMat(cw.body);
      const enamelDark = this._createDarkEnamelMat(cw.bodyDark);
      const enamelInner = this._createInnerMat(cw.bodyInner);
      const accent = this._createAccentMat(cw.accent);
      const felt = this._createFeltMat(cw.felt);

      this.nickelMat = new THREE.MeshStandardMaterial({
        color: cw.nickel,
        metalness: 0.94,
        roughness: 0.22,
        bumpMap: this._brushedMetalTex,
        bumpScale: 0.003
      });
      this.chromeMat = new THREE.MeshStandardMaterial({
        color: 0xd9dde2,
        metalness: 0.96,
        roughness: 0.14,
        bumpMap: this._brushedMetalTex,
        bumpScale: 0.002
      });

      // 1. Iconic continuous U-SHAPED ROUNDED CAST-IRON FRONT FRAME LOOP (open keyboard cradle!)
      const uPts = [
        new THREE.Vector3(-2.64, 1.38, -0.05),
        new THREE.Vector3(-2.68, 0.96, 0.42),
        new THREE.Vector3(-2.70, 0.56, 1.15),
        new THREE.Vector3(-2.68, 0.42, 2.02),
        new THREE.Vector3(-2.52, 0.38, 2.48),
        new THREE.Vector3(-1.95, 0.38, 2.58),
        new THREE.Vector3(0.0,   0.38, 2.60),
        new THREE.Vector3(1.95,  0.38, 2.58),
        new THREE.Vector3(2.52,  0.38, 2.48),
        new THREE.Vector3(2.68,  0.42, 2.02),
        new THREE.Vector3(2.70,  0.56, 1.15),
        new THREE.Vector3(2.68,  0.96, 0.42),
        new THREE.Vector3(2.64,  1.38, -0.05)
      ];
      const uCurve = new THREE.CatmullRomCurve3(uPts, false, 'catmullrom', 0.35);
      const uTube = new THREE.Mesh(new THREE.TubeGeometry(uCurve, 96, 0.185, 22, false), enamel);
      uTube.castShadow = true;
      uTube.receiveShadow = true;
      this.machineGroup.add(uTube);

      // Clean glossy front tubular U-rail (no text on model per user request)

      // 2. Smooth sweeping curved cast-iron side body flanks (flowing curves, tucked cleanly inside tubular U-frame!)
      const flankShape = new THREE.Shape();
      flankShape.moveTo(-1.95, 0.28);
      flankShape.lineTo(0.45, 0.28);
      flankShape.quadraticCurveTo(0.96, 0.28, 0.98, 0.54);
      flankShape.quadraticCurveTo(0.84, 0.88, 0.42, 1.24);
      flankShape.quadraticCurveTo(0.08, 1.56, -0.45, 1.60);
      flankShape.quadraticCurveTo(-1.26, 1.62, -1.86, 1.44);
      flankShape.quadraticCurveTo(-2.08, 1.20, -2.04, 0.68);
      flankShape.closePath();

      const flankGeo = new THREE.ExtrudeGeometry(flankShape, {
        depth: 0.36,
        curveSegments: 32,
        bevelEnabled: true,
        bevelThickness: 0.15,
        bevelSize: 0.11,
        bevelSegments: 8
      });
      flankGeo.rotateY(-Math.PI / 2);

      const leftFlank = new THREE.Mesh(flankGeo, enamel);
      leftFlank.position.set(-2.22, 0.0, 0.02);
      leftFlank.castShadow = true;
      leftFlank.receiveShadow = true;
      this.machineGroup.add(leftFlank);

      const rightFlank = new THREE.Mesh(flankGeo, enamel);
      rightFlank.position.set(2.58, 0.0, 0.02);
      rightFlank.castShadow = true;
      rightFlank.receiveShadow = true;
      this.machineGroup.add(rightFlank);

      // 3. Smooth sweeping curved cast-iron ribbon-spool pedestals (tucked cleanly clear of key row!)
      const archGeo = new THREE.LatheGeometry([
        new THREE.Vector2(0.0,  0.0),
        new THREE.Vector2(0.79, 0.0),
        new THREE.Vector2(0.78, 0.16),
        new THREE.Vector2(0.74, 0.36),
        new THREE.Vector2(0.69, 0.58),
        new THREE.Vector2(0.66, 0.78),
        new THREE.Vector2(0.0,  0.78)
      ], 48);
      for (const sx of [-1, 1]) {
        const pedestal = new THREE.Mesh(archGeo, enamel);
        pedestal.position.set(sx * 2.18, 0.88, -0.04);
        pedestal.castShadow = true;
        pedestal.receiveShadow = true;
        this.machineGroup.add(pedestal);
      }

      // 4. Sweeping curved bridge apron nestled tightly *BEHIND* the number row & below the basket throat
      const apronPts = [
        new THREE.Vector3(-2.05, 1.18, 0.24),
        new THREE.Vector3(-1.35, 0.96, 0.58),
        new THREE.Vector3(0.0,   0.88, 0.68),
        new THREE.Vector3(1.35,  0.96, 0.58),
        new THREE.Vector3(2.05,  1.18, 0.24)
      ];
      const apronCurve = new THREE.CatmullRomCurve3(apronPts);
      const apronTube = new THREE.Mesh(new THREE.TubeGeometry(apronCurve, 48, 0.11, 18, false), enamel);
      apronTube.castShadow = true;
      apronTube.receiveShadow = true;
      this.machineGroup.add(apronTube);

      // 5. Rounded sleek rear spine casing tucked behind the open basket & beneath platen
      const rearShape = this._roundedRectShape(4.85, 1.08, 0.42);
      const rearGeo = new THREE.ExtrudeGeometry(rearShape, {
        depth: 0.72,
        curveSegments: 24,
        bevelEnabled: true,
        bevelThickness: 0.18,
        bevelSize: 0.14,
        bevelSegments: 7
      });
      const rearBody = new THREE.Mesh(rearGeo, enamelDark);
      rearBody.position.set(0, 0.88, -1.96);
      rearBody.castShadow = true;
      rearBody.receiveShadow = true;
      this.machineGroup.add(rearBody);

      // Tiny vintage brass/nickel screw bolts flanking the outer frame (from Ref Image 1!)
      for (const sx of [-1, 1]) {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14), this.nickelMat);
        bolt.rotation.x = Math.PI / 2 - 0.35;
        bolt.position.set(sx * 2.52, 0.95, 0.92);
        this.machineGroup.add(bolt);
      }

      // Small curved ribbon-reverse lever tab peeking off right side cheek (Ref Image 2!)
      const revLever = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 12), this.nickelMat);
      revLever.position.set(2.86, 1.24, 0.42);
      revLever.rotation.z = -0.68;
      this.machineGroup.add(revLever);
      const revKnob = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), this.nickelMat);
      revKnob.position.set(2.97, 1.37, 0.42);
      this.machineGroup.add(revKnob);

      // Store felt material for the exact typebar cradle rail built inside _initTypebars()
      this._feltMat = felt;

      // Dark inner sloping well floor beneath keybars
      const wellFloor = new THREE.Mesh(new THREE.PlaneGeometry(4.95, 2.2), enamelInner);
      wellFloor.rotation.x = -Math.PI / 2;
      wellFloor.position.set(0, 0.145, 0.85);
      wellFloor.receiveShadow = true;
      this.machineGroup.add(wellFloor);
    }

    /** Iconic exposed brushed-nickel semicircular slotted SEGMENT PLATE (centerpiece of BOTH ref images!) */
    _makeSegmentPlateTexture() {
      const s = 1024;
      const c = document.createElement('canvas');
      c.width = s; c.height = s;
      const ctx = c.getContext('2d');
      const cx = s * 0.5, cy = s * 0.5;

      // Brushed radial silver-nickel sheen
      const rad = ctx.createRadialGradient(cx, cy, 80, cx, cy, 480);
      rad.addColorStop(0, '#a7adb3');
      rad.addColorStop(0.55, '#c6cbd0');
      rad.addColorStop(0.76, '#90969c');
      rad.addColorStop(0.84, '#d0d5da');
      rad.addColorStop(1, '#7c8288');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, s, s);

      // Fine circular lathe brush rings
      for (let r = 80; r < 500; r += 3) {
        ctx.strokeStyle = r % 6 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Machined dark radial guide slots (42 crisp slots radiating across the semicircle!)
      for (let i = 0; i < 42; i++) {
        const a = Math.PI * 0.08 + (i / 41) * Math.PI * 0.84;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.fillStyle = '#181a1d';
        ctx.fillRect(285, -3.5, 195, 7);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(285, 3.5, 195, 2);
        ctx.restore();
      }

      // Concentric retaining screw ring & countersunk holes
      for (const frac of [0.22, 0.36, 0.50, 0.64, 0.78]) {
        const a = Math.PI * frac;
        const hx = cx + Math.cos(a) * 195;
        const hy = cy + Math.sin(a) * 195;
        ctx.fillStyle = '#25282c';
        ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Crisp curved crescent machined groove
      ctx.strokeStyle = '#1e2124';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.arc(cx, cy, 265, Math.PI * 0.06, Math.PI * 0.94);
      ctx.stroke();

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    _initSegmentPlate() {
      const segTex = this._makeSegmentPlateTexture();
      const segMat = new THREE.MeshStandardMaterial({
        map: segTex,
        metalness: 0.88,
        roughness: 0.28,
        bumpMap: this._brushedMetalTex,
        bumpScale: 0.004
      });
      const sideMat = this.nickelMat;

      // Build a TRUE forward-facing symmetric semicircle (0°..180° in XY, opening toward -Y/+Z!)
      const segR = 0.98;
      const segShape = new THREE.Shape();
      segShape.moveTo(-segR, 0);
      segShape.absarc(0, 0, segR, Math.PI, Math.PI * 2, false);
      segShape.lineTo(-segR, 0);

      const segGeo = new THREE.ExtrudeGeometry(segShape, {
        depth: 0.08,
        curveSegments: 48,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.018,
        bevelSegments: 4
      });
      // Map UVs cleanly to [0..1] around semicircle origin (0,0) -> (0.5, 0.5)
      // so the 42 machined radial slots fan out 100% symmetrically left-to-right!
      const pos = segGeo.attributes.position;
      const uv = segGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        uv.setXY(i, 0.5 + (px / (segR * 2.08)), 0.5 - (py / (segR * 2.08)));
      }
      uv.needsUpdate = true;

      const segGroup = new THREE.Group();
      segGroup.position.set(0, 1.54, -0.64);
      // Tilt backward smoothly so the curved milled face looks right up at the viewer!
      segGroup.rotation.x = -0.96;

      const disc = new THREE.Mesh(segGeo, [segMat, sideMat]);
      disc.receiveShadow = true;
      disc.castShadow = true;
      segGroup.add(disc);

      // Raised machined curved crescent boss collar hugging the center
      const collar = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.036, 12, 36, Math.PI),
        this.nickelMat
      );
      collar.rotation.z = Math.PI;
      collar.position.z = 0.098;
      segGroup.add(collar);

      // Solid machined pivot-wire ring spanning all 42 slots — every typebar mounts RIGHT HERE!
      const pivotWire = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.022, 10, 48, Math.PI * 0.78),
        this.chromeMat
      );
      pivotWire.rotation.z = Math.PI + Math.PI * 0.11;
      pivotWire.position.z = 0.092;
      segGroup.add(pivotWire);

      // 4 countersunk chrome fastener heads symmetrically around the crescent boss
      for (let i = 0; i < 4; i++) {
        const a = Math.PI + Math.PI * (0.20 + i * 0.20);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 16), this.chromeMat);
        screw.rotation.x = Math.PI / 2;
        screw.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.098);
        segGroup.add(screw);
      }

      // Solid dark cast-iron mounting pedestal anchoring segment plate down behind/into the chassis!
      const segMount = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.56, 0.85, 24),
        this._createInnerMat(0x0c0c0e)
      );
      segMount.position.set(0, -0.25, -0.62);
      segMount.rotation.x = 0.96;
      segGroup.add(segMount);

      this.machineGroup.add(segGroup);
      this._segGroup = segGroup;
      segGroup.updateMatrixWorld(true);
    }

    /** Twin iconic glossy cylindrical Underwood ribbon spool drums with rolled dome fillets */
    _makeDrumCapEmblemTexture(cw) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#' + cw.body.toString(16).padStart(6, '0');
      ctx.fillRect(0, 0, 256, 256);

      // Subtle glossy concentric ring
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(128, 128, 96, 0, Math.PI * 2); ctx.stroke();

      // Iconic subtle embossed dark monogram emblem (homage to Underwood drum lid crest!)
      ctx.strokeStyle = 'rgba(218, 188, 120, 0.26)';
      ctx.fillStyle = 'rgba(0,0,0,0.58)';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(128, 128, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 198, 134, 0.44)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(100, 96); ctx.lineTo(156, 96);
      ctx.moveTo(128, 96); ctx.lineTo(128, 162);
      ctx.moveTo(108, 132); ctx.lineTo(148, 132);
      ctx.stroke();

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    _initSpoolsAndRibbon() {
      const cw = COLORWAYS[this.colorwayKey];
      const enamel = this._createEnamelMat(cw.body);

      // Smooth rolled cylindrical drum profile built with LatheGeometry — ZERO sharp rims!
      const drumPts = [
        new THREE.Vector2(0.0,  0.0),
        new THREE.Vector2(0.56, 0.0),
        new THREE.Vector2(0.62, 0.03),
        new THREE.Vector2(0.65, 0.09),
        new THREE.Vector2(0.65, 0.56),
        new THREE.Vector2(0.635, 0.62),
        new THREE.Vector2(0.585, 0.665),
        new THREE.Vector2(0.52, 0.68),
        new THREE.Vector2(0.0,  0.685)
      ];
      const drumGeo = new THREE.LatheGeometry(drumPts, 56);

      this.drumCapMat = new THREE.MeshPhysicalMaterial({
        map: this._makeDrumCapEmblemTexture(cw),
        roughness: 0.14,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.07
      });

      const makeDrum = (x) => {
        const g = new THREE.Group();
        g.position.set(x, 1.56, -0.02);

        const body = new THREE.Mesh(drumGeo, enamel);
        body.castShadow = true;
        body.receiveShadow = true;
        g.add(body);

        // Gently domed glossy top emblem disc (rotates subtly when typing so spool motion reads!)
        const capDisc = new THREE.Mesh(new THREE.CircleGeometry(0.51, 48), this.drumCapMat);
        capDisc.rotation.x = -Math.PI / 2;
        capDisc.position.y = 0.689;
        g.add(capDisc);

        this.machineGroup.add(g);
        return capDisc;
      };

      this.leftSpool = makeDrum(-2.18);
      this.rightSpool = makeDrum(2.18);

      // True pierced nickel central vibrator fork built from THREE.Shape with real punched cutout hole!
      const forkShape = new THREE.Shape();
      forkShape.moveTo(-0.22, -0.18);
      forkShape.lineTo(0.22, -0.18);
      forkShape.lineTo(0.25, 0.14);
      forkShape.lineTo(0.14, 0.20);
      forkShape.lineTo(0.07, 0.02);
      forkShape.lineTo(-0.07, 0.02);
      forkShape.lineTo(-0.14, 0.20);
      forkShape.lineTo(-0.25, 0.14);
      forkShape.closePath();

      const forkHole = new THREE.Path();
      forkHole.absellipse(0, -0.09, 0.08, 0.055, 0, Math.PI * 2, true, 0);
      forkShape.holes.push(forkHole);

      const forkGeo = new THREE.ExtrudeGeometry(forkShape, {
        depth: 0.028,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.006,
        bevelSegments: 2
      });
      const forkMesh = new THREE.Mesh(forkGeo, this.nickelMat);
      forkMesh.position.set(0, this.strikeY - 0.16, this.strikeZ + 0.068);
      this.machineGroup.add(forkMesh);

      // Vertical chrome vibrator guide stem anchoring the fork cleanly down into the chassis!
      const forkStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.72, 12), this.chromeMat);
      forkStem.position.set(0, this.strikeY - 0.56, this.strikeZ + 0.082);
      this.machineGroup.add(forkStem);

      // Continuous seamless fabric ink ribbon emerging from drum inner slots -> fork -> drum!
      this.ribbonMat = new THREE.MeshStandardMaterial({
        color: 0x151314,
        roughness: 0.96,
        side: THREE.DoubleSide
      });

      // Vibrator center piece (lifts smoothly on every keypress, continuous across both spans!)
      this.ribbonGroup = new THREE.Group();
      this.ribbonGroup.position.set(0, this.strikeY - 0.18, this.strikeZ + 0.048);
      const ribbonCenter = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.17), this.ribbonMat);
      this.ribbonGroup.add(ribbonCenter);
      this.machineGroup.add(this.ribbonGroup);

      // Seamless joined side ribbon spans connecting EXACTLY from fork endpoints (±0.46, y, z)
      // to inside edge of both drum cans (±1.66, y, -0.16)!
      const makeRibbonSpan = (sx) => {
        const p0 = new THREE.Vector3(sx * 0.45, this.strikeY - 0.18, this.strikeZ + 0.048);
        const p1 = new THREE.Vector3(sx * 1.66, this.strikeY - 0.18, -0.16);
        const spanVec = new THREE.Vector3().subVectors(p1, p0);
        const len = spanVec.length();
        const mid = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
        const lead = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.17), this.ribbonMat);
        lead.position.copy(mid);
        lead.lookAt(mid.x + (-spanVec.z), mid.y, mid.z + spanVec.x);
        this.machineGroup.add(lead);
      };
      makeRibbonSpan(-1);
      makeRibbonSpan(1);

      // Tiny nickel guide pins flanking the drum exit slots with flanged base mounts
      for (const sx of [-1, 1]) {
        const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 12), this.chromeMat);
        pin.position.set(sx * 1.54, this.strikeY - 0.24, -0.19);
        this.machineGroup.add(pin);

        const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.05, 14), this.nickelMat);
        flange.position.set(sx * 1.54, this.strikeY - 0.44, -0.19);
        this.machineGroup.add(flange);
      }
    }

    /** 42 densely packed gleaming slim steel typebars fanning across the open curved basket! */
    _initTypebars() {
      const steelMat = new THREE.MeshStandardMaterial({
        color: 0xc2c8cf,
        metalness: 0.95,
        roughness: 0.20,
        bumpMap: this._brushedMetalTex,
        bumpScale: 0.0025
      });
      const slugMat = new THREE.MeshStandardMaterial({
        color: 0x9aa2ab,
        metalness: 0.96,
        roughness: 0.22
      });
      const faceMat = new THREE.MeshStandardMaterial({
        color: 0xe6ecf2,
        metalness: 0.98,
        roughness: 0.12
      });

      const count = 42;
      // Exact strike point sitting straight inside the pierced vibrator fork on the paper surface!
      const strikeTarget = new THREE.Vector3(0, this.strikeY, this.strikeZ + 0.032);
      const restTipPts = [];

      // Ensure segment matrix is current so EVERY bar hinge mounts EXACTLY inside its machined slot!
      this._segGroup.updateMatrixWorld(true);
      const segMatWorld = this._segGroup.matrixWorld;
      const rHingeLocal = 0.76; // exact radius of pivotWire inside the machined radial slots!

      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        // Narrower fan spread (±58°) guarantees WIDE open clearance from left/right spool drums!
        const aLocal = Math.PI + Math.PI * (0.14 + t * 0.72); // matches pivotWire arc cleanly!
        const localHinge = new THREE.Vector3(
          Math.cos(aLocal) * rHingeLocal,
          Math.sin(aLocal) * rHingeLocal,
          0.092
        );
        const hingePos = localHinge.applyMatrix4(segMatWorld);
        const angle = (t - 0.5) * Math.PI * 0.64;

        const toStrike = new THREE.Vector3().subVectors(strikeTarget, hingePos);
        // Rigid bar length === exact distance to strikeTarget so slug PHYSICALLY kisses the paper!
        const armLen = toStrike.length();

        // Compact resting arc cleanly tucked inside the open basket throat:
        // - ZERO overlap with number row keys (z stays well behind 0.72)
        // - ZERO clipping into left/right spool drums (|x| stays well inside 1.35 < 1.53 drum wall!)
        const restTarget = new THREE.Vector3(
          Math.sin(angle) * 1.24,
          1.08 + (1 - Math.cos(angle)) * 0.14,
          0.42 - (1 - Math.cos(angle)) * 0.48
        );
        const restDir = new THREE.Vector3().subVectors(restTarget, hingePos).normalize();
        const tipPt = hingePos.clone().addScaledVector(restDir, armLen - 0.055);
        // Safety clamp so no outer tip can EVER approach either spool drum wall (±1.53)!
        tipPt.x = Math.max(-1.32, Math.min(1.32, tipPt.x));
        restTipPts.push(tipPt);

        const pivot = new THREE.Group();
        pivot.position.copy(hingePos);

        // Tiny machined brass/steel hinge knuckle collar seating bar flush into the slot!
        const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), slugMat);
        pivot.add(knuckle);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.017, armLen - 0.035, 0.015), steelMat);
        arm.position.y = (armLen - 0.035) * 0.5;
        pivot.add(arm);

        const slug = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.098, 0.046), slugMat);
        slug.position.set(0, armLen - 0.015, 0);
        pivot.add(slug);

        const face = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.082, 0.012), faceMat);
        face.position.set(0, armLen - 0.015, -0.024);
        pivot.add(face);

        const upAxis = new THREE.Vector3(0, 1, 0);
        const restQuat = new THREE.Quaternion().setFromUnitVectors(upAxis, restDir);
        const targetQuat = new THREE.Quaternion().setFromUnitVectors(upAxis, toStrike.clone().normalize());

        pivot.quaternion.copy(restQuat);
        this.machineGroup.add(pivot);

        this.typebars.push({
          pivot,
          restQuat,
          targetQuat,
          active: false,
          progress: 0,
          speed: 13.0
        });
      }

      if (restTipPts.length > 4) {
        const downPts = restTipPts.map(pt => new THREE.Vector3(pt.x, pt.y - 0.042, pt.z));
        const exactCurve = new THREE.CatmullRomCurve3(downPts);
        const exactRail = new THREE.Mesh(new THREE.TubeGeometry(exactCurve, 56, 0.042, 14, false), this.nickelMat);
        this.machineGroup.add(exactRail);

        if (this._feltMat) {
          const feltCradle = new THREE.Mesh(new THREE.TubeGeometry(exactCurve, 56, 0.034, 10, false), this._feltMat);
          feltCradle.position.y = -0.034;
          this.machineGroup.add(feltCradle);
        }

        // Solid vertical chrome stanchion legs mounting the cradle rail cleanly down into the body floor!
        for (const frac of [0.0, 0.25, 0.75, 1.0]) {
          const p = exactCurve.getPoint(frac);
          const legH = Math.max(0.2, p.y - 0.14);
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, legH, 12), this.nickelMat);
          leg.position.set(p.x, p.y - legH * 0.5, p.z);
          this.machineGroup.add(leg);
        }
      }
    }

    /** Dynamic platen-wrapped paper geometry */
    _buildCurvedPaperGeometry(paperW, paperH) {
      const segX = 24;
      const segY = 72;
      const geo = new THREE.PlaneGeometry(paperW, paperH, segX, segY);
      this._paperBaseXY = new Float32Array(geo.attributes.position.count * 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        this._paperBaseXY[i * 2] = pos.getX(i);
        this._paperBaseXY[i * 2 + 1] = pos.getY(i);
      }
      this._lastDeformFeedV = null;
      this._deformPaperForFeed(geo, 0);
      return geo;
    }

    /**
     * MATHEMATICALLY EXACT PLATEN-CYLINDER WRAP:
     * Every vertex on the curved section sits at distance R_paper = platenRadius + 0.028
     * strictly OUTSIDE the rubber cylinder centered at (yc = 0, zc = -R_paper)!
     * Above the upper tangent angle (alpha = 0.34 rad), the sheet rises flat and
     * parallel IN FRONT of the tilted glossy enamel paper table — IMPOSSIBLE to clip!
     */
    _deformPaperForFeed(geo, feedOffsetY) {
      if (this._lastDeformFeedV !== null && Math.abs(this._lastDeformFeedV - feedOffsetY) < 0.0005) {
        return;
      }
      this._lastDeformFeedV = feedOffsetY;
      const pos = geo.attributes.position;
      const baseXY = this._paperBaseXY;
      const paperW = this.paperW;

      const R = this.platenRadius + 0.028;
      const yc = this.platenCenterY - this.strikeY; // 0.00
      const zc = this.platenCenterZ - (this.strikeZ + 0.028); // -R
      const alpha = 0.34;
      const tangentArc = alpha * R;
      const topTanY = yc + Math.sin(alpha) * R;
      const topTanZ = zc + Math.cos(alpha) * R;

      for (let i = 0; i < pos.count; i++) {
        const x = baseXY[i * 2];
        const y = baseXY[i * 2 + 1] + feedOffsetY;

        let worldY;
        let worldZ;

        if (y <= tangentArc) {
          const theta = Math.max(-Math.PI * 0.68, y / R);
          worldY = yc + Math.sin(theta) * R;
          worldZ = zc + Math.cos(theta) * R;
        } else {
          const rise = y - tangentArc;
          worldY = topTanY + rise * Math.cos(alpha);
          worldZ = topTanZ - rise * Math.sin(alpha);
        }

        const xNorm = x / (paperW * 0.5);
        worldZ += xNorm * xNorm * 0.008;

        pos.setXYZ(i, x, worldY, worldZ);
      }

      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }

    /** Dark blued-steel front margin scale strip with crisp white ticks (Ref Image 1!) */
    _makeDarkScaleTexture() {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#17191c';
      ctx.fillRect(0, 0, 1024, 64);
      ctx.strokeStyle = '#d4d7dc';
      ctx.fillStyle = '#d4d7dc';
      ctx.font = '600 22px monospace';
      ctx.textAlign = 'center';
      for (let i = 0; i <= 80; i++) {
        const x = 36 + (i / 80) * 952;
        const h = (i % 10 === 0) ? 30 : (i % 5 === 0) ? 20 : 12;
        ctx.lineWidth = (i % 5 === 0) ? 2.5 : 1.4;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
        if (i > 0 && i < 80 && i % 10 === 0) {
          ctx.fillText(String(i), x, 50);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    _initCarriageAndPaper() {
      const cw = COLORWAYS[this.colorwayKey];
      this.carriageGroup = new THREE.Group();
      this.scene.add(this.carriageGroup);

      const enamel = this._createEnamelMat(cw.body);
      const platenMat = new THREE.MeshStandardMaterial({
        color: 0x161514,
        roughness: 0.66,
        metalness: 0.08
      });
      const knobMat = new THREE.MeshStandardMaterial({
        color: 0x111010,
        roughness: 0.44,
        metalness: 0.22,
        bumpMap: this._knurlBumpTex,
        bumpScale: 0.036
      });

      // Heavy machined nickel rail beam underneath platen
      const railBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 6.2, 20), this.nickelMat);
      railBeam.rotation.z = Math.PI / 2;
      railBeam.position.set(0, 1.54, this.platenCenterZ + 0.08);
      this.carriageGroup.add(railBeam);

      // Dark blued-steel front margin scale bar right under platen
      const scaleBar = new THREE.Mesh(
        new THREE.PlaneGeometry(5.6, 0.22),
        new THREE.MeshStandardMaterial({ map: this._makeDarkScaleTexture(), roughness: 0.42, metalness: 0.55 })
      );
      scaleBar.position.set(0, this.platenCenterY - 0.34, this.platenCenterZ + 0.36);
      scaleBar.rotation.x = -0.35;
      this.carriageGroup.add(scaleBar);

      // Smooth rubber platen cylinder
      const platenGeo = new THREE.CylinderGeometry(this.platenRadius, this.platenRadius, 6.05, 56);
      platenGeo.rotateZ(Math.PI / 2);
      this.platenMesh = new THREE.Mesh(platenGeo, platenMat);
      this.platenMesh.position.set(0, this.platenCenterY, this.platenCenterZ);
      this.platenMesh.castShadow = true;
      this.platenMesh.receiveShadow = true;
      this.carriageGroup.add(this.platenMesh);

      // Knurled platen knobs with rolled rims
      for (const sx of [-1, 1]) {
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.62, 20), this.chromeMat);
        axle.rotation.z = Math.PI / 2;
        axle.position.set(sx * 3.22, this.platenCenterY, this.platenCenterZ);
        this.carriageGroup.add(axle);

        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.32, 32), knobMat);
        knob.rotation.z = Math.PI / 2;
        knob.position.set(sx * 3.52, this.platenCenterY, this.platenCenterZ);
        knob.castShadow = true;
        this.carriageGroup.add(knob);

        const endCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), this.chromeMat);
        endCap.scale.set(0.35, 1, 1);
        endCap.position.set(sx * 3.68, this.platenCenterY, this.platenCenterZ);
        this.carriageGroup.add(endCap);
      }

      // Sculpted rounded stamped-nickel carriage end brackets (both ref images!)
      const bracketShape = this._roundedRectShape(0.84, 0.78, 0.22);
      const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, {
        depth: 0.10,
        curveSegments: 24,
        bevelEnabled: true,
        bevelThickness: 0.055,
        bevelSize: 0.045,
        bevelSegments: 5
      });
      bracketGeo.rotateY(Math.PI / 2);

      for (const sx of [-1, 1]) {
        const br = new THREE.Mesh(bracketGeo, this.nickelMat);
        br.position.set(sx * 3.04 - 0.05, this.platenCenterY, this.platenCenterZ - 0.04);
        br.castShadow = true;
        this.carriageGroup.add(br);

        // Curved nickel carriage release ear lever
        const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.32, 14), this.chromeMat);
        ear.position.set(sx * 2.94, this.platenCenterY + 0.50, this.platenCenterZ + 0.08);
        ear.rotation.x = 0.32;
        ear.rotation.z = sx * -0.22;
        this.carriageGroup.add(ear);
      }

      // Smooth glossy angled PAPER TABLE HOOD tucked cleanly behind the rising tangent sheet (NO text on model!)
      const tableShape = this._roundedRectShape(5.85, 1.48, 0.16);
      const tableGeo = new THREE.ExtrudeGeometry(tableShape, {
        depth: 0.055,
        curveSegments: 20,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.035,
        bevelSegments: 6
      });
      const paperTable = new THREE.Mesh(tableGeo, enamel);
      paperTable.position.set(0, this.platenCenterY + 0.62, this.platenCenterZ - 0.56);
      paperTable.rotation.x = -0.34;
      paperTable.castShadow = true;
      paperTable.receiveShadow = true;
      this.carriageGroup.add(paperTable);

      // Rolled smooth edge lip along top of paper table
      const topLip = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 5.72, 18), enamel);
      topLip.rotation.z = Math.PI / 2;
      topLip.position.set(0, this.platenCenterY + 1.32, this.platenCenterZ - 0.80);
      this.carriageGroup.add(topLip);

      // Gleaming slender chrome front paper bail rod + pinch rollers kissing OUTER paper face cleanly!
      // Positioned cleanly at upper margin height (y = 2.46, z = -0.886) with rollers parked near left/right edges
      // so they NEVER poke through the paper or cover any typed Thai text!
      const bailY = this.platenCenterY + 0.48; // 2.46
      const bailPaperZ = (this.strikeZ + 0.028) - (this.platenRadius + 0.028) * (1 - Math.cos(0.34)) - ((bailY - (this.strikeY + Math.sin(0.34) * (this.platenRadius + 0.028))) / Math.cos(0.34)) * Math.sin(0.34);
      const rollerR = 0.056;
      const bailZ = bailPaperZ + rollerR + 0.006;

      const bailRod = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 5.78, 18), this.chromeMat);
      bailRod.rotation.z = Math.PI / 2;
      bailRod.position.set(0, bailY, bailZ);
      this.carriageGroup.add(bailRod);

      for (const rx of [-2.08, 2.08]) {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(rollerR, rollerR, 0.22, 20), knobMat);
        roller.rotation.z = Math.PI / 2;
        roller.position.set(rx, bailY, bailZ);
        this.carriageGroup.add(roller);
      }

      // Organic S-curved Chrome Carriage Return Lever rising cleanly right beside the left spool drum!
      this.leverPivot = new THREE.Group();
      this.leverPivot.position.set(-2.98, this.platenCenterY + 0.36, this.platenCenterZ + 0.08);

      const leverCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-0.04, 0.14, 0.28),
        new THREE.Vector3(0.02, 0.28, 0.72),
        new THREE.Vector3(0.18, 0.42, 1.10)
      ]);
      const leverTube = new THREE.Mesh(new THREE.TubeGeometry(leverCurve, 28, 0.048, 14, false), this.chromeMat);
      leverTube.castShadow = true;
      this.leverPivot.add(leverTube);

      const paddleShape = this._roundedRectShape(0.40, 0.22, 0.09);
      const paddleGeo = new THREE.ExtrudeGeometry(paddleShape, {
        depth: 0.045,
        curveSegments: 18,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.018,
        bevelSegments: 4
      });
      const leverPad = new THREE.Mesh(paddleGeo, this.chromeMat);
      leverPad.position.set(0.24, 0.44, 1.10);
      leverPad.rotation.y = 0.55;
      leverPad.rotation.x = -0.25;
      leverPad.castShadow = true;
      this.leverPivot.add(leverPad);

      this.carriageGroup.add(this.leverPivot);

      // Curved Cotton Paper Sheet (naturally toned down slightly so it sits realistically in moody light!)
      this.paperTex = new THREE.CanvasTexture(this.paper.canvas);
      this.paperTex.encoding = THREE.sRGBEncoding;
      this.paperTex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      this.paperTex.minFilter = THREE.LinearMipmapLinearFilter;
      this.paperTex.magFilter = THREE.LinearFilter;

      const paperGeo = this._buildCurvedPaperGeometry(this.paperW, this.paperH);
      const paperMat = new THREE.MeshStandardMaterial({
        map: this.paperTex,
        color: 0xd5cbb8, // calm warm rag paper toned to sit naturally in chiaroscuro!
        roughness: 0.94,
        metalness: 0.0,
        side: THREE.DoubleSide
      });

      this.paperMesh = new THREE.Mesh(paperGeo, paperMat);
      this.paperMesh.castShadow = true;
      this.paperMesh.receiveShadow = true;

      this.paperAnchor = new THREE.Group();
      this.paperAnchor.position.set(0, this.strikeY, this.strikeZ + 0.028);
      this.paperAnchor.add(this.paperMesh);
      this.carriageGroup.add(this.paperAnchor);
    }

    /** Crisp antique ivory-cream glass-rimmed keycap legend (exact classic Underwood aesthetic!) */
    _makeKeycapTexture(def, cw) {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 160;
      const ctx = c.getContext('2d');

      ctx.fillStyle = cw.keycapBg;
      ctx.beginPath();
      ctx.arc(80, 80, 80, 0, Math.PI * 2);
      ctx.fill();

      // Gentle vintage yellowed edge patina
      const pat = ctx.createRadialGradient(72, 68, 22, 80, 80, 80);
      pat.addColorStop(0, 'rgba(255,255,250,0.22)');
      pat.addColorStop(0.75, 'rgba(200,180,145,0.0)');
      pat.addColorStop(1, 'rgba(110,88,62,0.28)');
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, 160, 160);

      // Subtle inner printed ring
      ctx.strokeStyle = cw.keycapRing;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(80, 80, 70, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (def.isSpecial) {
        ctx.fillStyle = cw.keycapFg;
        ctx.font = '600 54px "IBM Plex Sans Thai", sans-serif';
        ctx.fillText(def.en, 80, 82);
      } else {
        ctx.fillStyle = cw.keycapFg;
        ctx.font = '700 34px Georgia, serif';
        ctx.fillText(def.en, 52, 52);

        if (def.thShift && def.thShift !== def.th) {
          ctx.fillStyle = cw.keycapFg;
          ctx.globalAlpha = 0.56;
          ctx.font = '500 28px "IBM Plex Sans Thai", Tahoma, sans-serif';
          ctx.fillText(def.thShift, 108, 52);
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = cw.keycapTh;
        ctx.font = '600 58px "IBM Plex Sans Thai", Tahoma, sans-serif';
        ctx.fillText(def.th || '', 80, 104);
      }

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    /** Turned LatheGeometry stepped nickel bezel cup + domed glass-capped ivory keycaps! */
    _initKeyboard() {
      const cw = COLORWAYS[this.colorwayKey];
      const stemMat = new THREE.MeshStandardMaterial({ color: 0xbec3c9, metalness: 0.90, roughness: 0.24 });
      const leverBarMat = new THREE.MeshStandardMaterial({ color: 0x1e1f22, metalness: 0.72, roughness: 0.36 });
      const capRadius = 0.172;

      // Turned smooth rounded nickel bezel cup (ZERO hard edges!)
      const bezelPts = [
        new THREE.Vector2(capRadius * 0.92, -0.055),
        new THREE.Vector2(capRadius + 0.012, -0.055),
        new THREE.Vector2(capRadius + 0.022, -0.025),
        new THREE.Vector2(capRadius + 0.026,  0.018),
        new THREE.Vector2(capRadius + 0.018,  0.044),
        new THREE.Vector2(capRadius - 0.002,  0.050),
        new THREE.Vector2(capRadius - 0.010,  0.032)
      ];
      const bezelGeo = new THREE.LatheGeometry(bezelPts, 32);

      // Gentle domed clear-glass overlay cap
      const glassDomeGeo = new THREE.SphereGeometry(capRadius * 1.0, 28, 12, 0, Math.PI * 2, 0, 0.34);
      const glassDomeMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.14,
        roughness: 0.04,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02
      });

      const rowZ = [0.92, 1.32, 1.72, 2.12];
      const rowY = [1.06, 0.94, 0.82, 0.70];
      const rowOffset = [-0.12, 0.04, 0.18, 0.0];

      Thai.KEYBOARD_ROWS.forEach((row, rIdx) => {
        const count = row.length;
        const pitch = 0.415;
        const totalW = (count - 1) * pitch;

        row.forEach((def, cIdx) => {
          const x = -totalW * 0.5 + cIdx * pitch + rowOffset[rIdx];
          const y = rowY[rIdx];
          const z = rowZ[rIdx];

          const keyGroup = new THREE.Group();
          keyGroup.position.set(x, y, z);

          // Slim gleaming vertical stem
          const stemH = y - 0.18;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, stemH, 10), stemMat);
          stem.position.y = -stemH * 0.5;
          keyGroup.add(stem);

          // Visible dark slender horizontal lever bar sweeping back toward the basket!
          const lever = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.036, 1.15), leverBarMat);
          lever.position.set(0, -stemH + 0.06, -0.58);
          keyGroup.add(lever);

          // Turned nickel bezel ring
          const bezel = new THREE.Mesh(bezelGeo, this.nickelMat);
          bezel.castShadow = true;
          bezel.receiveShadow = true;
          keyGroup.add(bezel);

          // Antique ivory legend disc
          const capTex = this._makeKeycapTexture(def, cw);
          const capMat = new THREE.MeshStandardMaterial({
            map: capTex,
            roughness: 0.48,
            metalness: 0.02
          });
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(capRadius, capRadius, 0.046, 32), capMat);
          cap.position.y = 0.012;
          cap.rotation.y = Math.PI * 0.5; // verified upright orientation!
          cap.userData.keyDef = def;
          keyGroup.add(cap);

          // Subtle glossy glass dome sitting inside the nickel bezel
          const dome = new THREE.Mesh(glassDomeGeo, glassDomeMat);
          dome.scale.set(1, 0.25, 1);
          dome.position.y = 0.002;
          keyGroup.add(dome);

          this.machineGroup.add(keyGroup);
          this.keyPickables.push(cap);
          this.keyMeshes.set(def.code, {
            group: keyGroup,
            restY: y,
            press: 0,
            capMat,
            def
          });
        });
      });

      // Smooth rounded vintage black bakelite Spacebar on twin slender levers
      const spaceGroup = new THREE.Group();
      spaceGroup.position.set(0, 0.62, 2.40);

      const spaceShape = this._roundedRectShape(2.82, 0.22, 0.105);
      const spaceGeo = new THREE.ExtrudeGeometry(spaceShape, {
        depth: 0.052,
        curveSegments: 24,
        bevelEnabled: true,
        bevelThickness: 0.032,
        bevelSize: 0.026,
        bevelSegments: 6
      });
      spaceGeo.rotateX(Math.PI / 2);
      const spaceMat = new THREE.MeshPhysicalMaterial({
        color: 0x100f0e,
        roughness: 0.20,
        metalness: 0.12,
        clearcoat: 0.95,
        clearcoatRoughness: 0.10
      });
      const spaceBar = new THREE.Mesh(spaceGeo, spaceMat);
      spaceBar.position.y = 0.04;
      spaceBar.castShadow = true;
      spaceBar.receiveShadow = true;
      spaceBar.userData.keyDef = { code: 'Space', en: ' ', th: ' ' };
      spaceGroup.add(spaceBar);

      for (const sx of [-1.06, 1.06]) {
        const sArm = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.055, 0.68), leverBarMat);
        sArm.position.set(sx, -0.06, -0.28);
        spaceGroup.add(sArm);
      }

      this.machineGroup.add(spaceGroup);
      this.keyPickables.push(spaceBar);
      this.keyMeshes.set('Space', {
        group: spaceGroup,
        restY: 0.62,
        press: 0,
        capMat: spaceMat,
        def: { code: 'Space', en: ' ', th: ' ' }
      });
    }

    /** Switch machine enamel colorway live! */
    setColorway(key) {
      if (!COLORWAYS[key]) return;
      this.colorwayKey = key;
      const cw = COLORWAYS[key];
      this.enamelMaterials.forEach(m => m.color.setHex(cw.body));
      this.enamelDarkMaterials.forEach(m => m.color.setHex(cw.bodyDark));
      this.enamelInnerMaterials.forEach(m => m.color.setHex(cw.bodyInner));
      this.feltMaterials.forEach(m => m.color.setHex(cw.felt));
      this.accentMaterials.forEach(m => m.color.setHex(cw.accent));
      if (this.nickelMat) this.nickelMat.color.setHex(cw.nickel);

      if (this.drumCapMat) {
        if (this.drumCapMat.map) this.drumCapMat.map.dispose();
        this.drumCapMat.map = this._makeDrumCapEmblemTexture(cw);
        this.drumCapMat.needsUpdate = true;
      }

      if (this.paperTableDecalMat) {
        if (this.paperTableDecalMat.map) this.paperTableDecalMat.map.dispose();
        this.paperTableDecalMat.map = this._makePaperTableDecalTexture(cw);
        this.paperTableDecalMat.needsUpdate = true;
      }

      if (this.frontDecalMat) {
        if (this.frontDecalMat.map) this.frontDecalMat.map.dispose();
        this.frontDecalMat.map = this._makeFrontRailDecalTexture(cw);
        this.frontDecalMat.needsUpdate = true;
      }

      this.keyMeshes.forEach((entry, code) => {
        if (code === 'Space') return;
        if (entry.capMat.map) entry.capMat.map.dispose();
        entry.capMat.map = this._makeKeycapTexture(entry.def, cw);
        entry.capMat.needsUpdate = true;
      });
    }

    setInkColor(color) {
      const inks = global.INK_COLORS;
      const def = inks && inks[color];
      this.inkColor = def ? color : 'black';
      if (this.ribbonMat) {
        this.ribbonMat.color.setHex(def ? def.ribbon : (this.inkColor === 'red' ? 0x8f1f1c : 0x151314));
      }
    }

    setCameraPreset(presetName, immediate = false) {
      const p = CAMERA_PRESETS[presetName];
      if (!p) return;
      this.camPreset = presetName;
      this.camDesiredTarget.set(p.target.x, p.target.y, p.target.z);
      const offset = new THREE.Vector3(p.pos.x - p.target.x, p.pos.y - p.target.y, p.pos.z - p.target.z);
      this.camDesiredSpherical.setFromVector3(offset);
      if (immediate) {
        this.camTarget.copy(this.camDesiredTarget);
        this.camSpherical.copy(this.camDesiredSpherical);
        this.camOffset.setFromSpherical(this.camSpherical);
        this.camera.position.copy(this.camTarget).add(this.camOffset);
        this.camera.lookAt(this.camTarget);
      }
    }

    isReturning() {
      return Boolean(this.returnAnim);
    }

    syncCarriageImmediate() {
      this.returnAnim = null;
      this._returnCallbacks = [];
      this._updateCarriageTargets();
      this.carriageX = this.carriageTargetX;
      this.paperFeedV = this.paperTargetFeedV;
      this.carriageGroup.position.x = this.carriageX;
      this._deformPaperForFeed(this.paperMesh.geometry, this.paperFeedV);
    }

    setMoveMode(val) {
      this.moveMode = Boolean(val);
      this.canvas.style.cursor = this.moveMode ? 'move' : 'grab';
    }

    _updateCarriageTargets(useStrikeCenter = false) {
      const px = (useStrikeCenter || this.strikeHoldTimer > 0)
        ? this.paper.lastGlyphCenterX
        : this.paper.cursorX;
      const u = px / this.paper.width;
      const localX = (u - 0.5) * this.paperW;
      this.carriageTargetX = -localX;

      const f = this.paper.getFontDef();
      const baselinePx = this.paper.marginTop + this.paper.cursorLine * this.paper.lineHeight + this.paper.lineHeight * f.baselineOffset;
      const vFromTop = baselinePx / this.paper.height;
      this.paperTargetFeedV = this.paperH * (vFromTop - 0.5);
    }

    triggerKeyStrike(code, ch, opts = {}) {
      const lookupCode = code || Thai.findKeyCodeForChar(ch);
      if (lookupCode && this.keyMeshes.has(lookupCode)) {
        const k = this.keyMeshes.get(lookupCode);
        k.press = 1.0;
      }

      if (opts.isReturn) {
        return;
      }

      this.strikeHoldTimer = 0.09;
      this._updateCarriageTargets(true);
      this.carriageX = this.carriageTargetX;
      this.carriageGroup.position.x = this.carriageX;

      if (opts.isSpace) {
        this.spoolAngle -= 0.08;
        return;
      }

      let barIdx = Math.floor(this.typebars.length * 0.5);
      if (lookupCode && Thai.CODE_META[lookupCode]) {
        const meta = Thai.CODE_META[lookupCode];
        const frac = meta.col / Math.max(1, meta.colCount - 1);
        barIdx = Math.round(frac * (this.typebars.length - 1));
      } else if (ch) {
        barIdx = ch.charCodeAt(0) % this.typebars.length;
      }

      const bar = this.typebars[Math.max(0, Math.min(this.typebars.length - 1, barIdx))];
      bar.active = true;
      bar.progress = 0.0;

      this.ribbonLift = 1.0;
      if (!opts.isDeadKey) {
        this.spoolAngle -= 0.14;
      }
      this.bodyRecoil = 1.0;
    }

    triggerCarriageReturn(onComplete) {
      if (typeof onComplete === 'function') {
        this._returnCallbacks.push(onComplete);
      }

      const startX = this.carriageX;
      const startFeedV = this.paperFeedV;
      const startPlaten = this.platenAngle;

      this._updateCarriageTargets();
      const endX = this.carriageTargetX;
      const endFeedV = this.paperTargetFeedV;
      const endPlaten = startPlaten - 0.52;

      const dist = Math.abs(endX - startX);
      // Physical timing scales with distance traveled across the carriage rail:
      // 1. Lever pull + ratcheting platen paper feed (0 -> feedDur)
      // 2. Heavy carriage slide back to left margin (slideStart -> slideEnd)
      // 3. Left margin stop thud & damped spring bounce (slideEnd -> totalDur)
      const feedDur = 0.17;
      const slideStart = 0.11;
      const slideDur = Math.max(0.24, Math.min(0.62, 0.20 + dist * 0.125));
      const slideEnd = slideStart + slideDur;
      const settleDur = 0.13;
      const totalDur = slideEnd + settleDur;

      this.returnAnim = {
        elapsed: 0,
        startX,
        endX,
        startFeedV,
        endFeedV,
        startPlaten,
        endPlaten,
        feedDur,
        slideStart,
        slideEnd,
        slideDur,
        settleDur,
        totalDur,
        stopHit: false
      };

      this.platenAngle = endPlaten;
      this.bodyRecoil = 0.35;
      return Math.round(totalDur * 1000);
    }

    triggerPaperFeedReset() {
      this._updateCarriageTargets();
      this.platenAngle -= 1.8;
    }

    _initInteraction() {
      let dragging = false;
      let panMode = false;
      let moved = false;
      let lastX = 0;
      let lastY = 0;
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      const rightVec = new THREE.Vector3();
      const upVec = new THREE.Vector3();

      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      this.canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        panMode = (e.button === 2 || e.button === 1 || e.shiftKey || this.moveMode);
        lastX = e.clientX;
        lastY = e.clientY;
        this.canvas.setPointerCapture(e.pointerId);
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
        lastX = e.clientX;
        lastY = e.clientY;

        if (panMode) {
          const panSpeed = this.camDesiredSpherical.radius * 0.00145;
          rightVec.setFromMatrixColumn(this.camera.matrix, 0);
          upVec.setFromMatrixColumn(this.camera.matrix, 1);
          this.camDesiredTarget.addScaledVector(rightVec, -dx * panSpeed);
          this.camDesiredTarget.addScaledVector(upVec, dy * panSpeed);
        } else {
          this.camDesiredSpherical.theta -= dx * 0.0065;
          this.camDesiredSpherical.phi = Math.max(0.24, Math.min(1.48, this.camDesiredSpherical.phi - dy * 0.0055));
        }
      });

      this.canvas.addEventListener('pointerup', (e) => {
        dragging = false;
        panMode = false;
        this.canvas.releasePointerCapture(e.pointerId);
        if (!moved && e.button === 0 && !this.moveMode) {
          const rect = this.canvas.getBoundingClientRect();
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, this.camera);

          const leverHits = raycaster.intersectObjects(this.leverPivot.children, true);
          if (leverHits.length > 0 && this.onKeyClick) {
            this.onKeyClick({ code: 'Enter', isLever: true });
            return;
          }

          const keyHits = raycaster.intersectObjects(this.keyPickables, false);
          if (keyHits.length > 0 && this.onKeyClick) {
            this.onKeyClick(keyHits[0].object.userData.keyDef);
          }
        }
      });

      this.canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.camDesiredSpherical.radius = Math.max(1.8, Math.min(16.0, this.camDesiredSpherical.radius + e.deltaY * 0.0045));
      }, { passive: false });

      window.addEventListener('keydown', (e) => {
        if (this.moveMode || e.altKey) {
          const k = e.key.toLowerCase();
          if (['w', 'a', 's', 'd', 'q', 'e'].includes(k)) {
            this._pressedKeys.add(k);
          }
        }
      });
      window.addEventListener('keyup', (e) => {
        this._pressedKeys.delete(e.key.toLowerCase());
      });
      window.addEventListener('blur', () => {
        this._pressedKeys.clear();
      });
    }

    _onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    _loop(now) {
      this._rafId = requestAnimationFrame(this._loop);
      const dt = Math.min(0.05, (now - this.lastTime) * 0.001);
      this.lastTime = now;

      this.strikeHoldTimer = Math.max(0, this.strikeHoldTimer - dt);
      this._updateCarriageTargets();

      if (this._pressedKeys.size > 0) {
        const moveSpeed = 3.8 * dt;
        const fwd = new THREE.Vector3();
        this.camera.getWorldDirection(fwd);
        fwd.y = 0;
        if (fwd.lengthSq() > 0.0001) fwd.normalize();
        const right = new THREE.Vector3().crossVectors(fwd, THREE.Object3D.DEFAULT_UP).normalize();
        if (this._pressedKeys.has('w')) this.camDesiredTarget.addScaledVector(fwd, moveSpeed);
        if (this._pressedKeys.has('s')) this.camDesiredTarget.addScaledVector(fwd, -moveSpeed);
        if (this._pressedKeys.has('d')) this.camDesiredTarget.addScaledVector(right, moveSpeed);
        if (this._pressedKeys.has('a')) this.camDesiredTarget.addScaledVector(right, -moveSpeed);
        if (this._pressedKeys.has('e')) this.camDesiredTarget.y += moveSpeed * 0.75;
        if (this._pressedKeys.has('q')) this.camDesiredTarget.y -= moveSpeed * 0.75;
      }

      if (this.returnAnim) {
        // 3-phase physical mechanical carriage return animation
        const ra = this.returnAnim;
        ra.elapsed += dt;
        const t = ra.elapsed;

        // Phase 1: Ratcheting vertical paper feed & platen cylinder rotation
        const feedP = Math.max(0, Math.min(1, t / ra.feedDur));
        // Slight 2-step mechanical ratchet easing on the paper roll
        const ratchet = feedP < 0.5
          ? (feedP * 2) * (feedP * 2) * 0.45
          : 0.45 + (1 - Math.pow(1 - (feedP - 0.5) * 2, 2)) * 0.55;
        this.paperFeedV = ra.startFeedV + (ra.endFeedV - ra.startFeedV) * ratchet;
        const curPlaten = ra.startPlaten + (ra.endPlaten - ra.startPlaten) * ratchet;
        this.platenMesh.rotation.x = curPlaten;

        // Phase 2: Heavy carriage momentum slide back to left margin
        if (t < ra.slideStart) {
          this.carriageX = ra.startX;
        } else if (t < ra.slideEnd) {
          const sp = (t - ra.slideStart) / ra.slideDur;
          // Smooth physical ease-in-out momentum from lever throw
          const ease = sp < 0.5
            ? 2 * sp * sp
            : 1 - Math.pow(-2 * sp + 2, 2) / 2;
          this.carriageX = ra.startX + (ra.endX - ra.startX) * ease;
        } else {
          // Phase 3: Margin-stop clunk + tiny damped mechanical spring settle!
          if (!ra.stopHit) {
            ra.stopHit = true;
            this.bodyRecoil = 0.85;
          }
          const bp = Math.min(1, (t - ra.slideEnd) / ra.settleDur);
          const bounce = Math.sin(bp * Math.PI * 2.0) * (1 - bp) * 0.032;
          this.carriageX = ra.endX + bounce;
        }

        // Return lever pulls inward smoothly, holds through the throw, then releases back!
        let leverRot = 0;
        if (t < ra.feedDur) {
          const lp = t / ra.feedDur;
          leverRot = (1 - Math.pow(1 - lp, 3)) * 0.58;
        } else if (t < ra.slideEnd) {
          leverRot = 0.58 - ((t - ra.feedDur) / Math.max(0.01, ra.slideEnd - ra.feedDur)) * 0.14;
        } else {
          const rp = Math.min(1, (t - ra.slideEnd) / ra.settleDur);
          leverRot = 0.44 * Math.pow(1 - rp, 2);
        }
        this.leverPivot.rotation.y = leverRot;

        this.carriageGroup.position.x = this.carriageX;
        this._deformPaperForFeed(this.paperMesh.geometry, this.paperFeedV);

        if (t >= ra.totalDur) {
          this.carriageX = ra.endX;
          this.paperFeedV = ra.endFeedV;
          this.platenMesh.rotation.x = ra.endPlaten;
          this.leverPivot.rotation.y = 0;
          this.carriageGroup.position.x = this.carriageX;
          this._deformPaperForFeed(this.paperMesh.geometry, this.paperFeedV);
          this.returnAnim = null;
          const cbs = this._returnCallbacks.splice(0);
          cbs.forEach((fn) => {
            try { fn(); } catch (_) {}
          });
        }
      } else {
        const carriageLerp = 1 - Math.exp(-18 * dt);
        this.carriageX += (this.carriageTargetX - this.carriageX) * carriageLerp;
        this.paperFeedV += (this.paperTargetFeedV - this.paperFeedV) * (1 - Math.exp(-14 * dt));
        this.carriageGroup.position.x = this.carriageX;
        this._deformPaperForFeed(this.paperMesh.geometry, this.paperFeedV);

        this.platenMesh.rotation.x += (this.platenAngle - this.platenMesh.rotation.x) * (1 - Math.exp(-12 * dt));
        this.leverSwing = Math.max(0, this.leverSwing - dt * 3.8);
        this.leverPivot.rotation.y = Math.sin(this.leverSwing * Math.PI) * 0.52;
      }

      // Drum top emblem rotates subtly on keypresses
      this.leftSpool.rotation.z += (this.spoolAngle - this.leftSpool.rotation.z) * (1 - Math.exp(-10 * dt));
      this.rightSpool.rotation.z = this.leftSpool.rotation.z;

      this.ribbonLift = Math.max(0, this.ribbonLift - dt * 8.5);
      this.ribbonGroup.position.y = (this.strikeY - 0.18) + Math.sin(this.ribbonLift * Math.PI * 0.5) * 0.22;

      this.bodyRecoil = Math.max(0, this.bodyRecoil - dt * 15);
      this.machineGroup.position.y = -Math.sin(this.bodyRecoil * Math.PI) * 0.011;
      this.carriageGroup.position.z = -Math.sin(this.bodyRecoil * Math.PI) * 0.014;

      this.keyMeshes.forEach((k) => {
        if (k.press > 0.001) {
          k.press = Math.max(0, k.press - dt * 9.5);
          k.group.position.y = k.restY - Math.sin(k.press * Math.PI * 0.85) * 0.092;
        } else {
          k.group.position.y = k.restY;
        }
      });

      for (let i = 0; i < this.typebars.length; i++) {
        const bar = this.typebars[i];
        if (!bar.active) continue;
        bar.progress += dt * bar.speed;
        if (bar.progress >= 2.0) {
          bar.active = false;
          bar.progress = 0;
          bar.pivot.quaternion.copy(bar.restQuat);
        } else {
          let k;
          if (bar.progress < 1.0) {
            const t = bar.progress;
            k = 1 - Math.pow(1 - t, 3);
          } else {
            const t = bar.progress - 1.0;
            k = 1 - t * t;
          }
          bar.pivot.quaternion.slerpQuaternions(bar.restQuat, bar.targetQuat, k);
        }
      }

      const camLerp = 1 - Math.exp(-7.5 * dt);
      this.camTarget.lerp(this.camDesiredTarget, camLerp);
      this.camSpherical.radius += (this.camDesiredSpherical.radius - this.camSpherical.radius) * camLerp;
      this.camSpherical.phi += (this.camDesiredSpherical.phi - this.camSpherical.phi) * camLerp;
      this.camSpherical.theta += (this.camDesiredSpherical.theta - this.camSpherical.theta) * camLerp;

      this.camOffset.setFromSpherical(this.camSpherical);
      this.camera.position.copy(this.camTarget).add(this.camOffset);
      this.camera.lookAt(this.camTarget);

      this.renderer.render(this.scene, this.camera);
    }

    dispose() {
      if (this._rafId) cancelAnimationFrame(this._rafId);
      if (this._envRT) this._envRT.dispose();
      window.removeEventListener('resize', this._onResize);
      this.renderer.dispose();
    }
  }

  global.TypewriterScene = TypewriterScene;
  global.COLORWAYS = COLORWAYS;
})(window);
