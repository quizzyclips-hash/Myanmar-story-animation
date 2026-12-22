import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Series,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { SceneRenderer } from "./components/SceneRenderer";
import type { StoryData } from "./types/scenes";

export type MyanmarStoryProps = {
  story: StoryData;
};

const EpisodeProgressBar: React.FC = () => {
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
    <div
      className="pointer-events-none absolute left-10 right-10 z-50 h-3 overflow-hidden rounded-full bg-black/20"
      style={{ top: 54 }}
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${progressPct}%`,
          backgroundColor: "#FBBF24",
          boxShadow: "0 0 8px rgba(251, 191, 36, 0.7)",
        }}
      />
    </div>
  );
};

export const MyanmarStory: React.FC<MyanmarStoryProps> = ({ story }) => {
  return (
    <AbsoluteFill className="bg-[#F2DFC6] overflow-hidden">
      <Series>
        {story.scenes.map((scene) => (
          <Series.Sequence
            key={scene.id}
            name={scene.id}
            durationInFrames={scene.durationInFrames}
          >
            <SceneRenderer scene={scene} seriesTitle={story.seriesTitle} />
          </Series.Sequence>
        ))}
      </Series>
      <EpisodeProgressBar />
    </AbsoluteFill>
  );
};
