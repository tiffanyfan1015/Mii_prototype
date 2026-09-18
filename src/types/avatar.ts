export type CharacterKind = "mii" | "socrates";
export type AvatarConfig = {
  version: 1;
  characterKind: CharacterKind;
  beard: { style: "none" | "beard_short" | "beard_full" | "beard_long"; color: string };
  gender: "male" | "female";
  accessories: {
    glasses: "none" | "round" | "square" | "cat_eye" | "sunglasses";
    glassesColor: string;
    earrings: "none" | "stud" | "hoop" | "drop";
    earringColor: string;
  };
  skinColor: string;
  body: {
    scale: number;
  };
  face: {
    width: number;
    height: number;
  };
  hair: {
    style: "hair_01" | "hair_02" | "hair_03" | "hair_04" | "hair_05" | "hair_06" | "hair_07" | "hair_08" | "hair_09" | "hair_10" | "hair_11" | "hair_12" | "socrates_bald" | "socrates_curls" | "socrates_swept" | "socrates_statue" | "socrates_waves" | "socrates_tied" | "socrates_crop" | "socrates_draped" | "socrates_ripple";
    color: string;
  };
  eyes: {
    style: "eye_01" | "eye_02" | "eye_03" | "eye_04" | "eye_05" | "eye_06" | "eye_07" | "eye_08";
    color: string;
    size: number;
    spacing: number;
    height: number;
    rotation: number;
  };
  nose: {
    style: "nose_01" | "nose_02" | "nose_03" | "nose_04" | "nose_05" | "nose_06" | "nose_07" | "nose_08";
    size: number;
    height: number;
  };
  mouth: {
    style: "mouth_01" | "mouth_02" | "mouth_03" | "mouth_04" | "mouth_05" | "mouth_06" | "mouth_07" | "mouth_08";
    width: number;
    height: number;
  };
  clothes: {
    top: "top_01" | "top_02" | "top_03" | "top_04" | "top_05" | "top_06" | "robe_classic" | "robe_mantle" | "robe_belted" | "robe_trim";
    topColor: string;
    bottomColor: string;
  };
};
