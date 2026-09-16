"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import AvatarCanvasErrorBoundary from "./AvatarCanvasErrorBoundary";
import ShareComposer from "@/components/share/ShareComposer";

const AvatarCanvas = dynamic(() => import("./AvatarCanvas"), {
  ssr: false,
  loading: () => <div className="fallback" role="status">正在載入 3D 畫面…</div>,
});

export default function AvatarViewport() {
  const captureRef = useRef<(() => Promise<Blob>) | null>(null);
  const [shot, setShot] = useState<Blob | null>(null);
  const [captureError, setCaptureError] = useState("");

  async function capture() {
    setCaptureError("");
    if (!captureRef.current) {
      setCaptureError("3D 畫面尚未準備好，請稍後再試。");
      return;
    }
    try {
      setShot(await captureRef.current());
    } catch {
      setCaptureError("拍照失敗，請再試一次。");
    }
  }

  return <>
    <div className="viewport" aria-label="角色 3D 預覽">
      <AvatarCanvasErrorBoundary><AvatarCanvas onCaptureReady={(ready) => { captureRef.current = ready; }} /></AvatarCanvasErrorBoundary>
      <button className="camera-button" type="button" onClick={() => void capture()} aria-label="拍照並製作分享圖">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 7.5h4l1.6-2h6.8l1.6 2h4v11H3z" strokeLinejoin="round"/><circle cx="12" cy="13" r="3.2"/></svg>
        拍照分享
      </button>
      {captureError && <p className="camera-error" role="alert">{captureError}</p>}
      <span className="view-hint">拖曳旋轉 <span>·</span> 滾輪縮放</span>
    </div>
    {shot && <ShareComposer shot={shot} onClose={() => setShot(null)} />}
  </>;
}
