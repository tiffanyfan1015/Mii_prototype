import type { AvatarConfig } from "../types/avatar";

export const defaultAvatarConfig: AvatarConfig = {
  version: 1,
  characterKind: "mii",
  beard: { style: "none", color: "#3a2926" },
  gender: "male",
  accessories: { glasses: "none", glassesColor: "#735a36", earrings: "none", earringColor: "#d5aa60" },
  skinColor: "#edbb98",
  body: { scale: 1 },
  face: { width: 1, height: 1 },
  hair: { style: "hair_01", color: "#3a2926" },
  eyes: {
    style: "eye_01",
    color: "#2f4039",
    size: 1,
    spacing: 1,
    height: 0,
    rotation: 0,
  },
  nose: { style: "nose_01", size: 1, height: 0 },
  mouth: { style: "mouth_01", width: 1, height: 0 },
  clothes: {
    top: "top_01",
    topColor: "#5d7f70",
    bottomColor: "#424b48",
  },
};

export const socratesDefaults: AvatarConfig = {
  ...structuredClone(defaultAvatarConfig),
  characterKind: "socrates",
  skinColor: "#dcb28f",
  face: { width: 1.08, height: 1 },
  hair: { style: "socrates_bald", color: "#d4d0c4" },
  beard: { style: "beard_full", color: "#d4d0c4" },
  eyes: { ...defaultAvatarConfig.eyes, color: "#685341", size: 0.88, height: -0.02 },
  nose: { style: "nose_02", size: 1.35, height: 0 },
  clothes: { top: "robe_classic", topColor: "#eee2c9", bottomColor: "#879687" },
};

export const defaultsFor = (kind: AvatarConfig["characterKind"]) => kind === "socrates" ? socratesDefaults : defaultAvatarConfig;
