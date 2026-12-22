import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneRenderer } from "./components/SceneRenderer";
import type { BgmMood, StoryData } from "./types/scenes";

export type MyanmarStoryProps = {
  story: StoryData;
};

const BGM_FILE_MAP: Record<BgmMood, string> = {
  emotional: "bgm/emotional_lofi.wav",
  calm: "bgm/calm_rain.wav",
  comedy: "bgm/upbeat_comedy.wav",
};

const BGM_VOLUME = 0.08;

const ThinTopProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPct = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [0, 100],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <div className="pointer-events-none absolute left-0 right-0 top-0 z-50 h-[7px] bg-black/25">
      <div
        className="h-full"
        style={{
          width: `${progressPct}%`,
          background: "linear-gradient(90deg, #FBBF24 0%, #FB7185 100%)",
        }}
      />
    </div>
  );
};

export const MyanmarStory: React.FC<MyanmarStoryProps> = ({ story }) => {
  const bgmMood: BgmMood = story.bgm_mood ?? "emotional";
  const bgmPath = BGM_FILE_MAP[bgmMood] ?? BGM_FILE_MAP.emotional;
  const lastIndex = story.scenes.length - 1;

  return (
    <AbsoluteFill className="bg-zinc-950 overflow-hidden">
      {/* Subtle copyright-free ambient BGM looped at 8% so voiceover stays crisp */}
      <Audio src={staticFile(bgmPath)} volume={BGM_VOLUME} loop />

      <Series>
        {story.scenes.map((scene, index) => {
          const isLastScene = index === lastIndex;
          const engagementQuestion =
            scene.engagementQuestion ??
            (isLastScene ? story.engagementQuestion : undefined);

          return (
            <Series.Sequence
              key={scene.id}
              name={scene.id}
              durationInFrames={scene.durationInFrames}
            >
              <SceneRenderer
                scene={scene}
                sceneIndex={index}
                isLastScene={isLastScene}
                engagementQuestion={engagementQuestion}
              />
            </Series.Sequence>
          );
        })}
      </Series>
      <ThinTopProgressBar />
    </AbsoluteFill>
  );
};
