import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Hud } from './Hud';
import { Stage3D } from './Stage3D';
import { FLASHES, PANEL_AT } from './episode/world';

/**
 * EP018: three.js world + "JUMAT" title + captions + narasi.mp3 (untouched)
 * + bed.wav (ambience and SFX made in code, always quieter than the narration; no music).
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 * Comment names and texts are our own (CommentsPanel rule).
 */
const COMMENTS = [
	{ user: 'timDamai_01', text: 'DAMAI ✌️ tim cowok DAN cewek!', likes: '6,8 rb', pinned: true, avatar: { head: '#F8D038', body: '#2865E8' } },
	{ user: 'sendawaKing', text: 'BURRP = pizza gratis 🍕🤣', likes: '4,1 rb', avatar: { head: '#E0AC69', body: '#4FBF5A' } },
	{ user: 'lilyKomandan', text: 'Roket slime jadi kembang api 💗', likes: '2,9 rb', avatar: { head: '#FFE6D6', body: '#FF6FAE' } },
	{ user: 'cucuNenek_88', text: 'Nenek ngambek 50 tahun 😭', likes: '1,7 rb', avatar: { head: '#F8D038', body: '#B48ACB' } },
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
				<CommentsPanel comments={COMMENTS} count="18,6 rb" />
			</Sequence>
			<Audio src={staticFile('narasi.mp3')} />
			<Audio src={staticFile('bed.wav')} volume={1} />
		</AbsoluteFill>
	);
};
