import { useEffect, useMemo } from "react";
import { BufferGeometry, Color, Float32BufferAttribute, Shape, ShapeGeometry, Vector2 } from "three";
import CurveStroke from "./CurveStroke";
import SoftShape from "./SoftShape";

function front(x: number, y: number, outline: Vector2[]) {
  let radius = 0.2;
  for (let i = 1; i < outline.length; i++) {
    const a = outline[i - 1], b = outline[i];
    if (y >= Math.min(a.y, b.y) && y <= Math.max(a.y, b.y) && a.y !== b.y) radius = Math.max(radius, a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y));
  }
  return Math.sqrt(Math.max(0.002, radius * radius - x * x)) * 0.65 + 0.016;
}

function ClothPatch({ points, outline, color, layer = 0 }: { points: [number, number][]; outline: Vector2[]; color: string; layer?: number }) {
  const geometry = useMemo(() => {
    const shape = new Shape(points.map(([x, y]) => new Vector2(x, y)));
    const source = new ShapeGeometry(shape);
    const flat = source.toNonIndexed();
    const p = flat.attributes.position;
    const vertices: number[] = [], normals: number[] = [];
    const split = (a: Vector2, b: Vector2, c: Vector2, depth: number) => {
      if (depth) {
        const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
        split(a, ab, ca, depth - 1); split(ab, b, bc, depth - 1); split(ca, bc, c, depth - 1); split(ab, bc, ca, depth - 1);
      } else for (const v of [a, b, c]) {
        const z = front(v.x, v.y, outline);
        vertices.push(v.x, v.y, z + layer);
        const dx = (front(v.x + 0.001, v.y, outline) - front(v.x - 0.001, v.y, outline)) / 0.002;
        const dy = (front(v.x, v.y + 0.001, outline) - front(v.x, v.y - 0.001, outline)) / 0.002;
        const length = Math.hypot(dx, dy, 1);
        normals.push(-dx / length, -dy / length, 1 / length);
      }
    };
    for (let i = 0; i < p.count; i += 3) split(new Vector2(p.getX(i), p.getY(i)), new Vector2(p.getX(i + 1), p.getY(i + 1)), new Vector2(p.getX(i + 2), p.getY(i + 2)), 3);
    flat.dispose(); source.dispose();
    const result = new BufferGeometry();
    result.setAttribute("position", new Float32BufferAttribute(vertices, 3));
    result.setAttribute("normal", new Float32BufferAttribute(normals, 3));
    return result;
  }, [points, outline, layer]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry}><meshStandardMaterial color={color} roughness={0.88} /></mesh>;
}

export default function GarmentDetails({ style, color, outline }: { style: string; color: string; outline: Vector2[] }) {
  const shade = new Color(color).multiplyScalar(0.77).getStyle();
  const stitch = new Color(color).lerp(new Color("#f5ecd9"), 0.25).getStyle();
  const line = (points: [number, number][], tone = stitch, radius = 0.008) => <CurveStroke points={points.map(([x, y]) => [x, y, front(x, y, outline) + 0.008])} color={tone} radius={radius} />;
  return <group>
    {style === "top_04" && <>
      <mesh position={[0, 2.52, -0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}><torusGeometry args={[0.29, 0.11, 16, 48]} /><meshStandardMaterial color={shade} roughness={0.9} /></mesh>
      <ClothPatch points={[[-0.30, 1.62], [-0.31, 1.83], [-0.20, 1.95], [0.20, 1.95], [0.31, 1.83], [0.30, 1.62]]} outline={outline} color={shade} />
      {line([[-0.30, 1.82], [-0.20, 1.94], [0.20, 1.94], [0.30, 1.82]])}
      {[-1, 1].map((side) => <group key={side}>{line([[side * 0.13, 2.48], [side * 0.16, 2.3], [side * 0.14, 2.16]], "#eee3ce", 0.012)}<SoftShape position={[side * 0.14, 2.14, front(side * 0.14, 2.14, outline)]} scale={[0.015, 0.034, 0.015]} color="#b6a181" /></group>)}
    </>}
    {style === "top_05" && <>
      <mesh position={[0, 2.62, 0]} scale={[1, 1, 0.8]}><cylinderGeometry args={[0.225, 0.255, 0.25, 48]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      {[-0.32, -0.16, 0, 0.16, 0.32].map((x) => <group key={x}>{line([[x, 1.53], [x, 1.85], [x, 2.2], [x * 0.8, 2.43]], stitch, 0.005)}</group>)}
    </>}
    {style === "top_06" && <>
      <ClothPatch points={[[-0.17, 2.55], [0.17, 2.55], [0.10, 1.94], [-0.10, 1.94]]} outline={outline} color="#f3ead9" />
      {[-1, 1].map((side) => <group key={side}>
        <ClothPatch points={[[side * 0.19, 2.53], [side * 0.34, 2.35], [side * 0.22, 2.25], [side * 0.27, 2.18], [0, 1.99]]} outline={outline} color={shade} layer={0.014} />
        {line([[side * 0.30, 1.78], [side * 0.44, 1.8]], shade, 0.017)}
      </group>)}
      {[1.86, 1.67].map((y) => <SoftShape key={y} position={[0, y, front(0, y, outline) + 0.005]} scale={[0.027, 0.027, 0.013]} color="#b9a27b" />)}
    </>}
    {line([[-0.38, 1.49], [-0.2, 1.49], [0, 1.49], [0.2, 1.49], [0.38, 1.49]], stitch, 0.007)}
  </group>;
}
