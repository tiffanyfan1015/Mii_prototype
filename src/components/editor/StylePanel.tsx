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
  { value: "hair_07", label: "雲朵捲髮" },
  { value: "hair_08", label: "高馬尾" },
  { value: "hair_09", label: "精靈短髮" },
  { value: "hair_10", label: "中分弧線短髮" },
  { value: "hair_11", label: "法式波浪長髮" },
  { value: "hair_12", label: "俐落後梳" },
] as const;
const eyeOptions = [
  { value: "eye_01", label: "圓潤" },
  { value: "eye_02", label: "細長" },
  { value: "eye_03", label: "豆豆" },
  { value: "eye_04", label: "杏仁眼" },
  { value: "eye_05", label: "慵懶眼" },
  { value: "eye_06", label: "彎彎笑眼" },
  { value: "eye_07", label: "星光圓眼" },
  { value: "eye_08", label: "溫柔垂眼" },
] as const;
const noseOptions = [
  { value: "nose_01", label: "尖鼻" },
  { value: "nose_02", label: "圓鼻" },
  { value: "nose_03", label: "短鼻" },
  { value: "nose_04", label: "立體鼻樑" },
  { value: "nose_05", label: "寬圓鼻" },
  { value: "nose_06", label: "俏皮翹鼻" },
  { value: "nose_07", label: "秀氣鼻" },
  { value: "nose_08", label: "古典直鼻" },
] as const;
const mouthOptions = [
  { value: "mouth_01", label: "微笑" },
  { value: "mouth_02", label: "開心" },
  { value: "mouth_03", label: "平靜" },
  { value: "mouth_04", label: "驚喜" },
  { value: "mouth_05", label: "露齒笑" },
  { value: "mouth_06", label: "花瓣唇" },
  { value: "mouth_07", label: "俏皮歪嘴笑" },
  { value: "mouth_08", label: "柔和淺笑" },
] as const;
const topOptions = [
  { value: "top_01", label: "日常針織" },
  { value: "top_02", label: "學院襯衫" },
  { value: "top_03", label: "輕鬆開衫" },
  { value: "top_04", label: "口袋帽衫" },
  { value: "top_05", label: "高領針織" },
  { value: "top_06", label: "休閒西裝" },
] as const;
const philosopherHair = [
  { value: "socrates_statue", label: "雕像捲髮" },
  { value: "socrates_bald", label: "經典稀疏" },
  { value: "socrates_curls", label: "兩側捲髮" },
  { value: "socrates_swept", label: "後梳白髮" },
  { value: "socrates_waves", label: "古典波浪" },
  { value: "socrates_tied", label: "哲人髮髻" },
  { value: "socrates_crop", label: "清爽鬢髮" },
  { value: "socrates_draped", label: "自然披髮" },
  { value: "socrates_ripple", label: "銀絲短捲" },
] as const;
const beardOptions = [
  { value: "beard_short", label: "俐落短鬍" },
  { value: "beard_full", label: "經典捲鬍" },
  { value: "beard_long", label: "哲人長鬍" },
] as const;
const philosopherTops = [
  { value: "robe_classic", label: "古典長袍" },
  { value: "robe_mantle", label: "披肩長袍" },
  { value: "robe_belted", label: "束腰長袍" },
  { value: "robe_trim", label: "金邊禮袍" },
  { value: "top_02", label: "學院襯衫" },
  { value: "top_03", label: "現代開衫" },
  { value: "top_04", label: "口袋帽衫" },
  { value: "top_05", label: "高領針織" },
  { value: "top_06", label: "休閒西裝" },
] as const;
const glassesOptions = [
  { value: "none", label: "不戴眼鏡" },
  { value: "round", label: "復古圓框" },
  { value: "square", label: "文青方框" },
  { value: "cat_eye", label: "貓眼鏡框" },
  { value: "sunglasses", label: "經典墨鏡" },
] as const;
const earringOptions = [
  { value: "none", label: "不戴耳環" },
  { value: "stud", label: "小巧耳釘" },
  { value: "hoop", label: "圓圈耳環" },
  { value: "drop", label: "垂墜耳環" },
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
  const updateAccessories = useAvatarStore((state) => state.updateAccessories);

  return (
    <div className="style-panel">
      <div className="control-group">
        <h3>造型</h3>
        <PresetField label="髮型" value={config.hair.style} options={socrates ? philosopherHair : hairOptions} onChange={(style: AvatarConfig["hair"]["style"]) => updateHair({ style })} />
        {socrates && <PresetField label="鬍鬚" value={config.beard.style} options={beardOptions} onChange={(style: AvatarConfig["beard"]["style"]) => updateBeard({ style })} />}
      </div>
      <div className="control-group">
        <h3>五官與表情</h3>
        <PresetField label="眼型" value={config.eyes.style} options={eyeOptions} onChange={(style: AvatarConfig["eyes"]["style"]) => updateEyes({ style })} />
        <PresetField label="鼻型" value={config.nose.style} options={noseOptions} onChange={(style: AvatarConfig["nose"]["style"]) => updateNose({ style })} />
        <PresetField label="嘴型" value={config.mouth.style} options={mouthOptions} onChange={(style: AvatarConfig["mouth"]["style"]) => updateMouth({ style })} />
      </div>
      <div className="control-group">
        <h3>穿搭</h3>
        <PresetField label="服裝" value={config.clothes.top} options={socrates ? philosopherTops : topOptions} onChange={(top: AvatarConfig["clothes"]["top"]) => updateClothes({ top })} />
      </div>
      <div className="control-group accessory-panel">
        <h3>配件</h3>
        <PresetField label="眼鏡" value={config.accessories.glasses} options={glassesOptions} onChange={(glasses) => updateAccessories({ glasses })} />
        {config.accessories.glasses !== "none" && <ColorField id="glasses-color" label="鏡框顏色" value={config.accessories.glassesColor} onChange={(glassesColor) => updateAccessories({ glassesColor })} />}
        <PresetField label="耳環" value={config.accessories.earrings} options={earringOptions} onChange={(earrings) => updateAccessories({ earrings })} />
        {config.accessories.earrings !== "none" && <ColorField id="earring-color" label="耳環顏色" value={config.accessories.earringColor} onChange={(earringColor) => updateAccessories({ earringColor })} />}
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
