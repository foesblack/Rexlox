import { AbsoluteFill, Sequence } from 'remotion';
import {
	AYAH,
	Camera,
	Caption,
	Classroom,
	ClassroomForeground,
	ComicText,
	CommentsPanel,
	DayTitle,
	dayTitleText,
	GameBanner,
	HomeForeground,
	HomeLivingRoom,
	IBU_GURU,
	PLAZA_SPAWN,
	REXLOX,
	RobloxHud,
	RobloxPlaza,
	Vignette,
	type CameraKey,
	type SrtCue,
} from '../master';
import { MURID_BUDI, MURID_SINTA, NOOB } from '../npc/temporary';
import { Actor } from '../rig/Actor';
import { cheer, laugh, scold, shock, wave } from '../rig/poses';
import { CAPTION_Y } from '../Episode';

/**
 * StyleV2Preview: every REXLOX style v2 part (SCENE_STYLE.md §0) in ~8 s,
 * cut every ~1.2 s. No audio, not an episode. Use it to check the look after
 * changing a v2 component: `npm run preview` → out/StyleV2Preview.mp4.
 */
export const STYLE_V2_PREVIEW_FRAMES = 240;

const Overlay = ({ children }: { children: React.ReactNode }) => (
	<AbsoluteFill style={{ pointerEvents: 'none' }}>
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
			{children}
		</svg>
	</AbsoluteFill>
);

const push = (len: number, z0: number, z1: number, x = 0, y = 0, dx = 30, dy = 0): CameraKey[] => [
	{ frame: 0, zoom: z0, x, y },
	{ frame: len, zoom: z1, x: x + dx, y: y + dy },
];

/** Small crowd on the plaza (seeded positions, low detail by scale). */
const Crowd = () => {
	const specs = [NOOB, MURID_BUDI, MURID_SINTA];
	const spots = [
		[200, 900], [380, 860], [720, 880], [890, 930], [150, 1300], [930, 1330], [300, 1480], [790, 1500], [560, 1560],
	];
	return (
		<>
			{spots
				.sort((a, b) => a[1] - b[1])
				.map(([x, y], i) => (
					<Actor key={i} spec={specs[i % 3]} x={x} y={y} unit={0.18 + (y - 860) * 0.00025} seed={i + 20} expr="senang" pose={i % 2 ? wave : undefined} />
				))}
		</>
	);
};

const CUTS = [0, 40, 80, 115, 150, 190, 240];

const DEMO_CAPTIONS: SrtCue[] = [
	{ index: 1, startMs: 0, endMs: 1300, text: '{kuning:HARI} pertama!' },
	{ index: 2, startMs: 1350, endMs: 2650, text: 'Ayah {hijau:main}' },
	{ index: 3, startMs: 2700, endMs: 3800, text: '{merah:APA?!}' },
	{ index: 4, startMs: 3850, endMs: 5000, text: 'Nilai {merah:MERAH!}' },
	{ index: 5, startMs: 5050, endMs: 6300, text: 'PUSH-UP {kuning:SERATUS}' },
	{ index: 6, startMs: 6350, endMs: 8000, text: 'Komentar {hijau:GURU!}' },
];

