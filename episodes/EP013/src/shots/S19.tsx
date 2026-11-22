import { ComicText } from '../master';
import { useShot } from '../engine';
import { angry, eat, readPaper, seq, shock } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { focus, quickZoom } from './ep13';
import { KitchenScene } from './kitchen';
import { CutShot } from './kit';

/**
 * Cues 57–59 — Rexlox: "HAAAAH?!" / "KENAPA NGGAK BILANG DARI AWAL?!"
 * Reaction zoom on Rexlox (frozen in shock, then exaggerated frustration with
 * steam), and Ayah in the same frame, calmly back to his breakfast and newspaper.
 */
export const S19 = () => {
	const { len, c } = useShot();
	const c58 = c(58).s;
	return (
		<>
			<CutShot
				from={0}
				to={c58}
				keys={quickZoom(1.4, 2.1, 330, 920)}
				shakes={[{ at: 2, amplitude: 14, durationInFrames: 12 }]}
				world={<KitchenScene rex={{ x: 330, pose: shock, expr: 'kaget', fx: ['shock'] }} paper={0.4} />}
				screen={
					<Overlay>
						<ComicText text="HAAAAH?!" x={720} y={500} at={1} life={26} size={120} color="#FF4B5C" />
					</Overlay>
				}
			/>
			<CutShot
				from={c58}
				to={len}
				keys={focus(1.15, 1.22, 620, 1040)}
				world={<KitchenScene rex={{ x: 330, pose: angry, expr: 'marah', fx: ['steam'] }} ayah={{ pose: seq([[0, readPaper], [30, eat(34)]], 8), expr: 'senang' }} paper={1} bite={0.95} />}
			/>
		</>
	);
};
