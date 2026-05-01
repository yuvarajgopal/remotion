import "./index.css";
import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import {
  PayrollPitch,
  payrollPitchCalculateMetadata,
} from "./PayrollPitch";
import type { PayrollPitchProps } from "./PayrollPitch";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 30-second intro (original) */}
      <Composition
        id="PayrollGenIntro"
        component={MyComposition}
        durationInFrames={900}
        fps={30}
        width={1280}
        height={720}
      />

      {/* 60-second pitch deck with voiceover */}
      <Composition
        id="PayrollPitch"
        component={PayrollPitch}
        durationInFrames={1800}   // fallback; overridden by calculateMetadata
        fps={30}
        width={1280}
        height={720}
        defaultProps={{
          slideDurations: [300,180,240,240,240,240,240,240,240,360],
          slideHasAudio:  [false,false,false,false,false,false,false,false,false,false],
        } satisfies PayrollPitchProps}
        calculateMetadata={payrollPitchCalculateMetadata}
      />
    </>
  );
};
