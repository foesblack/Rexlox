import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Hud } from './Hud';
import { Stage3D } from './Stage3D';
import { FLASHES, PANEL_AT } from './episode/world';

/**
 * EP021: three.js world + captions + narasi.mp3 (untouched)
 * + bed.wav (music, ambience and SFX made in code, always quieter than the narration).
 * No flashes, no HUD.
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 * Comment names and texts are our own (CommentsPanel rule).
 */
const COMMENTS = [
	{ user: 'airMancur_99', text: 'AIR!! Aku nggak akan diam 💧', likes: '9,6 rb', pinned: true, avatar: { head: '#F8D038', body: '#2F7FE0' } },
	{ user: 'jerikenBiru', text: 'Juragan Air akhirnya malu 😤', likes: '6,2 rb', avatar: { head: '#E0AC69', body: '#2865E8' } },
	{ user: 'adikBasahKuyup', text: 'Adiknya ketawa basah 🥹', likes: '4,8 rb', avatar: { head: '#FFDBAC', body: '#F46BBE' } },
	{ user: 'temanSetia', text: 'Temanmu pahlawan sebenarnya 📸', likes: '2,7 rb', avatar: { head: '#F8D038', body: '#4FBF5A' } },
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
				<CommentsPanel comments={COMMENTS} count="18,3 rb" />
			</Sequence>
			<Audio src={staticFile('narasi.mp3')} />
			<Audio src={staticFile('bed.wav')} volume={1} />
		</AbsoluteFill>
	);
};
