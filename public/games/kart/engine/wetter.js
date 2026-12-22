// Wetter und Tageszeit: legt sich über jede fertig gebaute Strecke, ohne dass die Strecke davon wissen muss.
// Sonne + Tag lässt alles so, wie die Strecke es selbst vorgibt (auch deren eigenen Abendhimmel).
// Sonst: eigener Himmel, eigenes Licht, Nebelfarbe, Niederschlag, Schnee auf allem, was nach oben zeigt,
// nasse Straße, nachts leuchtende Fenster, Laternen und Scheinwerfer.
// Sparsam für die Iris 540: keine echten Zusatzlichter, der Scheinwerfer des eigenen Karts wird im Shader gerechnet.
import * as THREE from 'three';
import { VC_MAT, VC_MAT_FLAT } from './bake.js';
import { propGeometry } from './props.js';

// oben/fog = Himmel oben und am Horizont, sicht = Anteil der Sichtweite der Strecke
const STIMMUNG = {
  'sonne-nacht': { oben: '#0a1136', fog: '#2b3768', hemi: ['#93a6ff', '#37426e', 1.15], sonne: ['#c3d0ff', 0.75], sicht: 0.9, sterne: true },
  'regen-tag': { oben: '#66768a', fog: '#9fadba', hemi: ['#dde7f2', '#6f7f70', 1.65], sonne: ['#e8eef5', 0.4], sicht: 0.82 },
  'regen-nacht': { oben: '#0b1024', fog: '#252e4a', hemi: ['#8598d8', '#333c5c', 1.15], sonne: ['#b3c0ea', 0.35], sicht: 0.78 },
  'schnee-tag': { oben: '#a3b6ca', fog: '#d6e1ea', hemi: ['#ffffff', '#aabdd2', 1.5], sonne: ['#fff3e2', 0.9], sicht: 0.78 },
  'schnee-nacht': { oben: '#161e44', fog: '#424f7c', hemi: ['#96a8f0', '#4a5788', 1.0], sonne: ['#c3d0ff', 0.55], sicht: 0.75 },
};
// Farben in den Bauteilen, die nachts leuchten: Fensterglas warm, Lampenköpfe in ihrer eigenen Farbe
const FENSTER = ['#9bd4ff', '#6fb7e8', '#6fa8d0'], LAMPEN = ['#fff6c2', '#fff0b8', '#ffe2a0'];
const glsl = (h) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const gleich = (list) => list.map((h) => `step(distance(color, ${glsl(h)}), 0.012)`).join(' + ');

const U = { wLampe: { value: new THREE.Vector3(0, -999, 0) }, wRichtung: { value: new THREE.Vector3(0, 0, 1) } };

function patch(mat, art, nacht, strasse) {
  const an = art !== 'sonne' || nacht;
  mat.onBeforeCompile = !an ? () => {} : (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wPos; varying float wOben; varying float wGlut;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
        #ifdef USE_INSTANCING
          wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
        #endif
        wPos = (modelMatrix * wp).xyz; wOben = normalize(mat3(modelMatrix) * wn).y;
        wGlut = ${nacht && !strasse ? `min(1.0, ${gleich(FENSTER)}) + 2.0 * min(1.0, ${gleich(LAMPEN)})` : '0.0'};`);
    let farbe = '', licht = '';
    if (art === 'schnee') {
      // Schnee liegt auf allem, was nach oben zeigt; auf der Straße festgefahren und fleckig
      farbe = strasse
        ? `float wf = 0.5 + 0.5 * sin(wPos.x * 0.31 + sin(wPos.z * 0.23) * 2.0) * sin(wPos.z * 0.37 + sin(wPos.x * 0.19) * 2.0);
           diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.70, 0.80), smoothstep(0.4, 0.8, wOben) * (0.35 + 0.5 * wf));`
        : 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.84, 0.89, 0.96), smoothstep(0.05, 0.5, wOben) * 0.93);';
    } else if (art === 'regen') {
      farbe = `diffuseColor.rgb *= ${strasse ? '0.55' : '0.82'};`;
      if (strasse) licht = `
        float wp1 = smoothstep(0.1, 0.6, sin(wPos.x * 0.21 + sin(wPos.z * 0.17) * 2.0) * sin(wPos.z * 0.27 + sin(wPos.x * 0.13) * 2.0));
        float wfr = pow(1.0 - clamp(normalize(cameraPosition - wPos).y, 0.0, 1.0), 4.0);
        outgoingLight = mix(outgoingLight, fogColor * 1.15, wfr * (0.35 + 0.5 * wp1));`;
    }
    if (nacht) licht += `
        vec3 wd = wPos - wLampe; float wl = length(wd);
        float wk = smoothstep(0.80, 0.97, dot(wd / wl, wRichtung)) * pow(max(0.0, 1.0 - wl / 62.0), 1.5) * smoothstep(1.0, 5.0, wl);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.92, 0.72) * (wk * ${art === 'schnee' ? '0.85' : '1.4'} + ${art === 'schnee' ? '0.12' : '0.22'} * max(0.0, 1.0 - wl / 14.0));
        outgoingLight += wGlut < 1.5 ? vec3(1.0, 0.62, 0.22) * wGlut * 0.85 : vec3(1.0, 0.88, 0.55);`;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 wPos; varying float wOben; varying float wGlut; uniform vec3 wLampe; uniform vec3 wRichtung;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${farbe}`)
      .replace('#include <opaque_fragment>', `${licht.replace('wGlut < 1.5 ?', 'wGlut < 0.01 ? vec3(0.0) : wGlut < 1.5 ?')}\n#include <opaque_fragment>`);
  };
  const key = an ? `wetter-${art}-${nacht}-${strasse}` : 'wetter-aus';
  mat.customProgramCacheKey = () => key;
  mat.needsUpdate = true;
}
const STRASSE = VC_MAT.clone();

