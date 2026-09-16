"use client";

import { Component, type ReactNode } from "react";

export function CanvasFallback() {
  return <div className="fallback" role="alert"><h2>無法顯示 3D 場景</h2><p>請確認瀏覽器支援 WebGL 並已開啟硬體加速，再重新整理頁面。</p></div>;
}

export default class AvatarCanvasErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <CanvasFallback /> : this.props.children; }
}
