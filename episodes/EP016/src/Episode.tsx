import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Hud } from './Hud';
import { Stage3D } from './Stage3D';
import { FLASH_AT, PANEL_AT } from './episode/world';

/**
 * EP016: three.js world + day titles + captions + narasi.mp3 (untouched)
 * + bed.wav (ambience and SFX, always quieter than the narration).
 * White flash = diving into the laptop (home → Roblox world).
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 * Comment names and texts are our own (CommentsPanel rule).
 */
const COMMENTS = [
	{ user: 'cucuKesayangan', text: 'Nenekku juga begitu 😭', likes: '6,4 rb', pinned: true, avatar: { head: '#F8D038', body: '#B48ACB' } },
	{ user: 'BlokBiru_07', text: 'Hackernya cuma lapar 🍛', likes: '3,8 rb', avatar: { head: '#F8D038', body: '#2865E8' } },
	{ user: 'sweterMerah', text: 'Avatarku pakai sweter 🧶', likes: '2,2 rb', avatar: { head: '#FFDBAC', body: '#D84A5A' } },
	{ user: 'tidurJam8', text: 'Jam 8 baru mau main 😩', likes: '1,9 rb', avatar: { head: '#E0AC69', body: '#4FBF5A' } },
];

const Flash = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const k = Math.max(0, 1 - Math.abs(frame / fps - FLASH_AT) / 0.22);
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
