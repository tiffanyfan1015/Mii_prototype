import type { Metadata } from "next";
import Link from "next/link";
import EditorWorkspace from "@/components/editor/EditorWorkspace";

export const metadata: Metadata = { title: "蘇格拉底 · Mii Studio", description: "自訂蘇格拉底的髮型、鬍鬚與服裝。" };
export default function SocratesPage() {
  return <main className="socrates-studio">
    <header><div className="brand"><span className="brand-mark" aria-hidden="true">Σ</span><h1 className="brand-title">蘇格拉底</h1></div><Link className="studio-tag" href="/">一般 Mii 編輯器</Link></header>
    <EditorWorkspace kind="socrates" />
  </main>;
}
