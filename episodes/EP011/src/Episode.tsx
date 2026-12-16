import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Stage3D } from './Stage3D';
import { Hud } from './Hud';
import { PANEL_AT } from './episode/world';

/**
 * A 3D-style episode: three.js world + captions + narasi.mp3 (untouched)
 * + bed.wav (ambience and SFX, always quieter than the narration).
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 */
const COMMENTS = [
	{ user: 'BlokBiru_07', text: 'Aku pernah dicari sampai diumumin di masjid 😭', likes: '5,2 rb', pinned: true, avatar: { head: '#F8D038', body: '#2865E8' } },
	{ user: 'nanaRBX', text: 'Jaga RUMAH seminggu wkwkwk 😂', likes: '3,1 rb', avatar: { head: '#C68642', body: '#EF476F' } },
	{ user: 'sandalSebelah', text: 'Sandal Bacon akhirnya ketemu nggak? 🩴', likes: '2,4 rb', avatar: { head: '#F29A3A', body: '#E8B04A' } },
	{ user: 'dina.selalu.menang', text: 'Aku pulang duluan dong 🎀', likes: '1,6 rb', avatar: { head: '#FFE6D6', body: '#FF9CC9' } },
];
export const Episode = () => {
	const { fps } = useVideoConfig();
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			<Stage3D />
			<Hud />
			<Captions3D />
			<Sequence from={Math.round(PANEL_AT * fps)}>
				<CommentsPanel comments={COMMENTS} count="21,7 rb" />
			</Sequence>
			<Audio src={staticFile('narasi.mp3')} />
			<Audio src={staticFile('bed.wav')} volume={0.8} />
		</AbsoluteFill>
	);
};
