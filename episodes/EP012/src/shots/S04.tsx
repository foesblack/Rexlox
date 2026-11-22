import { ComicText, RobloxHud } from '../master';
import { useShot } from '../engine';
import { bump, shock } from '../rig/poses';
import { BumpTree, RobloxWorld } from '../sets/Ep12Sets';
import { Overlay } from '../props/Overlay';
import { IBU_TAG, Ibu, quickZoom } from './ep12';
import { CutShot, PLAYERS, feetFor } from './kit';
import { TREE } from './S03';

/**
 * Cue 6 — Ibu: "Lho?! Kok nabrak pohon?!"
 * BONK: she backs into the tree (it shakes, leaves fall), jolts, shocked.
 * Quick comedy zoom + light shake.
 */
export const S04 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={quickZoom(1.25, 1.5, 630, 860)}
			shakes={[{ at: 3, amplitude: 12, durationInFrames: 10 }]}
			world={
				<RobloxWorld crowd={5} seed={3}>
					<Overlay>
						<BumpTree x={TREE.x} y={TREE.y} s={TREE.s} bumpAt={3} />
					</Overlay>
					<Ibu x={630} y={feetFor(1.0, 1040) - 300} unit={0.72} pose={bump(3, shock)} expr={[[0, 'penasaran'], [4, 'kaget']]} nametag={IBU_TAG} fx={['shock']} fxAt={4} enter={0} />
				</RobloxWorld>
			}
			screen={
				<>
					<RobloxHud players={PLAYERS + 1} />
					<Overlay>
						<ComicText text="BONK!" x={820} y={460} at={3} life={30} size={120} />
					</Overlay>
				</>
			}
		/>
	);
};
