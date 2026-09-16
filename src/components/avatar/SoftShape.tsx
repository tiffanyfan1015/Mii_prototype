import type { ThreeElements } from "@react-three/fiber";

type Props = Omit<ThreeElements["mesh"], "children"> & { color: string; roughness?: number };

/** A shared, smooth silhouette for the sculpted toy parts. */
export default function SoftShape({ color, roughness = 0.68, ...props }: Props) {
  return <mesh castShadow receiveShadow {...props}>
    <sphereGeometry args={[1, 32, 24]} />
    <meshStandardMaterial color={color} roughness={roughness} />
  </mesh>;
}
