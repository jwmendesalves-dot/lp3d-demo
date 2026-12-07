/* LP 3D · fundo 3D da abertura (three.js). Três looks do Atlas de motions 3D:
     "vidro"      peças de vidro de verdade (transmissão, refração, verniz) sobre manchas da cor de destaque
     "particulas" enxame de partículas: esfera que abre em disco conforme a página rola
     "rede"       rede de nós que respira, com pulsos da cor de destaque correndo nas linhas
   Regras herdadas: tempo determinístico (sem Math.random), tom neutro (NeutralToneMapping), luz principal
   55° fora do eixo + contraluz, nada entre a lente e o herói, pausa fora da tela, pixel ratio limitado.
   Carregado pelo cenas.js só quando config.js tem fundo3d. Se falhar, a página segue sem ele. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

function semente(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function cssCor(nome, reserva) { var v = getComputedStyle(document.documentElement).getPropertyValue(nome).trim(); return new THREE.Color(/^#|^rgb/.test(v) ? v : reserva); }
var suave = function (x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function iniciar(canvas, opcoes) {
  var look = opcoes.look || "vidro", parado = !!opcoes.parado, celular = innerWidth < 760;
  var rnd = semente(1977);
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  var FUNDO = cssCor("--fundo", "#f3eee8"), FUNDO2 = cssCor("--fundo2", "#e9e1d7"), TINTA = cssCor("--tinta", "#1d1a17"), DESTAQUE = cssCor("--destaque", "#b0764f");
  var escuro = FUNDO.getHSL({}).l < 0.4;
  var scene = new THREE.Scene(); scene.background = FUNDO.clone();
  var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100); camera.position.set(0, 0, 10);
  var prog = 0, px = 0, py = 0, cx = 0, cy = 0, atualiza = function () {};

  /* ------------------------------------------------------------ VIDRO */
  if (look === "vidro") {
    var pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;                       // 0,5–0,6 dá contraste; 0,95 achata
    var key = new THREE.DirectionalLight(0xffffff, 3); key.position.set(6, 5, 7); scene.add(key);
    var rim = new THREE.DirectionalLight(0xdfe8ff, 1.3); rim.position.set(-5, 3, -6); scene.add(rim);
    // manchas atrás do vidro: o vidro precisa de algo para refratar (vidro sobre o vazio vira mancha branca)
    var manchas = [];
    [[DESTAQUE.clone().lerp(FUNDO, 0.3), 1.5, -2.6, 1.4, -4], [FUNDO2.clone().lerp(DESTAQUE, 0.3), 2.0, 2.8, -1.2, -5], [DESTAQUE.clone().lerp(FUNDO, 0.55), 1.1, 0.4, 2.6, -4.5]].forEach(function (m) {
      var mat = new THREE.MeshStandardMaterial({ color: m[0], emissive: m[0], emissiveIntensity: escuro ? 0.7 : 0.15, roughness: 1 });
      var s = new THREE.Mesh(new THREE.SphereGeometry(m[1], 48, 32), mat); s.position.set(m[2], m[3], m[4]); scene.add(s); manchas.push(s);
    });
    var vidro = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05, transmission: 1, thickness: 1.4, ior: 1.45,
      clearcoat: 1, clearcoatRoughness: 0.04, attenuationColor: DESTAQUE.clone().lerp(new THREE.Color(1, 1, 1), 0.55), attenuationDistance: 3.5, dispersion: 4, specularIntensity: 1 });
    var pecas = [
      new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.42, 64, 160), vidro),
      new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.3, 16, 48), vidro),
      new THREE.Mesh(new THREE.SphereGeometry(0.62, 64, 48), vidro),
      new THREE.Mesh(new THREE.TorusKnotGeometry(0.55, 0.19, 220, 32), vidro)
    ];
    // ao redor da pessoa (o centro fica livre para a foto)
    var base = celular ? [[-1.7, 2.7, 0.6], [1.9, 1.6, 0.2], [-2.0, -0.4, -0.4], [1.6, 3.6, -0.6]] : [[-4.1, 1.5, 0.5], [3.9, 2.0, 0.0], [-3.2, -1.7, -0.3], [4.4, -1.2, -0.8]];
    pecas.forEach(function (p, i) { p.position.set(base[i][0], base[i][1], base[i][2]); p.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); p.userData.f = 0.6 + rnd() * 0.5; scene.add(p); });
    atualiza = function (t) {
      pecas.forEach(function (p, i) {
        var b = base[i], abre = 1 + prog * 0.55;
        p.position.set(b[0] * abre, b[1] + Math.sin(t * 0.5 * p.userData.f + i) * 0.18 + prog * (i % 2 ? 1.2 : -0.6), b[2] + prog * 1.5);
        p.rotation.x += 0.0025 * p.userData.f; p.rotation.y += 0.0035 * p.userData.f;
      });
      manchas.forEach(function (m, i) { m.position.x += Math.sin(t * 0.3 + i * 2) * 0.004; m.position.y += Math.cos(t * 0.25 + i) * 0.004; });
    };
  }

  /* ------------------------------------------------------------ PARTÍCULAS */
  if (look === "particulas") {
    var N = celular ? 2600 : 5200, A = new Float32Array(N * 3), B = new Float32Array(N * 3), atraso = new Float32Array(N), cor = new Float32Array(N);
    var ouro = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ouro * i, R = 3.1 + (rnd() - 0.5) * 0.14;
      A[i * 3] = Math.cos(th) * r * R; A[i * 3 + 1] = y * R; A[i * 3 + 2] = Math.sin(th) * r * R;
      var raio = 2.2 + Math.pow(rnd(), 0.7) * 4.2, ang = rnd() * Math.PI * 2 + raio * 0.55;   // disco em espiral
      B[i * 3] = Math.cos(ang) * raio; B[i * 3 + 1] = (rnd() - 0.5) * 0.25; B[i * 3 + 2] = Math.sin(ang) * raio;
      atraso[i] = rnd() * 0.35; cor[i] = rnd() < 0.09 ? 1 : 0;
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(A, 3)); g.setAttribute("posB", new THREE.BufferAttribute(B, 3));
    g.setAttribute("atraso", new THREE.BufferAttribute(atraso, 1)); g.setAttribute("quente", new THREE.BufferAttribute(cor, 1));
    var mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uProg: { value: 0 }, uT: { value: 0 }, uTinta: { value: TINTA }, uDest: { value: DESTAQUE }, uPx: { value: renderer.getPixelRatio() } },
      vertexShader: "attribute vec3 posB; attribute float atraso; attribute float quente; uniform float uProg, uT, uPx; varying float vQ; varying float vA;" +
        "void main(){ float k = smoothstep(atraso, atraso + 0.65, uProg); vec3 p = mix(position, posB, k);" +
        " p += 0.06 * vec3(sin(uT*0.7 + position.y*2.0), cos(uT*0.6 + position.x*2.0), sin(uT*0.5 + position.z*2.0));" +
        " vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; vQ = quente;" +
        " gl_PointSize = (quente > 0.5 ? 7.0 : 4.2) * uPx * (6.0 / max(-mv.z, 0.1)); vA = clamp(1.4 - (-mv.z - 6.0) * 0.12, 0.25, 1.0); }",
      fragmentShader: "uniform vec3 uTinta, uDest; varying float vQ; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;" +
        " float a = smoothstep(0.5, 0.18, d); gl_FragColor = vec4(mix(uTinta, uDest, vQ), a * vA * (vQ > 0.5 ? 1.0 : 0.72)); }"
    });
    var nuvem = new THREE.Points(g, mat); nuvem.position.y = celular ? 1.5 : 0.5; scene.add(nuvem);
    atualiza = function (t) {
      mat.uniforms.uT.value = t; mat.uniforms.uProg.value = suave(prog * 1.25);
      nuvem.rotation.y = t * 0.06 + prog * 1.4; nuvem.rotation.x = 0.35 + prog * 0.5;
    };
  }

  /* ------------------------------------------------------------ REDE */
  if (look === "rede") {
    var M = celular ? 54 : 96, nos = [], LIM = celular ? 1.9 : 1.7;
    for (var k = 0; k < M; k++) nos.push({ b: new THREE.Vector3((rnd() - 0.5) * (celular ? 6 : 12), (rnd() - 0.5) * 7, (rnd() - 0.5) * 4), f: 0.4 + rnd() * 0.6, ph: rnd() * 6.28, p: new THREE.Vector3() });
    var esf = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: TINTA }), M); scene.add(esf);
    var maxL = M * 8, lp = new Float32Array(maxL * 6), lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    var linhas = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: TINTA, transparent: true, opacity: escuro ? 0.28 : 0.16 })); scene.add(linhas);
    var NP = 8, pulsos = [], pm2 = new THREE.MeshBasicMaterial({ color: DESTAQUE });
    for (var q = 0; q < NP; q++) { var pu = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), pm2); scene.add(pu); pulsos.push({ m: pu, de: Math.floor(rnd() * M), para: -1, s: 0, v: 0.6 + rnd() * 0.5 }); }
    var mx = new THREE.Matrix4(), grupoRot = 0;
    atualiza = function (t, dt) {
      nos.forEach(function (n, i) { n.p.set(n.b.x + Math.sin(t * 0.35 * n.f + n.ph) * 0.25, n.b.y + Math.cos(t * 0.3 * n.f + n.ph) * 0.25, n.b.z); n.p.y += prog * (n.b.x > 0 ? 1 : -1) * 0.8; mx.makeTranslation(n.p.x, n.p.y, n.p.z); esf.setMatrixAt(i, mx); });
      esf.instanceMatrix.needsUpdate = true;
      var c = 0;
      for (var a = 0; a < M && c < maxL; a++) for (var b = a + 1; b < M && c < maxL; b++) {
        if (nos[a].p.distanceTo(nos[b].p) < LIM) { lp.set([nos[a].p.x, nos[a].p.y, nos[a].p.z, nos[b].p.x, nos[b].p.y, nos[b].p.z], c * 6); c++; }
      }
      lg.setDrawRange(0, c * 2); lg.attributes.position.needsUpdate = true;
      pulsos.forEach(function (p) {
        if (p.para < 0 || p.s >= 1) {                       // chegou: escolhe o vizinho mais perto que não seja a origem
          if (p.para >= 0) p.de = p.para;
          var melhor = -1, dist = 1e9, o = nos[p.de].p;
          for (var j = 0; j < M; j++) { if (j === p.de) continue; var d = o.distanceTo(nos[j].p); if (d < LIM && d < dist && (j * 7 + Math.floor(t)) % 3) { dist = d; melhor = j; } }
          p.para = melhor < 0 ? (p.de + 1) % M : melhor; p.s = 0;
        }
        p.s += dt * p.v; p.m.position.lerpVectors(nos[p.de].p, nos[p.para].p, suave(p.s));
      });
      grupoRot = t * 0.03; esf.rotation.y = linhas.rotation.y = grupoRot;
      pulsos.forEach(function (p) { p.m.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), grupoRot); });
    };
  }

  /* ------------------------------------------------------------ laço, tamanho, pausa */
  function tamanho() {
    var w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  tamanho(); new ResizeObserver(tamanho).observe(canvas);
  var visivel = true, rodando = false, t0 = performance.now(), ult = t0;
  function quadro(agora) {
    var t = (agora - t0) / 1000, dt = Math.min(0.05, (agora - ult) / 1000); ult = agora;
    cx += (px - cx) * 0.05; cy += (py - cy) * 0.05;                   // câmera segue o dedo/mouse com atraso
    camera.position.set(cx * 0.6, -cy * 0.35 - prog * 0.6, 10 + prog * 2.2); camera.lookAt(0, 0.3 - prog * 0.4, 0);
    atualiza(t, dt); renderer.render(scene, camera);
    if (visivel && !parado) requestAnimationFrame(quadro); else rodando = false;
  }
  function liga() { if (!rodando && !parado) { rodando = true; ult = performance.now(); requestAnimationFrame(quadro); } }
  new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) liga(); }).observe(canvas);
  if (parado) { atualiza(1.5, 0.016); renderer.render(scene, camera); } else liga();
  canvas.classList.add("on");
  return {
    progresso: function (p) { prog = p; if (parado) { atualiza(1.5, 0.016); renderer.render(scene, camera); } },
    ponteiro: function (x, y) { px = x; py = y; }
  };
}
