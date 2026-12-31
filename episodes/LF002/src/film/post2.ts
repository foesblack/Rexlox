/**
 * LF002 cinematic post: HDR render -> selective bloom (only HDR emitters exceed the threshold) -> optional depth of
 * field -> final grade (filmic contrast, split toning, saturation, vignette, subtle chromatic aberration, heat
 * distortion, screen shockwave, anime impact frame with speed lines) -> output.
 * Temporal supersampling: several subframes inside the shutter are averaged in an HDR accumulation target
 * (real motion blur / smear). Spatial supersampling: the drawing buffer runs at pixelRatio up to 2 (3840×2160
 * internal for 1920×1080) and is downsampled when Remotion captures the frame.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const FINAL = {
	uniforms: { tDiffuse: { value: null }, uStep: { value: new THREE.Vector2(1 / 1920, 1 / 1080) }, uEdge: { value: 1 }, uT: { value: 0 }, uSat: { value: 1.09 }, uCon: { value: 1.06 }, uVig: { value: 0.32 }, uCA: { value: 0.0012 }, uHeat: { value: 0 }, uHeatC: { value: new THREE.Vector2(0.5, 0.4) },
		uShock: { value: new THREE.Vector4(0.5, 0.5, 0, 0) }, uImpact: { value: 0 }, uImpC: { value: new THREE.Vector2(0.5, 0.5) }, uWarm: { value: 0 }, uAspect: { value: 16 / 9 }, uLift: { value: new THREE.Vector3(0, 0, 0) }, uGain: { value: new THREE.Vector3(1, 1, 1) } },
	vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
	fragmentShader: /* glsl */`
uniform sampler2D tDiffuse; uniform vec2 uStep; uniform float uEdge; uniform float uT, uSat, uCon, uVig, uCA, uHeat, uImpact, uWarm, uAspect; uniform vec3 uLift, uGain; uniform vec2 uHeatC, uImpC; uniform vec4 uShock; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
 vec2 uv = vUv;
 // heat distortion around a source (rising shimmer, continuous in time)
 if (uHeat > 0.0) { float d = length((uv-uHeatC)*vec2(uAspect,1.0)); float w = uHeat*smoothstep(0.55,0.0,d);
  uv += w*0.006*vec2(n2(uv*40.0+vec2(0.,-uT*3.)) - .5, n2(uv*38.0+vec2(7.,-uT*2.6)) - .5); }
 // screen shockwave ring
 if (uShock.w > 0.0) { vec2 dv = (uv-uShock.xy)*vec2(uAspect,1.0); float d = length(dv); float r = uShock.z; float band = exp(-pow((d-r)*18.0,2.0)); uv -= normalize(dv+1e-5)/vec2(uAspect,1.0)*band*uShock.w; }
 // impact frame: radial pull toward the hit
 if (uImpact > 0.0) uv = mix(uv, uImpC + (uv-uImpC)*0.97, uImpact);
 vec2 off = (uv-0.5)*uCA;
 vec3 c = vec3(texture2D(tDiffuse, uv+off).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv-off).b);
 // Cinematic World Pack V2 grade (V2/atmosphere.mjs): luma edge darkening on 8 neighbours = soft ink line on silhouettes
 { float e = 0.0; float lc = dot(c, vec3(0.21,0.72,0.07));
   for (int i = 0; i < 8; i++) { float ang = float(i)*0.785398; vec2 d = vec2(cos(ang), sin(ang))*uStep*1.27; e += max(0.0, lc - dot(texture2D(tDiffuse, uv+d).rgb, vec3(0.21,0.72,0.07))); }
   c *= 1.0 - min(0.29, e*0.25*uEdge); }
 float l = dot(c, vec3(0.2126,0.7152,0.0722));
 c = mix(vec3(l), c, uSat);
 c = (c-0.5)*uCon + 0.5;
 c += vec3(0.02,0.0,-0.025)*smoothstep(0.5,1.0,l) + vec3(-0.015,0.0,0.03)*(1.0-smoothstep(0.0,0.45,l)); // warm highs, cool shadows
 c = mix(c, c*vec3(1.08,0.98,0.88), uWarm);
 c = c * uGain + uLift * (1.0 - c); // per-mood grade: shadow tint (lift) and highlight tint (gain)
 vec2 q = vUv-0.5; c *= 1.0 - uVig*2.7*dot(q,q); c += vec3(0.001,0.0015,0.005); // V2 vignette: 1 - 0.86 r^2 at uVig 0.32
 if (uImpact > 0.0) { // anime impact frame: inverted high-contrast silhouette + speed lines
  float il = smoothstep(0.35,0.55,dot(c,vec3(0.33)));
  vec2 dv = vUv-uImpC; float ang = atan(dv.y, dv.x*uAspect); float lines = step(0.82, h(vec2(floor(ang*90.0), 1.0))) * smoothstep(0.08,0.5,length(dv));
  vec3 imp = mix(vec3(1.0), vec3(0.02,0.02,0.05), il); imp = mix(imp, vec3(0.02), lines*(1.0-il));
  c = mix(c, imp, uImpact);
 }
 gl_FragColor = vec4(clamp(c,0.0,1.0), 1.0);
}` };
const ACC = {
	uniforms: { tNew: { value: null }, tAcc: { value: null }, uW: { value: 1 } },
	vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }',
	fragmentShader: 'uniform sampler2D tNew, tAcc; uniform float uW; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(tAcc,vUv), texture2D(tNew,vUv), uW); }',
};
export type PostOpts = { lift?: [number, number, number]; gain?: [number, number, number]; con?: number; dof?: { focus: number; aperture: number }; bloom?: number; heat?: number; heatC?: [number, number]; shock?: [number, number, number, number]; impact?: number; impC?: [number, number]; warm?: number; sat?: number; vig?: number };

