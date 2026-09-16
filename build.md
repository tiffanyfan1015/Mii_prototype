# 部署到 Cloudflare Pages

這個專案使用 Next.js 靜態輸出。`pnpm build` 會產生 `out/`，其中包含 `/`（Mii）與 `/socrates` 兩個頁面。現階段不需要 Workers 或伺服器；角色儲存、拍照與分享圖都在使用者的瀏覽器內執行。

## 部署前檢查

在專案目錄執行：

```powershell
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

確認 `out/index.html` 與 `out/socrates.html` 已產生。`out/` 是建置成果，已列入 `.gitignore`，不用提交到 Git。專案的 `.npmrc` 不指定 Windows 磁碟路徑，因此 Cloudflare 的 Linux 建置環境也能安裝依賴；本機的全域 pnpm store 設定不會因此被修改。

## 方法 A：連接 GitHub，自動部署（建議）

先將專案放進 GitHub repository。Cloudflare 後台進入 **Workers & Pages → Create application → Pages → Connect to Git**，選擇 repository，設定：

| 欄位 | 設定 |
| --- | --- |
| Framework preset | `Next.js (Static HTML Export)` |
| Production branch | `main`（或你的正式分支） |
| Build command | `pnpm build` |
| Build output directory | `out` |
| Root directory | 專案根目錄 |

在 Pages 專案的環境變數設定 `PNPM_VERSION=11.6.0`，使 Cloudflare 建置環境與 `package.json` 的 pnpm 版本一致。如遇 Node 版本不符，可設定 `NODE_VERSION=22.16.0`。Cloudflare 會自動安裝依賴並執行建置；成功後會提供 `*.pages.dev` 網址。以後推送到正式分支會自動重新部署。

## 方法 B：直接上傳（不需 GitHub）

本機執行 `pnpm build` 後，在 **Workers & Pages → Create application → Get started → Drag and drop your files**，上傳整個 `out` 資料夾。後續每次更新都必須重新建置、重新上傳。

建立 Pages 專案時請先選擇 Git 或 Direct Upload：同一個 Pages 專案之後不能在這兩種模式之間切換。

## 綁定自己的網域

部署成功後，到 Pages 專案的 **Custom domains → Set up a domain**，輸入想使用的網域或子網域，例如 `mii.example.com`。你的網域若已由同一個 Cloudflare 帳號管理，Cloudflare 通常會協助建立對應 DNS 記錄。先在 Pages 新增自訂網域，不要只手動建立 CNAME。

## 上線後檢查

- 開啟首頁與 `/socrates`，確認 3D 人物載入。
- 儲存多個角色並重新整理，確認仍能在同一瀏覽器讀取。
- 拍照製作分享圖，確認去背、背景顏色、下載 PNG 與複製圖片。
- 在手機瀏覽器確認拖曳與版面。複製圖片依賴瀏覽器支援與 HTTPS；不支援時可使用下載 PNG。

**注意：**角色目前存在各使用者瀏覽器的 `localStorage`，不是 Cloudflare 雲端儲存。換裝置或換網域不會自動同步；本機 `localhost` 的角色也不會自動出現在正式網域。將來若加入聊天機器人、帳號或跨裝置同步，再另外規劃 Workers/API 與資料庫。

參考：[Cloudflare Pages 靜態 Next.js 指南](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)、[Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)、[自訂網域](https://developers.cloudflare.com/pages/configuration/custom-domains/)。
