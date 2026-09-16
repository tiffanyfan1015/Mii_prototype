"use client";

import { avatarControls } from "@/lib/avatarControls";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import SliderField from "./SliderField";

export default function FacePanel() {
  const face = useAvatarStore((state) => state.config.face);
  const eyes = useAvatarStore((state) => state.config.eyes);
  const nose = useAvatarStore((state) => state.config.nose);
  const mouth = useAvatarStore((state) => state.config.mouth);
  const updateFace = useAvatarStore((state) => state.updateFace);
  const updateEyes = useAvatarStore((state) => state.updateEyes);
  const updateNose = useAvatarStore((state) => state.updateNose);
  const updateMouth = useAvatarStore((state) => state.updateMouth);

  return (
    <div className="face-panel">
      <div className="control-group">
        <h3>臉型</h3>
        <SliderField id="face-width" {...avatarControls.faceWidth} value={face.width} onChange={(width) => updateFace({ width })} />
        <SliderField id="face-height" {...avatarControls.faceHeight} value={face.height} onChange={(height) => updateFace({ height })} />
      </div>
      <div className="control-group">
        <h3>眼睛</h3>
        <SliderField id="eye-size" {...avatarControls.eyeSize} value={eyes.size} onChange={(size) => updateEyes({ size })} />
        <SliderField id="eye-spacing" {...avatarControls.eyeSpacing} value={eyes.spacing} onChange={(spacing) => updateEyes({ spacing })} />
        <SliderField id="eye-height" {...avatarControls.eyeHeight} value={eyes.height} onChange={(height) => updateEyes({ height })} />
        <SliderField id="eye-rotation" {...avatarControls.eyeRotation} value={eyes.rotation} onChange={(rotation) => updateEyes({ rotation })} />
      </div>
      <div className="control-group">
        <h3>鼻子與嘴巴</h3>
        <SliderField id="nose-size" {...avatarControls.noseSize} value={nose.size} onChange={(size) => updateNose({ size })} />
        <SliderField id="nose-height" {...avatarControls.noseHeight} value={nose.height} onChange={(height) => updateNose({ height })} />
        <SliderField id="mouth-width" {...avatarControls.mouthWidth} value={mouth.width} onChange={(width) => updateMouth({ width })} />
        <SliderField id="mouth-height" {...avatarControls.mouthHeight} value={mouth.height} onChange={(height) => updateMouth({ height })} />
      </div>
    </div>
  );
}
