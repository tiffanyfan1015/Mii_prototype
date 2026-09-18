import { z } from "zod";
import { defaultsFor } from "./avatarDefaults";
import { avatarControls as controls } from "./avatarControls";
import type { AvatarConfig, CharacterKind } from "../types/avatar";

const number = (min: number, max: number, fallback: number) =>
  z.number().finite().transform((value) => Math.min(max, Math.max(min, value))).catch(fallback);
const range = (control: { min: number; max: number }, fallback: number) => number(control.min, control.max, fallback);
const color = (fallback: string) => z.string().regex(/^#[0-9a-fA-F]{6}$/).transform((value) => value.toLowerCase()).catch(fallback);

// Each known-version field is repaired independently; unknown versions are rejected as a whole.
const schemaFor = (kind: CharacterKind) => {
const defaults = defaultsFor(kind);
return z.object({
  version: z.literal(1),
  characterKind: z.literal(kind).default(kind),
  beard: z.object({
    style: z.enum(["none", "beard_short", "beard_full", "beard_long"]).catch(defaults.beard.style),
    color: color(defaults.beard.color),
  }).catch(defaults.beard),
  gender: z.enum(["male", "female"]).catch(defaults.gender),
  accessories: z.object({
    glasses: z.enum(["none", "round", "square", "cat_eye", "sunglasses"]).catch(defaults.accessories.glasses),
    glassesColor: color(defaults.accessories.glassesColor),
    earrings: z.enum(["none", "stud", "hoop", "drop"]).catch(defaults.accessories.earrings),
    earringColor: color(defaults.accessories.earringColor),
  }).catch(defaults.accessories),
  skinColor: color(defaults.skinColor),
  body: z.object({ scale: number(0.8, 1.2, defaults.body.scale) }).catch(defaults.body),
  face: z.object({
    width: range(controls.faceWidth, defaults.face.width),
    height: range(controls.faceHeight, defaults.face.height),
  }).catch(defaults.face),
  hair: z.object({
    style: z.enum(["hair_01", "hair_02", "hair_03", "hair_04", "hair_05", "hair_06", "hair_07", "hair_08", "hair_09", "hair_10", "hair_11", "hair_12", "socrates_bald", "socrates_curls", "socrates_swept", "socrates_statue", "socrates_waves", "socrates_tied", "socrates_crop", "socrates_draped", "socrates_ripple"]).catch(defaults.hair.style),
    color: color(defaults.hair.color),
  }).catch(defaults.hair),
  eyes: z.object({
    style: z.enum(["eye_01", "eye_02", "eye_03", "eye_04", "eye_05", "eye_06", "eye_07", "eye_08"]).catch(defaults.eyes.style),
    color: color(defaults.eyes.color),
    size: range(controls.eyeSize, defaults.eyes.size),
    spacing: range(controls.eyeSpacing, defaults.eyes.spacing),
    height: range(controls.eyeHeight, defaults.eyes.height),
    rotation: range(controls.eyeRotation, defaults.eyes.rotation),
  }).catch(defaults.eyes),
  nose: z.object({
    style: z.enum(["nose_01", "nose_02", "nose_03", "nose_04", "nose_05", "nose_06", "nose_07", "nose_08"]).catch(defaults.nose.style),
    size: range(controls.noseSize, defaults.nose.size),
    height: range(controls.noseHeight, defaults.nose.height),
  }).catch(defaults.nose),
  mouth: z.object({
    style: z.enum(["mouth_01", "mouth_02", "mouth_03", "mouth_04", "mouth_05", "mouth_06", "mouth_07", "mouth_08"]).catch(defaults.mouth.style),
    width: range(controls.mouthWidth, defaults.mouth.width),
    height: range(controls.mouthHeight, defaults.mouth.height),
  }).catch(defaults.mouth),
  clothes: z.object({
    top: z.enum(["top_01", "top_02", "top_03", "top_04", "top_05", "top_06", "robe_classic", "robe_mantle", "robe_belted", "robe_trim"]).catch(defaults.clothes.top),
    topColor: color(defaults.clothes.topColor),
    bottomColor: color(defaults.clothes.bottomColor),
  }).catch(defaults.clothes),
});
};
export const avatarSchema = schemaFor("mii");
const socratesSchema = schemaFor("socrates");

export function normalizeAvatar(input: unknown, kind: CharacterKind = "mii"): AvatarConfig {
  const result = (kind === "socrates" ? socratesSchema : avatarSchema).safeParse(input);
  return structuredClone(result.success ? result.data : defaultsFor(kind));
}

export const sameAvatar = (left: AvatarConfig, right: AvatarConfig) =>
  JSON.stringify(left) === JSON.stringify(right);
