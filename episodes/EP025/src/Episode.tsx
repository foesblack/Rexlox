import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Hud } from './Hud';
import { Stage3D } from './Stage3D';
import { FLASHES, PANEL_AT } from './episode/world';

/**
 * EP017: three.js world + "JAM 7" titles + captions + narasi.mp3 (untouched)
 * + bed.wav (music, ambience and SFX made in code, always quieter than the narration).
 * White flashes = into and out of Nenek's childhood.
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 * Comment names and texts are our own (CommentsPanel rule).
 */
const COMMENTS = [
	{ user: 'sahabat_selamanya', text: 'SAHABAT! 60 tahun pun aku tunggu 🧊', likes: '13,4 rb', pinned: true, avatar: { head: '#F8D038', body: '#C07AE0' } },
	{ user: 'kakekRexlox', text: 'Rexlox jadi kakek tetap setia 😭', likes: '7,2 rb', avatar: { head: '#E0AC69', body: '#4AB8B0' } },
	{ user: 'BlokBiru_07', text: 'Lala berani banget minta ditolak', likes: '4,1 rb', avatar: { head: '#F8D038', body: '#2865E8' } },
	{ user: 'esBatu99', text: 'Pak RT kok aturannya serem 😱', likes: '2,5 rb', avatar: { head: '#FFDBAC', body: '#F0A020' } },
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
				<CommentsPanel comments={COMMENTS} count="16,9 rb" />
			</Sequence>
			<Audio src={staticFile('narasi.mp3')} />
			<Audio src={staticFile('bed.wav')} volume={1} />
		</AbsoluteFill>
	);
};
