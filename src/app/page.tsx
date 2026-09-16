import EditorWorkspace from "@/components/editor/EditorWorkspace";
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <header><div className="brand"><span className="brand-mark" aria-hidden="true">m.</span><h1 className="brand-title">Mii Studio</h1></div><Link className="studio-tag" href="/socrates">蘇格拉底造型</Link></header>
      <EditorWorkspace kind="mii" />
    </main>
  );
}
