# @uilo/kit-image-viewer — 组件子项目规则

> 共用规则：`docs/agents/AGENTS.md`；前端共享规则：`docs/agents/frontend/`。
> 本文件只写本组件的定位、命令与差异，不复制通用规则。
> 独立克隆：`git clone --recurse-submodules <repo>`，规则以本仓 `docs/agents/` 为准。

## 定位

- 包名：`@uilo/kit-image-viewer`
- 组件：`UImageViewer`，分类：`overlay`
- 文档：`README.md`（英文）/ `README.zh-CN.md`（中文） 由 `pnpm docs:gen` 生成，禁止手改。

## 命令

- 构建与校验：`pnpm build`、`pnpm typecheck`、`pnpm test`、`pnpm lint`、`pnpm lint:style`、`pnpm format:check`。
- 文档：`pnpm docs:gen`。
- 全量门禁：`pnpm ci`；规则校验：`pnpm test:rules`。

## 独立开发

- 本包不依赖父仓：`pnpm install`、`pnpm build`、`pnpm test`、`pnpm typecheck`、`pnpm lint` 均可单独执行。
- 依赖从 `https://npm.pkg.github.com` 的 `@uilo` scope 安装；认证走 CI 的 `GITHUB_TOKEN` 或用户级 `~/.npmrc`。

## 规则加载（必读）

- `docs/agents/core/规则体系.md`（必读：规则分层、读取顺序、归属判定）。