export function buildPost2(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, w: number, h: number) {
	let pr = 1;
	const composer = new EffectComposer(renderer); composer.renderToScreen = false;
	const rp = new RenderPass(scene, camera); composer.addPass(rp);
	const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.0004, maxblur: 0.006 }); bokeh.enabled = false; composer.addPass(bokeh);
	const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.55, 0.5, 1.05); composer.addPass(bloom);
	composer.addPass(new OutputPass());
	const fin = new ShaderPass(FINAL); composer.addPass(fin);
	// accumulation (ping-pong) + blit to screen
	const mk = () => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
	let accA = mk(), accB = mk();
	const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...ACC, depthTest: false, depthWrite: false })); const qs = new THREE.Scene(); qs.add(quad); const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
	const blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: ACC.vertexShader, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t,vUv); }', depthTest: false, depthWrite: false })); const bs = new THREE.Scene(); bs.add(blit);
	function setScale(s: number) {
		if (s === pr) return; pr = s; renderer.setPixelRatio(s); renderer.setSize(w, h, false); composer.setPixelRatio(s); composer.setSize(w, h);
		accA.setSize(w * s, h * s); accB.setSize(w * s, h * s); bloom.setSize(w * s, h * s);
	}
	function apply(o: PostOpts, t: number) {
		bokeh.enabled = !!o.dof; if (o.dof) { (bokeh.uniforms as Record<string, THREE.IUniform>).focus.value = o.dof.focus; (bokeh.uniforms as Record<string, THREE.IUniform>).aperture.value = o.dof.aperture; }
		bloom.strength = o.bloom ?? 0.55; const u = fin.uniforms as Record<string, THREE.IUniform>;
		u.uT.value = t; u.uHeat.value = o.heat ?? 0; u.uHeatC.value.set(...(o.heatC ?? [0.5, 0.4])); u.uShock.value.set(...(o.shock ?? [0.5, 0.5, 0, 0])); u.uImpact.value = o.impact ?? 0; u.uImpC.value.set(...(o.impC ?? [0.5, 0.5]));
		u.uWarm.value = o.warm ?? 0; u.uSat.value = o.sat ?? 1.09; u.uStep.value.set(1 / (w * pr), 1 / (h * pr)); u.uVig.value = o.vig ?? 0.32; u.uCon.value = o.con ?? 1.06;
		u.uLift.value.set(...(o.lift ?? [0, 0, 0])); u.uGain.value.set(...(o.gain ?? [1, 1, 1]));
	}
	/** draw one frame from `n` subframes; `at(i)` poses the scene for subframe i and returns its post options */
	function frame(n: number, at: (i: number) => PostOpts, t: number) {
		if (n <= 1) { apply(at(0), t); composer.render(); } else for (let i = 0; i < n; i++) {
			apply(at(i), t); composer.render();
			const m = quad.material as THREE.ShaderMaterial; m.uniforms.tNew.value = composer.readBuffer.texture; m.uniforms.tAcc.value = accA.texture; m.uniforms.uW.value = 1 / (i + 1);
			renderer.setRenderTarget(accB); renderer.render(qs, qc); [accA, accB] = [accB, accA];
		}
		(blit.material as THREE.ShaderMaterial).uniforms.t.value = n <= 1 ? composer.readBuffer.texture : accA.texture;
		renderer.setRenderTarget(null); renderer.render(bs, qc);
	}
	const dispose = () => { composer.dispose(); accA.dispose(); accB.dispose(); };
	return { frame, setScale, dispose };
}
