"use client";

import { useEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useAvatarStore } from "@/store/AvatarStoreProvider";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { CanvasFallback } from "./AvatarCanvasErrorBoundary";
import Avatar from "./Avatar";
import { Color, PCFShadowMap } from "three";

function RefreshOnEdit() {
  const config = useAvatarStore((state) => state.config);
  const invalidate = useThree((state) => state.invalidate);
  // Removing the last meshes can leave a demand-rendered canvas on the old frame.
  // Request a frame after React has committed every appearance update, including removals.
  useEffect(() => { invalidate(); }, [config, invalidate]);
  return null;
}

export default function AvatarCanvas({ onCaptureReady }: { onCaptureReady: (capture: () => Promise<Blob>) => void }) {
  return (
    <Canvas gl={{ alpha: true, preserveDrawingBuffer: true }} onCreated={({ gl, scene, camera, invalidate }) => {
      onCaptureReady(() => new Promise<Blob>((resolve, reject) => {
        const background = scene.background;
        const clearColor = gl.getClearColor(new Color()).clone();
        const clearAlpha = gl.getClearAlpha();
        const hidden = scene.getObjectsByProperty("name", "capture-hide");
        scene.background = null;
        hidden.forEach((object) => { object.visible = false; });
        gl.setClearColor(0x000000, 0);
        const restore = () => {
          scene.background = background;
          hidden.forEach((object) => { object.visible = true; });
          gl.setClearColor(clearColor, clearAlpha);
          invalidate();
        };
        try {
          gl.render(scene, camera);
          gl.domElement.toBlob((blob) => {
            restore();
            if (blob) resolve(blob);
            else reject(new Error("無法輸出透明圖片"));
          }, "image/png");
        } catch (error) {
          restore();
          reject(error);
        }
      }));
    }} shadows={{ type: PCFShadowMap }} camera={{ position: [1.2, 3, 9.7], fov: 34, near: 0.1, far: 50 }} dpr={[1, 1.5]} frameloop="demand" fallback={<CanvasFallback />}>
      <color attach="background" args={["#eeebe5"]} />
      <hemisphereLight args={["#fff8ed", "#b4aea7", 2.1]} />
      <directionalLight position={[-3, 6, 5]} intensity={2.3} castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.035} shadow-radius={4} />
      <directionalLight position={[4, 3, 1]} intensity={1.1} color="#d7dff2" />
      <directionalLight position={[0, 5, -4]} intensity={2} color="#fff1d8" />
      <Avatar />
      <RefreshOnEdit />
      <group name="capture-hide">
        <ContactShadows position={[0, 0.195, 0]} opacity={0.25} scale={5} blur={2.8} far={4.8} />
        <mesh position={[0, 0.09, 0]} receiveShadow>
          <cylinderGeometry args={[1.7, 1.76, 0.18, 64]} />
          <meshStandardMaterial color="#ded8cd" roughness={0.88} />
        </mesh>
      </group>
      <OrbitControls makeDefault target={[0, 2.25, 0]} minDistance={4.5} maxDistance={12} minPolarAngle={0.45} maxPolarAngle={Math.PI / 2 - 0.02} enablePan={false} />
    </Canvas>
  );
}
