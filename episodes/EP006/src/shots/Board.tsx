import { FONT, UI } from '../master';
import { usePop } from '../engine';
import { useCurrentFrame } from 'remotion';

/** Whiteboard writing (inside the Classroom board area, world coordinates). */
export const BoardMath = ({ at, answer, answerAt }: { at: number; answer?: string; answerAt?: number }) => {
	const f = useCurrentFrame();
	const pop = usePop(at, 12);
	const ans = usePop(answerAt ?? 99999, 8);
	if (f < at) return null;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			<g transform={`translate(540 590) scale(${0.6 + 0.4 * pop})`} opacity={Math.min(1, pop * 1.4)}>
				<text x={-80} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={190} fill="#2F4FC0">
					2+2=
				</text>
				{answer && answerAt !== undefined && f >= answerAt ? (
					<text x={250} y={0} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={230 * (0.5 + 0.5 * ans)} fill="#E5384B">
						{answer}
					</text>
				) : (
					<text x={250} textAnchor="middle" fontFamily={UI.fontFamily} fontWeight={FONT.bold} fontSize={190} fill="#9AA6B8">
						?
					</text>
				)}
			</g>
		</svg>
	);
};
