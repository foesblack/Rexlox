/**
 * Camera "lens" of the 3D style (STYLE_3D.md §3): depth of field, vignette,
 * light film grain, ACES tone mapping, saturation + contrast lift and soft bloom
 * (owner decision 2026-12-06: colours were too flat). One composer per renderer.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

export function buildPost(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, w: number, h: number) {
	const composer = new EffectComposer(renderer);
	composer.setPixelRatio(1);
	composer.setSize(w, h);
	composer.addPass(new RenderPass(scene, camera));
	const bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0.004, maxblur: 0.014 });
	composer.addPass(bokeh);
	// soft glow on bright things only (step counter, lamps, sun glints) — owner decision: less flat
	const bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.35, 0.4, 0.92);
	composer.addPass(bloom);
	const grade = new ShaderPass({
		uniforms: { tDiffuse: { value: null }, sat: { value: 1.22 }, con: { value: 1.06 }, t: { value: 0 }, vig: { value: 0.55 }, fade: { value: 1 }, warm: { value: 0 }, res: { value: new THREE.Vector2(w, h) } },
		vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
		fragmentShader: `uniform sampler2D tDiffuse; uniform float t, vig, fade, warm, sat, con; uniform vec2 res; varying vec2 vUv;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*61.7)*43758.5453);}
      void main(){ vec4 c=texture2D(tDiffuse,vUv); vec2 d=vUv-.5; d.x*=.75; float v=1.-vig*smoothstep(.25,.8,length(d));
        float l=dot(c.rgb,vec3(.3,.59,.11)); c.rgb=mix(vec3(l),c.rgb,sat); c.rgb=(c.rgb-.5)*con+.5; c.rgb=max(c.rgb,0.); l=dot(c.rgb,vec3(.3,.59,.11)); c.rgb=mix(c.rgb, vec3(l*1.08,l*.94,l*.78), warm*.55); c.rgb*=v; c.rgb+=(h(vUv*res)-.5)*.012; c.rgb*=fade; gl_FragColor=c; }`,
	});
	composer.addPass(grade);
	composer.addPass(new OutputPass());

	/** focus = distance in units; aperture ≈ 0.001 (deep) … 0.012 (very shallow). */
	const lens = (focus: number, aperture: number) => {
		(bokeh.uniforms as Record<string, THREE.IUniform>).focus.value = focus;
		(bokeh.uniforms as Record<string, THREE.IUniform>).aperture.value = aperture;
	};
	const look = (t: number, vignette: number, fade: number, warm = 0) => {
		grade.uniforms.warm.value = warm;
		grade.uniforms.t.value = t;
		grade.uniforms.vig.value = vignette;
		grade.uniforms.fade.value = fade;
	};
	return { composer, lens, look, bloom, grade };
}
