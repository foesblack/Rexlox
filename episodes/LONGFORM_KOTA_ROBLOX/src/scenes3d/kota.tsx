import { useCurrentFrame } from 'remotion';
import RS from '../data/respawn.json';
import { Svg4K, W } from '../engine';
import { rbox, mat } from '../three/Rig3D';
import { glow } from '../three/props3d';
import type { Vec3 } from '../three/performer';

/**
 * Shared story state of LONGFORM_KOTA_ROBLOX: the shared respawn counter (one source: data/respawn.json),
 * its HUD, and the distant failures that cause every decrement (FarFalls).
 */

const ORDER = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S11', 'S12', 'S13', 'S14', 'S15'];
type Step = { value: number; scene: string; frame: number; cause: string };
const STEPS = RS.steps as Step[];

/** Respawn frames (scene-relative) of the failures in a scene. */
export const fallsIn = (scene: string) => STEPS.filter((s) => s.scene === scene && s.value < 100).map((s) => s.frame);

/** Value of the shared counter at a scene frame; null = no game UI (before MODE PERMAINAN, after PULIHKAN). */
export const respawnAt = (scene: string, f: number): number | null => {
	if (scene === RS.coldOpen.scene) return f < RS.coldOpen.frame ? RS.coldOpen.from : RS.coldOpen.to;
	const si = ORDER.indexOf(scene);
	const first = STEPS[0];
	const fi = ORDER.indexOf(first.scene);
	if (si < fi || (si === fi && f < first.frame)) return null;
	if (si > ORDER.indexOf(RS.restore.scene) || (scene === RS.restore.scene && f >= RS.restore.frame)) return null;
	let v: number | null = null;
	for (const s of STEPS) {
		const k = ORDER.indexOf(s.scene);
		if (k < si || (k === si && s.frame <= f)) v = s.value;
	}
	return v;
};
/** Frame of the last change at or before f in this scene (for the board flash), or −999. */
export const lastChange = (scene: string, f: number) => {
	if (scene === RS.coldOpen.scene) return f >= RS.coldOpen.frame ? RS.coldOpen.frame : -999;
	const c = STEPS.filter((s) => s.scene === scene && s.frame <= f);
	return c.length ? c[c.length - 1].frame : -999;
};

const LILITA = '"Lilita One", "Fredoka", sans-serif';
/** HUD of the shared counter (top right), pulses red on each decrement; hidden when the value is null. */
export const RespawnHud = ({ scene, from = 0, to = 1e9 }: { scene: string; from?: number; to?: number }) => {
	const f = useCurrentFrame();
	const v = respawnAt(scene, f);
	if (v === null || f < from || f >= to) return null;
	const ch = lastChange(scene, f);
	const pulse = f - ch < 16 ? 1 - (f - ch) / 16 : 0;
	const low = v <= 2;
	const c = low ? '#FF9C9C' : '#5EEAD4';
	const k = Math.min(1, (f - from) / 8, (to - f) / 8);
	const w = 760;
	return (
		<Svg4K>
			<g transform={`translate(${W - 120 - w} 110) scale(1)`} opacity={k}>
				<rect x={0} y={0} width={w} height={190} rx={48} fill="rgba(11,22,38,0.86)" stroke={c} strokeWidth={10 + 10 * pulse} />
				<text x={60} y={120} fontFamily={LILITA} fontSize={72} fill="#FFFFFF">
					RESPAWN KOTA
				</text>
				<text x={w - 60} y={136} textAnchor="end" fontFamily={LILITA} fontSize={118 + 26 * pulse} fill={c}>
					{v}
				</text>
			</g>
		</Svg4K>
	);
};

/**
 * Distant failures (low-cost figures on far floating pads): figure i stands on spot i % n; at its event
 * (respawn frame t) it slipped at t − 30, dropped out of view, and reappears on its pad at t with a ring.
 */
export const FarFalls = ({ f, events, spots }: { f: number; events: number[]; spots: Vec3[] }) => (
	<group>
		{spots.map((p, si) => {
			const mine = events.filter((_, i) => i % spots.length === si);
			const cur = mine.find((t) => f >= t - 30 && f < t + 20);
			let y = 0;
			let vis = 1;
			let ring = 0;
			if (cur !== undefined) {
				const q = f - (cur - 30);
				if (q < 26) {
					y = q < 6 ? 0.25 * Math.sin((q / 6) * Math.PI) : -0.012 * (q - 6) * (q - 6);
					vis = q < 18 ? 1 : 0;
				} else if (f < cur) vis = 0;
				else ring = 1 - (f - cur) / 20;
			}
			const c = ['#E5484D', '#3B6FE0', '#3FBF4F', '#FFD43B', '#9A8DF0', '#FF8A1E'][si % 6];
			return (
				<group key={si} position={p}>
					<mesh position={[0, -0.2, 0]} geometry={rbox(1.6, 0.4, 1.6, 0.04)} material={mat('#5EC3F0', 0.7)} />
					{vis > 0 ? (
						<group position={[0, y, 0]}>
							<mesh position={[0, 0.35, 0]} geometry={rbox(0.5, 0.7, 0.3, 0.03)} material={mat('#2B2F3F', 0.9)} />
							<mesh position={[0, 1.1, 0]} geometry={rbox(0.62, 0.8, 0.34, 0.03)} material={mat(c, 0.9)} />
							<mesh position={[0, 1.78, 0]} geometry={rbox(0.5, 0.5, 0.46, 0.06)} material={mat('#F5C85A', 0.9)} />
						</group>
					) : null}
					{ring > 0 ? <mesh position={[0, 0.9 * (1 - ring) + 0.1, 0]} geometry={rbox(1.4 + 0.4 * (1 - ring), 0.06, 1.4 + 0.4 * (1 - ring), 0.02)} material={glow('#5EEAD4', 1.4 * ring)} /> : null}
				</group>
			);
		})}
	</group>
);
