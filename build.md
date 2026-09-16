# Cloudflare 部署

目前專案以 Next.js 靜態輸出產生 `out/`。Cloudflare 的 GitHub 連接畫面若要求 **Build command** 和 **Deploy command**，可使用 **Workers Static Assets**，不需改用動態 Next.js 伺服器。

## Workers + GitHub（目前使用的流程）

將這次修改的 `package.json`、`pnpm-lock.yaml`、`pnpm-workspace.yaml`、`wrangler.jsonc`、`next.config.ts` 等檔案推送到 GitHub 後，在 Cloudflare 的 Workers Builds 設定：

| 欄位 | 值 |
| --- | --- |
| Build command | `pnpm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | 專案根目錄 |
| Build variable `PNPM_VERSION` | `11.6.0` |

`wrangler.jsonc` 已指定 `./out` 為靜態資產資料夾，所以 **Deploy command 不必再加 `--assets ./out`**。Wrangler 版本固定在專案依賴中。Cloudflare Workers Builds 會執行建置、部署並連接 GitHub 的正式分支；不是在本機執行部署指令。

`wrangler.jsonc` 暫用 `mii-prototype` 為 Worker 名稱。若 Cloudflare 後台建立的 Worker 名稱不同，請把檔案中的 `name` 改成後台的名稱並推送；Cloudflare 的自動建置也可能透過 `WRANGLER_CI_OVERRIDE_NAME` 自動對應名稱。若建置日誌明確報名稱不一致，以日誌指示為準。

## 本機驗證（不會部署）

```powershell
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm build
npx --no-install wrangler deploy --dry-run
```

`pnpm build` 應產生 `out/index.html`、`out/socrates.html` 和 `out/404.html`（Next.js 目前輸出為 `404.html`）。Wrangler 的 dry run 應讀取 `out/` 內的資產，不會上傳到 Cloudflare。

## 綁定自己的網域

Worker 部署成功後，在該 Worker 的 **Settings / Domains & Routes** 新增 **Custom Domain**，填入你在 Cloudflare 管理的網域或子網域。先用 `*.workers.dev` 網址確認首頁和 `/socrates` 正常，再綁定正式網域。

## 上線後檢查

- 首頁與 `/socrates` 都能直接開啟和重新整理，3D 人物正常載入。
- 儲存多個角色、重新整理、再讀取；資料會保留在同一瀏覽器與同一網域的 `localStorage`。
- 拍照、去背、改分享圖背景色、下載 PNG 與複製圖片均正常。
- 手機瀏覽器可操作；複製圖片需瀏覽器支援與 HTTPS，不支援時可下載 PNG。

這是純靜態網站。角色資料不會自動跨裝置同步，也不會從 `localhost` 搬到新網域。日後要加聊天機器人或雲端儲存時再另外設計 API 與資料庫。

如果日後找到 Pages GitHub 入口，本專案仍保留 `output: "export"`，可在 Pages 使用 Build command `pnpm run build`、Build output directory `out`，不需 Workers 的 Deploy command。

參考：[Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)、[Workers Builds 設定](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)、[Next.js 靜態站部署至 Pages](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)。
