import { ComicText } from '../master';
import { useShot } from '../engine';
import { tiredBag, typing } from '../rig/poses';
import { Overlay } from '../props/Overlay';
import { Ayah, LivingRoom, ayahFeet, focus } from './ep12';
import { CutShot } from './kit';

/**
 * Cue 38 — Ayah: "Bu... makan malamnya mana?"
 * Close on Ayah in the evening living room: tired, hungry (stomach "KRUUUK"),
 * briefcase still in hand. Ibu is on the sofa behind him, eyes on the laptop.
 */
export const S24 = () => {
	const { len } = useShot();
	return (
		<CutShot
			from={0}
			to={len}
			keys={focus(1.35, 1.45, 330, 900)}
			world={
				<LivingRoom night ibu={{ sit: true, laptop: true, x: 760, pose: typing, expr: 'tekad' }}>
					<Ayah x={330} y={ayahFeet(1.0, 1000)} unit={1.0} pose={tiredBag} hold="briefcase" holdArm="right" expr="sedih" fx={['sweat']} />
				</LivingRoom>
			}
			screen={
				<Overlay>
					<ComicText text="KRUUUK" x={180} y={1560} at={44} life={30} size={80} color="#FFFFFF" rotate={-12} />
				</Overlay>
			}
		/>
	);
};