// ---------- Niederschlag: Kasten um die Kamera, Tropfen laufen im Shader im Kreis -----------------
const KASTEN = new THREE.Vector3(56, 30, 56);
const umlauf = `uniform vec3 wV; uniform vec3 wK;
  vec3 ort(vec3 p) { return mod(p * wK + wV - cameraPosition + wK * 0.5, wK) - wK * 0.5; }`;
function niederschlag(art) {
  const schnee = art === 'schnee', n = schnee ? 1600 : 750;
  const geo = new THREE.BufferGeometry(), pos = [], eck = [];
  for (let i = 0; i < n; i++) {
    const p = [Math.random(), Math.random(), Math.random()];
    if (schnee) pos.push(...p);
    else for (const e of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { pos.push(...p); eck.push(...e); }
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (!schnee) geo.setAttribute('eck', new THREE.Float32BufferAttribute(eck, 2));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { wV: { value: new THREE.Vector3() }, wK: { value: KASTEN }, hoehe: { value: 1080 }, farbe: { value: new THREE.Color() } },
    vertexShader: schnee ? `${umlauf} uniform float hoehe; varying float a;
      void main() { vec3 r = ort(position); float d = length(r); a = smoothstep(1.5, 4.0, d) * (1.0 - smoothstep(20.0, 28.0, d));
        gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + r, 1.0); gl_PointSize = clamp(hoehe * 0.14 / d, 2.0, hoehe * 0.02); }`
      : `${umlauf} attribute vec2 eck; varying float a;
      void main() { vec3 r = ort(position); float d = length(r); a = smoothstep(1.5, 4.0, d) * (1.0 - smoothstep(20.0, 28.0, d)) * (1.0 - eck.y * 0.7);
        vec3 fall = normalize(vec3(0.12, -1.0, 0.05)), q = normalize(cross(fall, r));
        r += q * eck.x * (0.008 + 0.0011 * d) - fall * eck.y * 1.3;
        gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + r, 1.0); }`,
    fragmentShader: `uniform vec3 farbe; varying float a;
      void main() { ${schnee ? 'float s = 1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5));' : 'float s = 0.5;'} gl_FragColor = vec4(farbe, a * s);
        #include <colorspace_fragment>
      }`,
  });
  const m = schnee ? new THREE.Points(geo, mat) : new THREE.Mesh(geo, mat);
  m.frustumCulled = false; m.renderOrder = 10;
  m.userData = { schnee, n: geo.attributes.position.count };
  return m;
}

