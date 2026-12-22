import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Bản build nằm ở ../prototype và được commit: GitHub Pages và Chay_PyGuard10.bat phục vụ thẳng thư mục đó.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { fs: { allow: [".."] } },
  build: {
    outDir: "../prototype",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rolldownOptions: {
      output: {
        // Tên tệp không kèm hash để mỗi lần build chỉ đổi nội dung, không sinh tệp mới trong git
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name].js",
        assetFileNames: "assets/[name][extname]",
        codeSplitting: { groups: [{ name: "editor", test: /node_modules[\\/]@?(codemirror|lezer)/ }, { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }] }
      }
    }
  }
});
