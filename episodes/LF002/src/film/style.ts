/**
 * LF002 stylized anime shading (Visual Bible V2): characters get a view-dependent rim (fresnel) term whose colour
 * follows the set's rim light, a soft two-band light ramp, and a thin inverted-hull outline on skinned body parts
 * (face meshes with morphs, halos and wings are excluded so eyes and glow stay clean). Shared uniforms: one update
 * per frame recolours every character.
 */
import * as THREE from 'three';

export const RIM = { color: { value: new THREE.Color(0x81cfff) }, power: { value: 2.6 }, strength: { value: 0.18 }, band: { value: 0.2 }, v2: { value: 1 } };
const done = new WeakSet<THREE.Material>();

/** fresnel rim + soft light banding on a standard material (cloned per actor already) */
export function rimify(m: THREE.Material, strength = 1) {
	const s = m as THREE.MeshStandardMaterial; if (!s.isMeshStandardMaterial || done.has(s)) return; done.add(s); s.roughness = Math.min(s.roughness, 0.74);
	s.onBeforeCompile = (sh) => {
		sh.uniforms.uRimColor = RIM.color; sh.uniforms.uRimPow = RIM.power; sh.uniforms.uRimStr = { value: RIM.strength.value * strength }; sh.uniforms.uBand = RIM.band; sh.uniforms.uV2 = RIM.v2;
		sh.fragmentShader = sh.fragmentShader
			.replace('#include <common>', '#include <common>\nuniform vec3 uRimColor; uniform float uRimPow, uRimStr, uBand, uV2;')
			.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	{ // anime banding: lit areas lift toward one tone, shadows settle into another, gradients kept
		vec3 d = reflectedLight.directDiffuse; float l = dot(d, vec3(0.299,0.587,0.114)); float tt = smoothstep(0.04, 0.18, l);
		float tg = mix(l * 0.55, max(l, 0.35), tt); reflectedLight.directDiffuse = mix(d, d * (tg / max(l, 1e-3)), uBand);
	}`)
			.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	{ float fr = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), uRimPow); totalEmissiveRadiance += uRimColor * fr * uRimStr; }`)
			// Cinematic World Pack V2 actor term (V2/actors.mjs finishActor): view-space key band + cool fresnel edge
			.replace('#include <opaque_fragment>', `{ float fres2 = pow(1.0 - max(0.0, dot(normal, normalize(vViewPosition))), 3.0);
	float band2 = smoothstep(0.32, 0.46, dot(normal, normalize(vec3(-0.43, 0.77, 0.48))));
	outgoingLight = outgoingLight * mix(0.83, 1.09, band2) + fres2 * mix(vec3(0.083, 0.18, 0.38), uRimColor * 0.3, 0.45) * uV2; }
#include <opaque_fragment>`);
	};
	s.customProgramCacheKey = () => 'rimv2' + strength;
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
