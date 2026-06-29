import { defineConfig } from "vite";
import uni from "@dcloudio/vite-plugin-uni";

// https://vitejs.dev/config/
export default defineConfig({
  // 相对路径：让构建产物在任意子路径下都能正确加载资源
  // （GitHub Pages 部署在 https://用户名.github.io/仓库名/ 下，必须用相对路径）
  base: "./",
  plugins: [uni()],
});
