import { createServer } from "vite";
import card from "./api/card.js";
const server = await createServer({
  plugins: [
    {
      name: "card",
      configureServer(s) {
        s.middlewares.use((req, res, next) => {
          if (req.url?.split("?")[0] === "/api/card") void card(req, res);
          else next();
        });
      },
    },
  ],
  server: { host: "127.0.0.1", port: 5173, strictPort: true },
});
await server.listen();
server.printUrls();
