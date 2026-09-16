export type CharacterKind = "mii" | "socrates";
export type AvatarConfig = {
  version: 1;
  characterKind: CharacterKind;
  beard: { style: "none" | "beard_short" | "beard_full" | "beard_long"; color: string };
  gender: "male" | "female";
  skinColor: string;
  body: {
    scale: number;
  };
  face: {
    width: number;
    height: number;
  };
  hair: {
    style: "hair_01" | "hair_02" | "hair_03" | "hair_04" | "hair_05" | "hair_06" | "socrates_bald" | "socrates_curls" | "socrates_swept" | "socrates_statue";
    color: string;
  };
  eyes: {
    style: "eye_01" | "eye_02" | "eye_03";
    color: string;
    size: number;
    spacing: number;
    height: number;
    rotation: number;
  };
  nose: {
    style: "nose_01" | "nose_02" | "nose_03";
    size: number;
    height: number;
  };
  mouth: {
    style: "mouth_01" | "mouth_02" | "mouth_03";
    width: number;
    height: number;
  };
  clothes: {
    top: "top_01" | "top_02" | "top_03" | "robe_classic" | "robe_mantle";
    topColor: string;
    bottomColor: string;
  };
};
