import React from "react";
import { Composition } from "remotion";
import { MyanmarStory } from "./Composition";
import scenesData from "./data/scenes.json";
import type { StoryData } from "./types/scenes";

const story = scenesData as StoryData;

export const getTotalDurationInFrames = (data: StoryData): number =>
  data.scenes.reduce((total, scene) => total + scene.durationInFrames, 0);

export const RemotionRoot: React.FC = () => {
  const totalFrames = getTotalDurationInFrames(story);

  return (
    <>
      <Composition
        id="MyanmarStory"
        component={MyanmarStory}
        durationInFrames={totalFrames}
        fps={story.fps}
        width={story.width}
        height={story.height}
        defaultProps={{
          story,
        }}
      />
    </>
  );
};
