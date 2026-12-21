import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Hud } from './Hud';
import { Stage3D } from './Stage3D';
import { FLASHES, PANEL_AT } from './episode/world';

/**
 * EP019: three.js world + captions + narasi.mp3 (untouched)
 * + bed.wav (ambience and SFX made in code, always quieter than the narration; no music).
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 * Comment names and texts are our own (CommentsPanel rule).
 */
const COMMENTS = [
	{ user: 'pramukaSiaga_07', text: 'Simpul mati 10 detik 🪢😎', likes: '7,2 rb', pinned: true, avatar: { head: '#F8D038', body: '#C8A96A' } },
	{ user: 'buSopirSantuy', text: 'Bu Sopir paling santai sedunia 📻', likes: '4,4 rb', avatar: { head: '#F8D038', body: '#2A5EA8' } },
	{ user: 'topengBolong', text: 'topengnya dibantuin Mama 🤣', likes: '3,1 rb', avatar: { head: '#E0AC69', body: '#F4F4F4' } },
	{ user: 'bekalBerbagi', text: 'kasihan, bagi bekal yuk 🍱', likes: '1,9 rb', avatar: { head: '#FFDBAC', body: '#4FA8FF' } },
];

const Flash = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const k = Math.max(0, ...FLASHES.map((x) => 1 - Math.abs(frame / fps - x) / 0.22));
	if (k <= 0) return null;
	return <AbsoluteFill style={{ backgroundColor: '#fff', opacity: k * k * (3 - 2 * k) }} />;
};

export const Episode = () => {
	const { fps } = useVideoConfig();
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			<Stage3D />
			<Flash />
			<Hud />
			<Captions3D />
			<Sequence from={Math.round(PANEL_AT * fps)}>
				<CommentsPanel comments={COMMENTS} count="12,4 rb" />
			</Sequence>
			<Audio src={staticFile('narasi.mp3')} />
			<Audio src={staticFile('bed.wav')} volume={1} />
		</AbsoluteFill>
	);
};
