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

## 强制

- 中文是唯一源：TSDoc 写中文；中文文案写 `src/i18n/zh-CN.json`，英文写 `src/i18n/en-US.json`；必要元数据（`name`/`since`/`examplesOrder`）在 `package.json` 的 `uilo`。
- 每个示例提供 `<ExampleKey>.en-US.vue`；中英文示例结构一致，只翻译可见文案。
- 图片失败必须回退到文字或插槽；无 `alt` 时整块按装饰性处理，不得进入可访问树。
- 只消费 `--uilo-*` token；测试放 `tests/`；不得修改生成文件。
- 修改 props / emits / slots 后，同步 TSDoc、meta、i18n、示例与测试，并重跑文档生成。
