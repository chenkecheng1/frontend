# Frontend (React + Vite)

单页聊天界面使用 `graphql-request` 调用 Cloudflare Worker 的 GraphQL 接口。

## 本地运行

```bash
cd frontend
npm install
npm run dev
```

访问 `http://localhost:5173` 并确保 `.env` 或 `.env.local` 中存在：

```
VITE_GRAPHQL_ENDPOINT=https://<your-worker>.workers.dev/graphql
```

## 生产构建

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`，可用于任意静态托管（如 Cloudflare Pages）。

## 部署到 Cloudflare Pages

1. **准备仓库**
   - 将整个项目推送到 GitHub/GitLab。
   - 确保 `frontend/` 子目录包含 `package.json`、`vite.config.js` 等文件。

2. **创建 Pages 项目**
   - Cloudflare Dashboard → Pages → Create project → “Connect to Git”。
   - 选择包含本前端的仓库。

3. **配置构建参数**
   - Branch：`main`（或你希望的分支）
   - Framework preset：Vite
   - Build command：`npm run build`
   - Build output directory：`dist`
   - Root directory：`frontend`

4. **设置环境变量**
   - Pages → Settings → Environment variables → Production（及可选 Preview）添加：

     | Key                    | Value                                          |
     | ---------------------- | ---------------------------------------------- |
     | `VITE_GRAPHQL_ENDPOINT` | `https://<your-worker-or-custom-domain>/graphql` |

5. **触发部署**
   - 保存设置后自动开始构建；构建成功即生成一个 Pages 域名（如 `*.pages.dev`）。

6. **绑定自定义域（可选）**
   - Pages → Custom domains → Add custom domain。
   - 输入 `chat.example.com` 等域名，按照提示在 DNS 中添加 CNAME。

7. **验证与回滚**
   - 访问 Pages 域名测试聊天功能。
   - 若需回滚，可在 Deployments 面板选择任意历史构建进行回滚。

> 多环境：可在 Pages 的 Preview Environment 中设置另一套 `VITE_GRAPHQL_ENDPOINT`，用于连接测试 Worker。
