"use client";

import { useEffect, useRef, useState, type PointerEvent, type SetStateAction } from "react";
import { useStore } from "zustand";
import { createEditHistory } from "@/lib/editHistory";
import HistoryControls from "@/components/editor/HistoryControls";

const SIZE = 1080;
type Layer = "image" | "text";
type Position = { x: number; y: number };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function pictureBounds(image: HTMLImageElement, position: Position, scale: number) {
  const width = 880 * scale;
  const height = width * image.naturalHeight / image.naturalWidth;
  return { x: position.x - width / 2, y: position.y - height / 2, width, height };
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const character of paragraph) {
      if (ctx.measureText(line + character).width > maxWidth && line) {
        lines.push(line);
        line = character;
      } else line += character;
    }
    lines.push(line);
  }
  return lines;
}

function paint(canvas: HTMLCanvasElement, image: HTMLImageElement, imagePosition: Position, imageScale: number, message: string, textPosition: Position, fontSize: number, color: string, backgroundColor: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const bounds = pictureBounds(image, imagePosition, imageScale);
  ctx.drawImage(image, bounds.x, bounds.y, bounds.width, bounds.height);

  if (message.trim()) {
    ctx.font = `600 ${fontSize}px Arial, "Microsoft JhengHei", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.shadowColor = color === "#ffffff" ? "#1c272cbb" : "#ffffffcc";
    ctx.shadowBlur = 8;
    const lines = wrapText(ctx, message, 930);
    const lineHeight = fontSize * 1.35;
    lines.forEach((line, index) => ctx.fillText(line, textPosition.x, textPosition.y + (index - (lines.length - 1) / 2) * lineHeight));
    ctx.shadowBlur = 0;
  }
}

function asBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("圖片輸出失敗")), "image/png"));
}

export default function ShareComposer({ shot, onClose }: { shot: Blob; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ layer: Layer; start: Position; origin: Position } | null>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [history] = useState(() => createEditHistory({
    imagePosition: { x: 540, y: 410 }, imageScale: 1,
    message: "看看我的新造型！", textPosition: { x: 540, y: 915 },
    fontSize: 48, color: "#34483c", backgroundColor: "#f4f0e7",
  }));
  const composition = useStore(history, (state) => state.value);
  const { imagePosition, imageScale, message, textPosition, fontSize, color, backgroundColor } = composition;
  function setter<K extends keyof typeof composition>(key: K) {
    return (action: SetStateAction<typeof composition[K]>) => {
      const value = history.getState().value;
      history.getState().change({ ...value, [key]: typeof action === "function" ? action(value[key]) : action });
    };
  }
  const setImagePosition = setter("imagePosition"), setTextPosition = setter("textPosition");
  const setImageScale = setter("imageScale"), setMessage = setter("message"), setFontSize = setter("fontSize");
  const setColor = setter("color"), setBackgroundColor = setter("backgroundColor");
  const [selected, setSelected] = useState<Layer>("text");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(shot);
    const next = new Image();
    next.onload = () => setImage(next);
    next.onerror = () => setNotice("照片載入失敗，請重新拍攝。");
    next.src = url;
    return () => URL.revokeObjectURL(url);
  }, [shot]);

  useEffect(() => {
    if (canvasRef.current && image) paint(canvasRef.current, image, imagePosition, imageScale, message, textPosition, fontSize, color, backgroundColor);
  }, [image, imagePosition, imageScale, message, textPosition, fontSize, color, backgroundColor]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape") onClose(); }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function point(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * SIZE / rect.width, y: (event.clientY - rect.top) * SIZE / rect.height };
  }

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!image) return;
    history.getState().begin();
    const start = point(event);
    const bounds = pictureBounds(image, imagePosition, imageScale);
    const onImage = start.x >= bounds.x && start.x <= bounds.x + bounds.width && start.y >= bounds.y && start.y <= bounds.y + bounds.height;
    const layer: Layer = selected === "text" && message.trim() && Math.abs(start.x - textPosition.x) < 480 && Math.abs(start.y - textPosition.y) < Math.max(80, fontSize * 2) ? "text" : onImage ? "image" : "text";
    setSelected(layer);
    dragRef.current = { layer, start, origin: layer === "image" ? imagePosition : textPosition };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const current = point(event);
    const position = { x: clamp(drag.origin.x + current.x - drag.start.x, 0, SIZE), y: clamp(drag.origin.y + current.y - drag.start.y, 0, SIZE) };
    if (drag.layer === "image") setImagePosition(position);
    else setTextPosition(position);
  }

  async function exportImage(copy: boolean) {
    if (!canvasRef.current) return;
    setNotice("");
    try {
      const blob = await asBlob(canvasRef.current);
      if (copy) {
        if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") throw new Error("此瀏覽器無法複製圖片，請改用下載 PNG。複製功能需在 HTTPS 或 localhost 使用。");
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setNotice("圖片已複製，可以貼給朋友了！");
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "my-avatar-share.png";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        setNotice("圖片已下載。");
      }
    } catch (error) {
      setNotice(copy ? `無法複製圖片：${error instanceof Error ? error.message : "請改用下載 PNG。"}` : "下載失敗，請再試一次。");
    }
  }

  const position = selected === "image" ? imagePosition : textPosition;
  const setPosition = selected === "image" ? setImagePosition : setTextPosition;

  return <div className="share-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="share-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title"
      onPointerDownCapture={(e) => { if (e.target instanceof HTMLInputElement && ["range", "color"].includes(e.target.type)) history.getState().begin(); }}
      onChangeCapture={(e) => { if (e.target instanceof HTMLInputElement && e.target.type === "color") history.getState().begin(); }}
      onPointerUpCapture={() => history.getState().end()} onPointerCancelCapture={() => history.getState().end()}
      onFocusCapture={(e) => { if (e.target instanceof HTMLTextAreaElement) history.getState().begin(); }}
      onBlurCapture={() => history.getState().end()}>
      <div className="share-heading"><div><span className="eyebrow">SHARE STUDIO</span><h2 id="share-title">製作你的分享圖</h2><p>拖曳畫面中的照片或文字，擺出你喜歡的位置。</p></div><button className="share-close" type="button" onClick={onClose} aria-label="關閉分享圖編輯器">×</button></div>
      <div className="share-body">
        <div className="share-preview"><canvas ref={canvasRef} width={SIZE} height={SIZE} aria-label="分享圖片預覽；可拖曳照片或文字" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }} /></div>
        <div className="share-controls">
          <HistoryControls history={history} scope="share" />
          <label className="share-field share-color">畫布背景顏色 <input type="color" value={backgroundColor} onChange={(event) => setBackgroundColor(event.target.value)} /></label>
          <div className="share-tabs" role="group" aria-label="選擇編輯項目"><button type="button" aria-pressed={selected === "image"} onClick={() => setSelected("image")}>照片</button><button type="button" aria-pressed={selected === "text"} onClick={() => setSelected("text")}>文字</button></div>
          {selected === "text" ? <><label className="share-field">想說的話<textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} maxLength={240} placeholder="輸入分享訊息" /></label><label className="share-field">文字大小 <input type="range" min="28" max="80" value={fontSize} onChange={(event) => setFontSize(Number(event.target.value))} /></label><label className="share-field share-color">文字顏色 <input type="color" value={color} onChange={(event) => setColor(event.target.value)} /></label></> : <label className="share-field">照片大小 <input type="range" min="0.5" max="1.5" step="0.01" value={imageScale} onChange={(event) => setImageScale(Number(event.target.value))} /></label>}
          <label className="share-field">水平位置 <input type="range" min="0" max={SIZE} value={position.x} onChange={(event) => setPosition((prev) => ({ ...prev, x: Number(event.target.value) }))} /></label>
          <label className="share-field">垂直位置 <input type="range" min="0" max={SIZE} value={position.y} onChange={(event) => setPosition((prev) => ({ ...prev, y: Number(event.target.value) }))} /></label>
          <p className="share-help">可直接在圖片上拖曳；滑桿也能精準調整位置。要換角度拍攝，先關閉視窗再重新拍照。</p>
          <div className="share-actions"><button type="button" onClick={() => void exportImage(false)} disabled={!image}>下載 PNG</button><button type="button" className="share-primary" onClick={() => void exportImage(true)} disabled={!image}>複製圖片</button></div>
          {notice && <p className="share-notice" role="status">{notice}</p>}
        </div>
      </div>
    </section>
  </div>;
}
