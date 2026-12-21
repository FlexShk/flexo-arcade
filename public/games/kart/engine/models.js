// glTF-Lader für Figuren aus Blender.
// Ein Fahrer kann in chars.js ein Feld  model: 'models/strizzi.glb'  bekommen.
// Solange es das nicht gibt (oder das Laden scheitert), baut das Spiel die Figur wie bisher aus Grundformen.
// Konventionen für den Export siehe models/README.md.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const cache = new Map();   // url -> { scene, wheels } | null

export async function preloadModels(chars) {
  await Promise.all(chars.filter((c) => c.model).map(async (c) => {
    if (cache.has(c.model)) return;
    try {
      const gltf = await loader.loadAsync(new URL(c.model, import.meta.url.replace(/engine\/models\.js$/, '')).href);
      const scene = gltf.scene;
      // Lambert statt PBR: billiger auf der Iris 540, Farben/Texturen bleiben
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const old = o.material;
        // Farbpaletten-Textur: scharfe Farbfelder, keine Mipmaps (sonst laufen die Farben ineinander)
        if (old.map) { old.map.magFilter = THREE.NearestFilter; old.map.minFilter = THREE.NearestFilter; old.map.generateMipmaps = false; old.map.needsUpdate = true; }
        o.material = new THREE.MeshLambertMaterial({ color: old.color, map: old.map, vertexColors: !!o.geometry.attributes.color });
      });
      cache.set(c.model, { scene });
      console.log('Modell geladen:', c.model);
    } catch (e) {
      console.warn('Modell nicht geladen, nehme Grundformen:', c.model, e.message);
      cache.set(c.model, null);
    }
  }));
}

// Liefert eine Kopie des Modells oder null. wheels = Objekte, deren Name mit "wheel" beginnt
// (wheel_fl, wheel_fr = vorne lenken mit; alle drehen sich).
export function modelFor(char) {
  const m = char.model && cache.get(char.model);
  if (!m) return null;
  const root = m.scene.clone(true);
  const wheels = [];
  root.traverse((o) => {
    const n = (o.name || '').toLowerCase();
    if (n.startsWith('wheel')) wheels.push({ holder: o, w: o, front: /_f/.test(n) });
  });
  return { root, wheels };
}
