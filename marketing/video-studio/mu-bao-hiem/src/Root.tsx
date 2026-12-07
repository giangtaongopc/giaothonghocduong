import { Composition } from "remotion";
import { HelmetPreview } from "./Composition";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MuBaoHiem"
      component={HelmetPreview}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
