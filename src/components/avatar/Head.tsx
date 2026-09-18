import Eyes from "./Eyes";
import Hair from "./Hair";
import Mouth from "./Mouth";
import Nose from "./Nose";
import Beard from "./Beard";
import Accessories from "./Accessories";
import SoftShape from "./SoftShape";
import { useAvatarStore } from "@/store/AvatarStoreProvider";

export default function Head() {
  const face = useAvatarStore((state) => state.config.face);
  const skin = useAvatarStore((state) => state.config.skinColor);
  return <group position={[0, 3.65, 0]}>
    <group scale={[face.width, face.height, 1]}>
      <SoftShape scale={[1, 1.03, 0.92]} color={skin} />
      {[-1, 1].map((side) => <group key={side}>
        <SoftShape position={[side * 0.97, -0.02, 0]} scale={[0.145, 0.21, 0.135]} color={skin} />
        <SoftShape position={[side * 0.994, -0.02, 0.11]} scale={[0.07, 0.12, 0.025]} color="#d8937e" />
        <mesh position={[side * 0.56, -0.27, 0.755]} rotation={[0, side * 0.52, 0]} scale={[0.17, 0.075, 0.016]}>
          <sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#e89987" transparent opacity={0.42} roughness={0.85} depthWrite={false} />
        </mesh>
      </group>)}
      <Eyes /><Nose /><Mouth /><Hair /><Beard /><Accessories />
    </group>
  </group>;
}
