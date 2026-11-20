import { REXLOX } from '../master';
import { useShot } from '../engine';
import { Actor } from '../rig/Actor';
import { slump } from '../rig/poses';
import { HomeScene } from '../sets/Ambient';
import { CutShot, feetFor } from './kit';

/**
 * Cues 34–35 — "Kamu langsung terdiam... Lalu..." The narrator pauses: a slow, dramatic
 * zoom onto Rexlox's frozen face, lips starting to tremble.
 */
export const S18 = () => {
	const { len, c } = useShot();
	const c35 = c(35).s;
	return (
		<>
			<CutShot
				from={0}
				to={c35}
				keys={(l) => [
					{ frame: 0, zoom: 1.0, x: 0, y: 40 },
					{ frame: l, zoom: 1.35, x: 0, y: -60 },
				]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.6, 1060)} unit={1.6} seed={1} pose={slump} expr="kaget" blinks={[]} quiver={0.3} />
					</HomeScene>
				}
			/>
			<CutShot
				from={c35}
				to={len}
				keys={(l) => [
					{ frame: 0, zoom: 1.6, x: 0, y: -160 },
					{ frame: l, zoom: 2.0, x: 0, y: -260 },
				]}
				world={
					<HomeScene table={false}>
						<Actor spec={REXLOX} x={540} y={feetFor(1.6, 1060)} unit={1.6} seed={1} pose={slump} expr="sedih" blinks={[]} quiver={1} tears={{ mode: 'form', at: 6 }} enter={0} />
					</HomeScene>
				}
			/>
		</>
	);
};