// ---------- Lichtflecken (additiv, Farbe läuft nach außen auf Schwarz aus) -------------------------
const leuchtMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const C = (h, f = 1) => new THREE.Color(h).multiplyScalar(f).toArray();
function scheibe(pos, col, x, y, z, r, farbe, liegend) {
  const n = 14, k = C(farbe);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
    const P = (w) => (liegend ? [x + Math.cos(w) * r, y, z + Math.sin(w) * r] : [x + Math.cos(w) * r, y + Math.sin(w) * r, z]);
    pos.push(x, y, z, ...P(a), ...P(b)); col.push(...k, 0, 0, 0, 0, 0, 0);
  }
}
const geoAus = (pos, col) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
const laternenGeo = (() => { const p = [], c = []; scheibe(p, c, 0, 0.3, 1.3, 6.5, '#6e5226', true); return geoAus(p, c); })();
const kartLichtGeo = (() => {
  const p = [], c = [];
  for (const x of [-0.6, 0.6]) { scheibe(p, c, x, 0.75, 2.75, 0.4, '#fff2c0', false); scheibe(p, c, x * 1.3, 0.85, -1.95, 0.24, '#d8281a', false); }
  // Lichtkegel auf der Straße
  const nah = C('#ffe9b0', 0.14), s = [0, 0, 0];
  const K = [[0, 2.6, nah], [-1.1, 2.6, s], [-5, 17, s], [0, 17, s], [5, 17, s], [1.1, 2.6, s]];
  for (const [a, b, d] of [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]]) for (const i of [a, b, d]) { p.push(K[i][0], 0.25, K[i][1]); c.push(...K[i][2]); }
  return geoAus(p, c);
})();
// Gischt bzw. Schneestaub hinter den Rädern
const gischtGeo = (() => {
  const v = [], R = (a, b) => a + Math.random() * (b - a);
  for (const x0 of [-1.15, 1.15]) for (let i = 0; i < 26; i++) {
    const t = Math.random(), x = x0 + R(-0.5, 0.5) * (0.4 + t), y = R(0.05, 1.1) * (0.3 + t), z = -1.7 - t * 2.6, r = R(0.04, 0.09), w = R(0, 6.283);
    for (const a of [0, 2.1, 4.2]) v.push(x + Math.cos(w + a) * r, y + Math.sin(w + a) * r, z);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
})();
const gischtMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });

export class Wetter {
  constructor(scene) { this.scene = scene; this.art = 'sonne'; this.nacht = false; this.sicht = 1; this.zurueck = []; this.regen = null; this.himmel = null; }
  get normal() { return this.art === 'sonne' && !this.nacht; }

  // Alles an der Strecke wieder so, wie sie es selbst vorgibt (auch vor dem Abbauen einer Strecke aufrufen)
  zuruecksetzen() { for (const f of this.zurueck.reverse()) f(); this.zurueck = []; }

  // Nach jedem Streckenbau und bei jeder Umstellung aufrufen
  anwenden(track, art, nacht) {
    this.zuruecksetzen();
    this.art = art; this.nacht = nacht; this.sicht = 1;
    for (const o of [this.regen, this.himmel]) if (o) { this.scene.remove(o); o.traverse((m) => { if (m.geometry) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } }); }
    this.regen = this.himmel = null;
    patch(VC_MAT, art, nacht, false); patch(VC_MAT_FLAT, art, nacht, false); patch(STRASSE, art, nacht, true);
    if (this.normal) return;
    const S = STIMMUNG[`${art}-${nacht ? 'nacht' : 'tag'}`], sc = this.scene;
    this.sicht = S.sicht;
    const merken = (f) => this.zurueck.push(f);

    const bg = sc.background, fog = sc.fog.color.clone();
    sc.background = new THREE.Color(S.fog); sc.fog.color.set(S.fog);
    merken(() => { sc.background = bg; sc.fog.color.copy(fog); });

