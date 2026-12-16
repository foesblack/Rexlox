import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Captions3D } from './Captions3D';
import { CommentsPanel } from './CommentsPanel';
import { Stage3D } from './Stage3D';
import { PANEL_AT } from './episode/world';

/**
 * A 3D-style episode: three.js world + captions + narasi.mp3 (untouched)
 * + bed.wav (ambience and SFX, always quieter than the narration).
 * Ending: comments panel (SCENE_STYLE.md §0.9); faces stay below it (visual-check).
 */
const COMMENTS = [
	{ user: 'BlokBiru_07', text: 'Angkaku 12... tapi 10 soal PR 😅', likes: '4,1 rb', pinned: true, avatar: { head: '#F8D038', body: '#2865E8' } },
	{ user: 'nanaRBX', text: 'Pak RT 999 wkwkwk 😂', likes: '2,7 rb', avatar: { head: '#C68642', body: '#EF476F' } },
	{ user: 'kucingTetangga', text: 'Aku nggak salah apa-apa 😾', likes: '1,9 rb', avatar: { head: '#F29A3A', body: '#F29A3A' } },
	{ user: 'raka.obby', text: 'Kue gosong tetap enak kok Bu', likes: '980', avatar: { head: '#E0AC69', body: '#06D6A0' } },
];
export const Episode = () => {
	const { fps } = useVideoConfig();
	return (
		<AbsoluteFill style={{ backgroundColor: '#000' }}>
			<Stage3D />
			<Captions3D />
			<Sequence from={Math.round(PANEL_AT * fps)}>
				<CommentsPanel comments={COMMENTS} count="18,4 rb" />
			</Sequence>
			<Audio src={staticFile('narasi.mp3')} />
			<Audio src={staticFile('bed.wav')} volume={0.8} />
		</AbsoluteFill>
	);
};
