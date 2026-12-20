import React from 'react';
import {Composition} from 'remotion';
import {EMU_WAR_FRAMES, EmuWar, FPS} from './episodes/emu-war/Episode';
import {LookDev} from './episodes/lookdev/LookDev';
import {EMU_V2_FRAMES, EmuWarV2} from './episodes/emu-war-v2/Episode';
import {LEMONADE_FRAMES, Lemonade} from './episodes/lemonade/Episode';
import {AI_SPACE_FRAMES, AISpace} from './episodes/ai-space/Episode';
import {NVIDIA_FRAMES, Nvidia} from './episodes/nvidia/Episode';
import {BEAST_FRAMES, BeastGames} from './episodes/beast/Episode';
import {MPEMBA_FRAMES, Mpemba} from './episodes/mpemba/Episode';
import {GORDIAN_FRAMES, GordianKnot} from './episodes/gordian/Episode';
import {ELEPHANT_FRAMES, CaoChong} from './episodes/elephant/Episode';
import {TinyValley, VOXEL_FRAMES} from './episodes/voxel/Voxel';
import {INKTEST_FRAMES, InkTest} from './episodes/inktest/InkTest';
import {MICRO_FRAMES, Microwave60} from './episodes/microwave/Micro';
import {BULB_FRAMES, LightBulb} from './episodes/bulb/Bulb';
import {TOILET_FRAMES, ToiletFlush} from './episodes/toilet/Toilet';
import {TURBINE_FRAMES, WindTurbine} from './episodes/turbine/Turbine';
import {HUMAN_FRAMES, HumanTest} from './episodes/human/Human';
import {ACTING_FRAMES, ActingTest} from './episodes/acting/Acting';
import {BlockDuel, DUEL_FRAMES} from './episodes/duel/Duel';
import {PHONECAM_FRAMES, PhoneCamera} from './episodes/phonecam/PhoneCam';
import {TOWN2_FRAMES, Town2} from './episodes/town2/Town2';
import {TOWN1_FRAMES, Town1} from './episodes/town1/Town1';
import {RBTEST2_FRAMES, RbTest2} from './episodes/rbtest2/RbTest2';
import {RIGTEST_FRAMES, RigTest} from './episodes/rigtest/RigTest';
import {MODELTEST_FRAMES, ModelTest} from './episodes/modeltest/ModelTest';
import {NUMBERS_FRAMES, Numbers} from './episodes/numbers/Numbers';
import {SWAP_FRAMES, Swap} from './episodes/swap/Swap';
import {GCF_FPS, GCF_FRAMES, Gcf} from './episodes/gcf/Gcf';
import {Cards, CARDS_FPS, CARDS_FRAMES} from './episodes/cards/Cards';
import {Cards2, CARDS2_FPS, CARDS2_FRAMES} from './episodes/cards2/Cards2';
import {Funk, FUNK_FPS, FUNK_FRAMES} from './episodes/funk/Funk';
import {FreePeriod, FREE_FPS, FREE_FRAMES} from './episodes/freeperiod/Free';
import {SpeedShort, SPEED_FPS, SPEED_FRAMES} from './episodes/speed/Speed';
import {PartyShort, PARTY_FPS, PARTY_FRAMES} from './episodes/party/Party';
import {SantaShort, SANTA_FPS, SANTA_FRAMES} from './episodes/santa/Santa';
import {RaceShort, RACE_FPS, RACE_FRAMES} from './episodes/race/Race';
import {CheeseShort, CHEESE_FPS, CHEESE_FRAMES} from './episodes/cheese/Cheese';
import {CenatShort, CENAT_FPS, CENAT_FRAMES} from './episodes/cenat/Cenat';
import {SnowShort, SNOW_FPS, SNOW_FRAMES} from './episodes/snow/Snow';
import {BellShort, BELL_FPS, BELL_FRAMES} from './episodes/bell/Bell';
import {PropTest} from './episodes/cheese/PropTest';
import {MirrorShort, MIRROR_FPS, MIRROR_FRAMES} from './episodes/mirror/Mirror';
import {UnderbedShort, UB_FPS, UB_FRAMES} from './episodes/underbed/Underbed';
import {CastSheet} from './episodes/cast/CastSheet';
import {ExtrasSheet} from './episodes/cast/ExtrasSheet';
import {TestReal} from './episodes/bell2/TestReal';
import {Bell2Short, BELL2_FPS, BELL2_FRAMES} from './episodes/bell2/Bell2';
import {Days7, D7_FPS, D7_FRAMES} from './episodes/days7/Days7';
import {ScModelTest, SC_TEST_FRAMES} from './episodes/scarecrow/ModelTest';
import {Scarecrow, SC_FPS, SC_FRAMES} from './episodes/scarecrow/Scarecrow';
import {RBTEST_FRAMES, RbTest} from './episodes/rbtest/RbTest';
import {AVTEST_FRAMES, AvatarTest} from './episodes/inkstory/AvatarTest';
import {INKSTORY_FRAMES, InkStory} from './episodes/inkstory/InkStory';
import {BLOCKY_FRAMES, BlockyTest} from './episodes/blocky/Blocky';
import {MPEMBAINK_FRAMES, MpembaInk} from './episodes/mpembaink/MpembaInk';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="EmuWar" component={EmuWar} durationInFrames={EMU_WAR_FRAMES} fps={FPS} width={1080} height={1920} />
		<Composition id="LookDev" component={LookDev} durationInFrames={20} fps={30} width={1080} height={1920} />
		<Composition id="EmuWarV2" component={EmuWarV2} durationInFrames={EMU_V2_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Lemonade" component={Lemonade} durationInFrames={LEMONADE_FRAMES} fps={30} width={720} height={1280} />
		<Composition id="AISpace" component={AISpace} durationInFrames={AI_SPACE_FRAMES} fps={30} width={720} height={1280} />
		<Composition id="Microwave" component={Microwave60} durationInFrames={MICRO_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Bulb" component={LightBulb} durationInFrames={BULB_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Toilet" component={ToiletFlush} durationInFrames={TOILET_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Turbine" component={WindTurbine} durationInFrames={TURBINE_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Human" component={HumanTest} durationInFrames={HUMAN_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Acting" component={ActingTest} durationInFrames={ACTING_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Duel" component={BlockDuel} durationInFrames={DUEL_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="PhoneCam" component={PhoneCamera} durationInFrames={PHONECAM_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="MpembaInk" component={MpembaInk} durationInFrames={MPEMBAINK_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="InkTest" component={InkTest} durationInFrames={INKTEST_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="TinyValley" component={TinyValley} durationInFrames={VOXEL_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="CaoChong" component={CaoChong} durationInFrames={ELEPHANT_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="GordianKnot" component={GordianKnot} durationInFrames={GORDIAN_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Mpemba" component={Mpemba} durationInFrames={MPEMBA_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="BeastGames" component={BeastGames} durationInFrames={BEAST_FRAMES} fps={30} width={1280} height={720} />
		<Composition id="Nvidia" component={Nvidia} durationInFrames={NVIDIA_FRAMES} fps={30} width={720} height={1280} />
		<Composition id="Blocky" component={BlockyTest} durationInFrames={BLOCKY_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="InkStory" component={InkStory} durationInFrames={INKSTORY_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="AvatarTest" component={AvatarTest} durationInFrames={AVTEST_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Numbers" component={Numbers} durationInFrames={NUMBERS_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Swap" component={Swap} durationInFrames={SWAP_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Gcf" component={Gcf} durationInFrames={GCF_FRAMES} fps={GCF_FPS} width={1080} height={1920} />
		<Composition id="Cards" component={Cards} durationInFrames={CARDS_FRAMES} fps={CARDS_FPS} width={1080} height={1920} />
		<Composition id="Cards2" component={Cards2} durationInFrames={CARDS2_FRAMES} fps={CARDS2_FPS} width={1080} height={1920} />
		<Composition id="Funk" component={Funk} durationInFrames={FUNK_FRAMES} fps={FUNK_FPS} width={1080} height={1920} />
			<Composition id="FreePeriod" component={FreePeriod} durationInFrames={FREE_FRAMES} fps={FREE_FPS} width={1080} height={1920} />
			<Composition id="Days7" component={Days7} durationInFrames={D7_FRAMES} fps={D7_FPS} width={1280} height={720} />
			<Composition id="ScModelTest" component={ScModelTest} durationInFrames={SC_TEST_FRAMES} fps={30} width={1600} height={500} />
			<Composition id="Scarecrow" component={Scarecrow} durationInFrames={SC_FRAMES} fps={SC_FPS} width={1280} height={720} />
			<Composition id="SpeedShort" component={SpeedShort} durationInFrames={SPEED_FRAMES} fps={SPEED_FPS} width={1080} height={1920} />
			<Composition id="PartyShort" component={PartyShort} durationInFrames={PARTY_FRAMES} fps={PARTY_FPS} width={1080} height={1920} />
			<Composition id="SantaShort" component={SantaShort} durationInFrames={SANTA_FRAMES} fps={SANTA_FPS} width={1080} height={1920} />
			<Composition id="Race" component={RaceShort} durationInFrames={RACE_FRAMES} fps={RACE_FPS} width={1080} height={1920} />
			<Composition id="Mirror" component={MirrorShort} durationInFrames={MIRROR_FRAMES} fps={MIRROR_FPS} width={1080} height={1920} />
			<Composition id="Underbed" component={UnderbedShort} durationInFrames={UB_FRAMES} fps={UB_FPS} width={1080} height={1920} />
			<Composition id="CastSheet" component={CastSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
			<Composition id="ExtrasSheet" component={ExtrasSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
			<Composition id="Cheese" component={CheeseShort} durationInFrames={CHEESE_FRAMES} fps={CHEESE_FPS} width={1080} height={1920} />
			<Composition id="Cenat" component={CenatShort} durationInFrames={CENAT_FRAMES} fps={CENAT_FPS} width={1080} height={1920} />
			<Composition id="Snow" component={SnowShort} durationInFrames={SNOW_FRAMES} fps={SNOW_FPS} width={1080} height={1920} />
			<Composition id="Bell" component={BellShort} durationInFrames={BELL_FRAMES} fps={BELL_FPS} width={1080} height={1920} />
			<Composition id="Bell2" component={Bell2Short} durationInFrames={BELL2_FRAMES} fps={BELL2_FPS} width={1080} height={1920} />
			<Composition id="PropTest" component={PropTest} durationInFrames={30} fps={60} width={540} height={620} />
			<Composition id="TestReal" component={TestReal} durationInFrames={60} fps={60} width={540} height={960} />
		<Composition id="RbTest" component={RbTest} durationInFrames={RBTEST_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="RbTest2" component={RbTest2} durationInFrames={RBTEST2_FRAMES} fps={30} width={1080} height={1920} />
	<Composition id="RigTest" component={RigTest} durationInFrames={RIGTEST_FRAMES} fps={30} width={1080} height={1920} />
t	<Composition id="ModelTest" component={ModelTest} durationInFrames={MODELTEST_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Town1" component={Town1} durationInFrames={TOWN1_FRAMES} fps={30} width={1080} height={1920} />
		<Composition id="Town2" component={Town2} durationInFrames={TOWN2_FRAMES} fps={30} width={1080} height={1920} />
	</>
);