    const wolke = propGeometry('cloud'), gesehen = new Set();
    track.root.traverse((o) => {
      if (o.isLight) {
        const alt = o.clone(), [a, b, c] = o.isHemisphereLight ? S.hemi : [S.sonne[0], null, S.sonne[1]];
        o.color.set(a); o.intensity = c; if (b) o.groundColor.set(b);
        merken(() => { o.color.copy(alt.color); o.intensity = alt.intensity; if (b) o.groundColor.copy(alt.groundColor); });
        return;
      }
      if (!o.isMesh) return;
      const m = o.material;
      // gemalte Himmelskuppeln und Schönwetterwolken der Strecke ausblenden
      if (o.geometry === wolke || (m.side === THREE.BackSide && m.depthTest === false)) {
        const v = o.visible; o.visible = false; merken(() => { o.visible = v; });
      } else if (o.name === 'road' && m === VC_MAT) {
        o.material = STRASSE; merken(() => { o.material = VC_MAT; });
      } else if (nacht && m.isMeshBasicMaterial && m.map && !m.transparent && !gesehen.has(m)) {   // Schilder und gemalte Kulissen
        gesehen.add(m); const c = m.color.clone(); m.color.multiplyScalar(0.5); merken(() => { m.color.copy(c); });
      }
    });
    if (nacht) this.laternen(track, merken);
    this.himmel = this.himmelBauen(S); sc.add(this.himmel);
    if (art !== 'sonne') {
      this.regen = niederschlag(art); sc.add(this.regen);
      this.regen.material.uniforms.farbe.value.set(nacht ? '#a9b8e8' : art === 'schnee' ? '#ffffff' : '#e6f0fa');
      gischtMat.color.set(art === 'schnee' ? (nacht ? '#aebbe6' : '#ffffff') : (nacht ? '#7f8fc0' : '#d5e3ee'));
    }
  }

  laternen(track, merken) {
    for (const t of track.tiles.values()) for (const kd of [...t.kinds]) {
      if (kd.mesh.name !== 'lamp' && kd.mesh.name !== 'laterne') continue;
      const m = new THREE.InstancedMesh(laternenGeo, leuchtMat, kd.mesh.count);
      m.instanceMatrix.copy(kd.mesh.instanceMatrix); m.computeBoundingSphere();
      const neu = { mesh: m, far: kd.far };
      t.group.add(m); t.kinds.push(neu);
      merken(() => { t.group.remove(m); t.kinds.splice(t.kinds.indexOf(neu), 1); m.dispose(); });
    }
  }

  himmelBauen(S) {
    const g = new THREE.Group();
    const add = (m, ordnung) => { m.renderOrder = ordnung; m.frustumCulled = false; g.add(m); return m; };
    const aus = { fog: false, depthTest: false, depthWrite: false };
    // Kuppel mit Farbverlauf in den Ecken
    const geo = new THREE.SphereGeometry(100, 20, 24), p = geo.attributes.position, col = [];
    const oben = new THREE.Color(S.oben), unten = new THREE.Color(S.fog), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { c.copy(unten).lerp(oben, Math.min(1, Math.max(0, p.getY(i) / 100 - 0.03) * 1.7)); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, ...aus })), -1000);
    if (S.sterne) {
      const v = [];
      for (let i = 0; i < 420; i++) { const a = Math.random() * 6.283, y = 0.1 + Math.random() * 0.88, r = Math.sqrt(1 - y * y); v.push(Math.cos(a) * r * 90, y * 90, Math.sin(a) * r * 90); }
      add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)), new THREE.PointsMaterial({ color: '#dfe6ff', size: 2.5, sizeAttenuation: false, ...aus })), -999);
      const mond = add(new THREE.Mesh(new THREE.CircleGeometry(6, 28), new THREE.MeshBasicMaterial({ color: '#fff6d8', ...aus })), -998);
      mond.position.set(52, 34, 62); mond.lookAt(0, 0, 0);
      for (const [x, y, r] of [[-2, 1.6, 1.3], [1.8, -1.2, 1.7], [1.5, 2.8, 0.8]]) {
        const k = add(new THREE.Mesh(new THREE.CircleGeometry(r, 16), new THREE.MeshBasicMaterial({ color: '#e6d9ae', ...aus })), -997);
        k.position.copy(mond.position).multiplyScalar(0.99).add(new THREE.Vector3(x, y, 0).applyQuaternion(mond.quaternion)); k.quaternion.copy(mond.quaternion);
      }
    }
    return g;
  }

  // Vor jeder Ansicht: Himmel mitnehmen, Scheinwerfer auf das eigene Kart, Niederschlag weiterlaufen lassen
  vorBild(cam, kart, zeit, hoehe, viele) {
    if (this.himmel) this.himmel.position.copy(cam.position);
    if (this.nacht) {
      if (kart) {
        const cp = Math.cos(kart.pitch);
        U.wRichtung.value.set(Math.sin(kart.h) * cp, Math.sin(kart.pitch) - 0.06, Math.cos(kart.h) * cp).normalize();
        U.wLampe.value.set(kart.pos.x, kart.y + 1.2, kart.pos.z);
      } else U.wLampe.value.set(0, -999, 0);
    }
    if (this.regen) {
      const { schnee, n } = this.regen.userData, u = this.regen.material.uniforms, K = KASTEN;
      if (schnee) u.wV.value.set((zeit * 1.6) % K.x, (-zeit * 4.5) % K.y, (zeit * 0.9) % K.z);
      else u.wV.value.set((zeit * 3.4) % K.x, (-zeit * 28) % K.y, (zeit * 1.4) % K.z);
      u.hoehe.value = hoehe;
      this.regen.geometry.setDrawRange(0, viele ? Math.floor(n / 12) * 6 : n);
    }
  }

  // Lichter und Gischt an ein neues Kart hängen
  kartAusstatten(model) {
    if (this.nacht) model.tilt.add(new THREE.Mesh(kartLichtGeo, leuchtMat));
    if (this.art !== 'sonne') { model.gischt = new THREE.Mesh(gischtGeo, gischtMat); model.tilt.add(model.gischt); }
  }
  kartBewegen(k) {
    const g = k.model.gischt; if (!g) return;
    const v = Math.abs(k.speed);
    g.visible = v > 9 && !k.air;
    if (g.visible) { const f = Math.min(1, v / 34); g.scale.set(Math.random() < 0.5 ? -1 : 1, f * (0.7 + Math.random() * 0.6), 0.8 + Math.random() * 0.4 * f); g.position.z = 0; }
  }
}
