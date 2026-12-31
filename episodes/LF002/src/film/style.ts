/**
 * LF002 stylized anime shading (Visual Bible V2): characters get a view-dependent rim (fresnel) term whose colour
 * follows the set's rim light, a soft two-band light ramp, and a thin inverted-hull outline on skinned body parts
 * (face meshes with morphs, halos and wings are excluded so eyes and glow stay clean). Shared uniforms: one update
 * per frame recolours every character.
 */
import * as THREE from 'three';

export const RIM = { color: { value: new THREE.Color(0x81cfff) }, power: { value: 2.6 }, strength: { value: 0.3 }, band: { value: 0.35 } };
const done = new WeakSet<THREE.Material>();

/** fresnel rim + soft light banding on a standard material (cloned per actor already) */
export function rimify(m: THREE.Material, strength = 1) {
	const s = m as THREE.MeshStandardMaterial; if (!s.isMeshStandardMaterial || done.has(s)) return; done.add(s);
	s.onBeforeCompile = (sh) => {
		sh.uniforms.uRimColor = RIM.color; sh.uniforms.uRimPow = RIM.power; sh.uniforms.uRimStr = { value: RIM.strength.value * strength }; sh.uniforms.uBand = RIM.band;
		sh.fragmentShader = sh.fragmentShader
			.replace('#include <common>', '#include <common>\nuniform vec3 uRimColor; uniform float uRimPow, uRimStr, uBand;')
			.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	{ // anime banding: lit areas lift toward one tone, shadows settle into another, gradients kept
		vec3 d = reflectedLight.directDiffuse; float l = dot(d, vec3(0.299,0.587,0.114)); float tt = smoothstep(0.04, 0.18, l);
		float tg = mix(l * 0.55, max(l, 0.35), tt); reflectedLight.directDiffuse = mix(d, d * (tg / max(l, 1e-3)), uBand);
	}`)
			.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	{ float fr = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), uRimPow); totalEmissiveRadiance += uRimColor * fr * uRimStr; }`);
	};
	s.customProgramCacheKey = () => 'rim' + strength;
	s.needsUpdate = true;
}

const outlineMat = (() => {
	const m = new THREE.MeshBasicMaterial({ color: 0x0a0c16, side: THREE.BackSide });
	m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * 0.011;'); };
	m.customProgramCacheKey = () => 'outline';
	return m;
})();

/** rim + outline on one actor hierarchy (GLB or code-built) */
export function stylize(root: THREE.Object3D, opts: { outline?: boolean; rim?: number } = {}) {
	const add: [THREE.Object3D, THREE.Object3D][] = [];
	root.traverse((o) => {
		const m = o as THREE.SkinnedMesh; if (!m.isMesh || o.userData.noStyle) return;
		const mats = Array.isArray(m.material) ? m.material : [m.material];
		const glow = mats.some((x) => /(halo|wing|light)$/.test(x.name));
		if (!glow) mats.forEach((x) => rimify(x, opts.rim ?? 1));
		if (opts.outline !== false && m.isSkinnedMesh && !m.morphTargetDictionary && !glow) {
			const ol = new THREE.SkinnedMesh(m.geometry, outlineMat); ol.bind(m.skeleton, m.bindMatrix); ol.frustumCulled = false; ol.castShadow = false; ol.receiveShadow = false; ol.userData.noCam = true; ol.userData.noStyle = true; ol.raycast = () => {};
			ol.position.copy(m.position); ol.quaternion.copy(m.quaternion); ol.scale.copy(m.scale); add.push([m.parent!, ol]);
		}
	});
	for (const [p, o] of add) p.add(o);
}