export const StyleV2Preview = () => (
	<AbsoluteFill style={{ backgroundColor: '#79C6FF' }}>
		{/* 1. Game world establishing: plaza, crowd, HUD, day title */}
		<Sequence from={CUTS[0]} durationInFrames={CUTS[1] - CUTS[0]}>
			<Camera keys={push(40, 0.95, 1.05, 0, -60, 0, 40)}>
				<RobloxPlaza />
				<Crowd />
				<Actor spec={REXLOX} x={PLAZA_SPAWN.x} y={PLAZA_SPAWN.y} unit={0.32} seed={1} pose={wave} nametag="Rexlox" />
			</Camera>
			<Vignette />
			<RobloxHud players={24} />
			<DayTitle text={dayTitleText(1)} at={2} hold={18} />
		</Sequence>

		{/* 2. Real world: layered living room, two-shot, foreground table, sound word */}
		<Sequence from={CUTS[1]} durationInFrames={CUTS[2] - CUTS[1]}>
			<Camera keys={push(40, 1.0, 1.08, -20, 40)}>
				<HomeLivingRoom />
				<Actor spec={AYAH} x={330} y={1640} unit={1.0} seed={13} expr="senang" pose={wave} />
				<Actor spec={REXLOX} x={790} y={1660} unit={1.0} seed={1} expr="senang" />
				<HomeForeground y={1640} mugText="#1" />
			</Camera>
			<Vignette />
			<Overlay>
				<ComicText text="TING!" x={830} y={520} at={8} />
			</Overlay>
		</Sequence>

		{/* 3. Close-up reaction: face above the caption, comic FX */}
		<Sequence from={CUTS[2]} durationInFrames={CUTS[3] - CUTS[2]}>
			<Camera keys={push(35, 1.08, 1.0, 0, 0, 0, 20)} shakes={[{ at: 2, amplitude: 14, durationInFrames: 10 }]}>
				<HomeLivingRoom />
				<Actor spec={REXLOX} x={540} y={1990} unit={2.3} seed={1} expr="kaget" pose={shock} fx={['sweat', 'shock']} />
			</Camera>
			<Vignette />
			<Overlay>
				<ComicText text="BRAK!" x={230} y={430} at={2} rotate={-12} />
			</Overlay>
		</Sequence>

		{/* 4. Classroom close-up with steam FX, foreground desk, bad game banner */}
		<Sequence from={CUTS[3]} durationInFrames={CUTS[4] - CUTS[3]}>
			<Camera keys={push(35, 1.0, 1.08, 0, 40)}>
				<Classroom />
				<Actor spec={IBU_GURU} x={560} y={1690} unit={1.55} seed={3} expr="marah" pose={scold} fx={['steam']} />
				<ClassroomForeground y={1720} />
			</Camera>
			<Vignette />
			<GameBanner label="NILAI AYAH" value="45" tone="bad" icon="cross" at={4} y={330} />
		</Sequence>

		{/* 5. Game world mid shot: spawn pad, chat + join, counting banner */}
		<Sequence from={CUTS[4]} durationInFrames={CUTS[5] - CUTS[4]}>
			<Camera keys={push(40, 1.0, 1.06, 0, 160, 0, 20)}>
				<RobloxPlaza />
				<Actor spec={REXLOX} x={PLAZA_SPAWN.x} y={PLAZA_SPAWN.y + 30} unit={0.9} seed={1} expr="senang" pose={cheer} nametag="Rexlox" fx={['sparkle']} />
			</Camera>
			<Vignette />
			<RobloxHud
				players={24}
				joinAt={14}
				chat={[
					{ user: 'MuridRajin', color: '#5EEA6A', text: 'halo semua!', at: 2 },
					{ user: 'NoobSejati', color: '#FFD43B', text: 'ayo main obby', at: 10 },
					{ user: 'Ayah', color: '#4CC9FF', text: 'bergabung ke server', at: 14 },
				]}
				typing={{ text: 'Rexlox: woah!', at: 20 }}
			/>
			<GameBanner label="PUSH-UP" from={0} to={100} countFrames={26} suffix="/100" tone="good" icon="bolt" at={6} y={1520} />
		</Sequence>

		{/* 6. Ending: comments panel over laughing characters (no end screen) */}
		<Sequence from={CUTS[5]} durationInFrames={CUTS[6] - CUTS[5]}>
			<Camera keys={push(50, 1.0, 1.06, 0, 120)}>
				<HomeLivingRoom />
				<Actor spec={AYAH} x={330} y={1760} unit={1.25} seed={13} expr="senang" pose={laugh} />
				<Actor spec={REXLOX} x={780} y={1780} unit={1.25} seed={1} expr="senang" pose={laugh} />
				<HomeForeground y={1700} />
			</Camera>
			<Vignette />
			<CommentsPanel
				at={2}
				count="24,6 rb"
				comments={[
					{ user: 'RexloxFans', text: 'GURU', likes: '9,9 rb', pinned: true },
					{ user: 'MuridRajin', text: 'GURU!!', likes: '5,4 rb', avatar: { head: '#F2C08A', body: '#C7832E' } },
					{ user: 'NoobSejati', text: 'ibuku cocok jadi guru', likes: '3,4 rb', avatar: { head: '#F8D038', body: '#1C7FD6' } },
				]}
			/>
		</Sequence>

		<Caption cues={DEMO_CAPTIONS} mode="cue" y={CAPTION_Y} />
	</AbsoluteFill>
);
