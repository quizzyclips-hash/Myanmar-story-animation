import React from "react";
import { Composition } from "remotion";
import { getOutroDurationFrames, MyanmarStory } from "./Composition";
import scenesData from "./data/scenes.json";
import type { StoryData } from "./types/scenes";

const story = scenesData as StoryData;

export const getTotalDurationInFrames = (data: StoryData): number => {
  const scenesTotal = data.scenes.reduce(
    (total, scene) => total + scene.durationInFrames,
    0
  );
  return scenesTotal + getOutroDurationFrames(data);
};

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
