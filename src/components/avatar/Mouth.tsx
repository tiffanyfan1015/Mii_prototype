import { useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, Shape, ShapeGeometry, Vector2 } from "three";
import { useAvatarStore } from "@/store/AvatarStoreProvider";

// Tapered silhouettes follow the cheek instead of protruding like tubes.
function MouthSurface({ shape, color, y, width, layer = 0 }: { shape: Shape; color: string; y: number; width: number; layer?: number }) {
  const geometry = useMemo(() => {
    const source = new ShapeGeometry(shape, 40);
    const flat = source.toNonIndexed();
    const p = flat.attributes.position, vertices: number[] = [];
    const split = (a: Vector2, b: Vector2, c: Vector2, depth: number) => {
      if (depth) {
        const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
        split(a, ab, ca, depth - 1); split(ab, b, bc, depth - 1); split(ca, bc, c, depth - 1); split(ab, bc, ca, depth - 1);
      } else for (const v of [a, b, c]) {
        const x = v.x * width, py = v.y + y;
        vertices.push(x, py, 0.92 * Math.sqrt(Math.max(0.08, 1 - x * x - (py / 1.03) ** 2)) + 0.008 + layer);
      }
    };
    for (let i = 0; i < p.count; i += 3) split(new Vector2(p.getX(i), p.getY(i)), new Vector2(p.getX(i + 1), p.getY(i + 1)), new Vector2(p.getX(i + 2), p.getY(i + 2)), 2);
    flat.dispose(); source.dispose();
    const result = new BufferGeometry();
    result.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    result.computeVertexNormals();
    return result;
  }, [shape, y, width, layer]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}><meshBasicMaterial color={color} /></mesh>;
}

function smile(width: number, left: number, right: number, depth: number, thickness: number) {
  return new Shape().moveTo(-width, left)
    .bezierCurveTo(-width * 0.48, depth, width * 0.48, depth, width, right)
    .bezierCurveTo(width * 0.48, depth - thickness, -width * 0.48, depth - thickness, -width, left);
}

export default function Mouth() {
  const mouth = useAvatarStore((state) => state.config.mouth);
  const shapes = useMemo(() => {
    const dark = "#754b46", lip = "#bf8179";
    switch (mouth.style) {
      case "mouth_02": return [
        { shape: smile(0.18, 0.024, 0.024, -0.002, 0.16), color: dark },
        { shape: smile(0.148, 0.013, 0.013, -0.008, 0.035), color: "#fff5e8", layer: 0.006 },
      ];
      case "mouth_03": return [{ shape: smile(0.135, 0, 0.003, -0.009, 0.018), color: dark }];
      case "mouth_04": return [{ shape: new Shape().absellipse(0, -0.022, 0.052, 0.065, 0, Math.PI * 2, false, 0), color: dark }];
      case "mouth_05": return [
        { shape: smile(0.205, 0.025, 0.025, -0.012, 0.105), color: dark },
        { shape: smile(0.177, 0.012, 0.012, -0.018, 0.068), color: "#fff5e8", layer: 0.006 },
      ];
      case "mouth_06": return [
        { shape: new Shape().moveTo(-0.145, 0).bezierCurveTo(-0.085, 0.018, -0.051, 0.063, 0, 0.023).bezierCurveTo(0.051, 0.063, 0.085, 0.018, 0.145, 0).bezierCurveTo(0.075, -0.077, -0.075, -0.077, -0.145, 0), color: lip },
        { shape: smile(0.13, 0.002, 0.002, -0.017, 0.012), color: "#8c5753", layer: 0.006 },
      ];
      case "mouth_07": return [{ shape: smile(0.16, 0, 0.04, -0.027, 0.022), color: dark }];
      case "mouth_08": return [
        { shape: smile(0.137, 0.008, 0.008, -0.018, 0.039), color: "#c88e82" },
        { shape: smile(0.15, 0.017, 0.017, -0.012, 0.014), color: "#8b5850", layer: 0.006 },
      ];
      default: return [{ shape: smile(0.17, 0.024, 0.024, -0.039, 0.024), color: dark }];
    }
  }, [mouth.style]);
  return <group>{shapes.map((part, i) => <MouthSurface key={i} {...part} y={-0.43 + mouth.height} width={mouth.width} />)}</group>;
}
