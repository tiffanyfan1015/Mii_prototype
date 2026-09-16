"use client";

import { useAvatarStore } from "@/store/AvatarStoreProvider";
import type { AvatarConfig } from "@/types/avatar";
import ColorField from "./ColorField";
import PresetField from "./PresetField";

const hairOptions = [
  { value: "hair_01", label: "側分短髮" },
  { value: "hair_02", label: "蓬鬆短髮" },
  { value: "hair_03", label: "柔順短髮" },
  { value: "hair_04", label: "俐落鮑伯" },
  { value: "hair_05", label: "柔順長髮" },
  { value: "hair_06", label: "雙丸子頭" },
] as const;
const eyeOptions = [
  { value: "eye_01", label: "圓潤" },
  { value: "eye_02", label: "細長" },
  { value: "eye_03", label: "豆豆" },
] as const;
const noseOptions = [
  { value: "nose_01", label: "尖鼻" },
  { value: "nose_02", label: "圓鼻" },
  { value: "nose_03", label: "短鼻" },
] as const;
const mouthOptions = [
  { value: "mouth_01", label: "微笑" },
  { value: "mouth_02", label: "開心" },
  { value: "mouth_03", label: "平靜" },
] as const;
const topOptions = [
  { value: "top_01", label: "日常針織" },
  { value: "top_02", label: "學院襯衫" },
  { value: "top_03", label: "輕鬆開衫" },
] as const;
const philosopherHair = [
  { value: "socrates_statue", label: "雕像捲髮" },
  { value: "socrates_bald", label: "經典稀疏" },
  { value: "socrates_curls", label: "兩側捲髮" },
  { value: "socrates_swept", label: "後梳白髮" },
] as const;
const beardOptions = [
  { value: "beard_short", label: "俐落短鬍" },
  { value: "beard_full", label: "經典捲鬍" },
  { value: "beard_long", label: "哲人長鬍" },
] as const;
const philosopherTops = [
  { value: "robe_classic", label: "古典長袍" },
  { value: "robe_mantle", label: "披肩長袍" },
  { value: "top_02", label: "學院襯衫" },
  { value: "top_03", label: "現代開衫" },
] as const;

export default function StylePanel() {
  const config = useAvatarStore((state) => state.config);
  const socrates = config.characterKind === "socrates";
  const updateBeard = useAvatarStore((state) => state.updateBeard);
  const setSkinColor = useAvatarStore((state) => state.setSkinColor);
  const updateHair = useAvatarStore((state) => state.updateHair);
  const updateEyes = useAvatarStore((state) => state.updateEyes);
  const updateNose = useAvatarStore((state) => state.updateNose);
  const updateMouth = useAvatarStore((state) => state.updateMouth);
  const updateClothes = useAvatarStore((state) => state.updateClothes);

  return (
    <div className="style-panel">
      <div className="control-group">
        <h3>造型</h3>
        <PresetField label="髮型" value={config.hair.style} options={socrates ? philosopherHair : hairOptions} onChange={(style: AvatarConfig["hair"]["style"]) => updateHair({ style })} />
        {socrates && <PresetField label="鬍鬚" value={config.beard.style} options={beardOptions} onChange={(style: AvatarConfig["beard"]["style"]) => updateBeard({ style })} />}
        <PresetField label="眼型" value={config.eyes.style} options={eyeOptions} onChange={(style: AvatarConfig["eyes"]["style"]) => updateEyes({ style })} />
        <PresetField label="鼻型" value={config.nose.style} options={noseOptions} onChange={(style: AvatarConfig["nose"]["style"]) => updateNose({ style })} />
        <PresetField label="嘴型" value={config.mouth.style} options={mouthOptions} onChange={(style: AvatarConfig["mouth"]["style"]) => updateMouth({ style })} />
        <PresetField label="服裝" value={config.clothes.top} options={socrates ? philosopherTops : topOptions} onChange={(top: AvatarConfig["clothes"]["top"]) => updateClothes({ top })} />
      </div>
      <div className="control-group">
        <h3>顏色</h3>
        <ColorField id="skin-color" label="膚色" value={config.skinColor} onChange={setSkinColor} />
        <ColorField id="hair-color" label="髮色" value={config.hair.color} onChange={(color) => updateHair({ color })} />
        {socrates && <ColorField id="beard-color" label="鬍鬚顏色" value={config.beard.color} onChange={(color) => updateBeard({ color })} />}
        <ColorField id="eye-color" label="瞳色" value={config.eyes.color} onChange={(color) => updateEyes({ color })} />
        <ColorField id="top-color" label="上衣顏色" value={config.clothes.topColor} onChange={(topColor) => updateClothes({ topColor })} />
        <ColorField id="bottom-color" label={socrates && config.clothes.top.startsWith("robe_") ? "披肩與滾邊" : "下身顏色"} value={config.clothes.bottomColor} onChange={(bottomColor) => updateClothes({ bottomColor })} />
      </div>
    </div>
  );
}
