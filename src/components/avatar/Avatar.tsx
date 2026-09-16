import Arm from "./Arm";
import Head from "./Head";
import Leg from "./Leg";
import Torso from "./Torso";
import SocratesRobe from "./SocratesRobe";
import { useAvatarStore } from "@/store/AvatarStoreProvider";

export default function Avatar() {
  const robe = useAvatarStore((state) => state.config.clothes.top.startsWith("robe_"));
  return (
    <group rotation={[0, -0.12, 0]}>
      <Leg side="left" />
      <Leg side="right" />
      {robe ? <SocratesRobe /> : <Torso />}
      <Arm side="left" />
      <Arm side="right" />
      <Head />
    </group>
  );
}
