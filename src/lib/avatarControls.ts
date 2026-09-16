export type SliderControl = {
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: "°";
};

export const avatarControls = {
  faceWidth: { label: "臉部寬度", min: 0.75, max: 1.25, step: 0.01 },
  faceHeight: { label: "臉部高度", min: 0.75, max: 1.25, step: 0.01 },
  eyeSize: { label: "眼睛大小", min: 0.6, max: 1.4, step: 0.01 },
  eyeSpacing: { label: "眼睛間距", min: 0.7, max: 1.3, step: 0.01 },
  eyeHeight: { label: "眼睛高度", min: -0.25, max: 0.25, step: 0.01 },
  eyeRotation: { label: "眼睛旋轉", min: -30, max: 30, step: 1, unit: "°" },
  noseSize: { label: "鼻子大小", min: 0.6, max: 1.4, step: 0.01 },
  noseHeight: { label: "鼻子高度", min: -0.2, max: 0.2, step: 0.01 },
  mouthWidth: { label: "嘴巴寬度", min: 0.6, max: 1.4, step: 0.01 },
  mouthHeight: { label: "嘴巴高度", min: -0.25, max: 0.25, step: 0.01 },
} satisfies Record<string, SliderControl>;
