# 遇事不决 · 64卦卜卦

> 在线试用：https://heesun1069.github.io/64gua/ （手机/电脑浏览器直接打开即可，无需安装）

Uni-app (Vue3 + TypeScript + Vite) 一套代码，可编译到 H5（电脑浏览器）/ iOS / 安卓 / 微信等小程序。

## 运行（电脑浏览器，H5）

首次/依赖缺失时先装依赖：

```bash
pnpm install          # 必须用 pnpm（见下方说明）
```

### 启动开发服务器

在项目目录开一个 cmd / PowerShell 窗口，运行：

```bash
npx uni --host        # --host 让同 WiFi 手机也能访问（不需要可去掉）
```

- 启动后看输出里的 `Local: http://localhost:5173/`，浏览器打开。
- 该窗口需**保持开着**，关窗口 = 关服务器。
- 支持**热更新**：改代码保存后浏览器自动刷新，无需重启。
- （等价命令：`pnpm dev:h5`）
- 改了 `content/hexagrams.source.json` 内容后，需重新加密再重启：
  ```bash
  pnpm build:content   # 重新生成密文 src/data/hexagrams.enc.ts
  ```

### 关闭开发服务器

- **最简单**：在运行中的窗口按 `Ctrl + C`，或直接关掉该窗口。
- **强制关闭**（窗口找不到了，从任意窗口执行）：
  ```bash
  powershell -Command "Get-NetTCPConnection -LocalPort 5173 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }"
  ```
- **查端口是否还占用**：
  ```bash
  powershell -Command "Get-NetTCPConnection -LocalPort 5173 -State Listen"
  ```
  有输出=还在跑；无输出=已停。
- 若 5173 被占，uni 会自动换端口（如 5174），以启动输出 `Local:` 行的实际地址为准。

> ⚠️ 必须用 **pnpm**。本项目所用 `@dcloudio/vite-plugin-uni` 在此机器上用 `npm` 安装时存在“写入 lockfile 但不落盘”的 bug（pnpm 无此问题）。`.npmrc` 已配 `shamefully-hoist=true`（uni 工具链需要 npm 式扁平依赖）。

## 卜卦交互

- 中央显示卦象（现为数字 1–64，日后换图片，见下）。
- 下方「开始」按钮：点击后卦象以 ~70ms 频率随机快速切换，按钮变「停止」。
- 再点「停止」：当前卦象即卜卦结果，右侧显示该卦内容（卦符、卦名、卦辞）。

## 64 卦内容（加密存储，非明文）

- **明文源**（仅开发、不打包、已 gitignore）：`content/hexagrams.source.json`，按 id 1..64 存 `{name, fullName, text}`。
- **加密**：`pnpm build:content` 读取明文 → AES-256-CBC（crypto-js）→ base64 密文写入 `src/data/hexagrams.enc.ts`，同时生成运行时密钥 `src/utils/key.ts`（两者同源，不会漂移）。
- **运行时**：`src/utils/hexagrams.ts` 懒加载解密 + 内存缓存，`getHexagram(id)` 取卦；Unicode 卦符 ䷀..䷿ 由 id 推导，无需手填。
- 修改内容流程：编辑 `content/hexagrams.source.json` → `pnpm build:content` → 重新 `pnpm dev:h5`。

> 加密为“混淆级”：密钥随包分发，能防一眼看到内容，但不抗专业逆向——符合“加密、非明文”的当前需求边界。

## 日后把中央数字换成卦象图片

1. 把 64 张图片放入 `src/static/`，命名 `gua-1.png` … `gua-64.png`。
2. 打开 `src/components/HexagramDisplay.vue`，把 `const USE_IMAGE = false` 改为 `true`。
3. 仅此一处，其余代码不动。

## 迁移到其他终端（本期代码已就绪）

只用 `<view>/<text>/<image>/<scroll-view>` 等 uni 组件、不碰 DOM、尺寸用 `rpx`、内容以 JS 模块 import、加密用纯 JS crypto-js——这些纪律保证代码可直接编译到各端，无需重写：

```bash
pnpm dev:mp-weixin      # 微信小程序（需在 manifest.json 填 mp-weixin appid）
pnpm dev:app            # iOS/安卓 App（打包可走 HBuilderX 云打包）
pnpm build:h5           # H5 生产构建
```

## 目录要点

```
content/hexagrams.source.json   # 明文源（开发用，gitignore）
scripts/build-content.mjs       # 加密脚本（密钥+IV 的唯一真相源）
src/data/hexagrams.enc.ts       # 生成的密文（随包分发）
src/utils/{key,crypto,hexagrams}.ts  # 密钥 / 解密 / 加载器
src/components/HexagramDisplay.vue   # 中央显示（数字↔图片开关在此）
src/pages/index/index.vue       # 主页：布局 + 卜卦交互
```
