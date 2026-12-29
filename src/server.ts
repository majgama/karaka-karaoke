import { createServer } from "node:http";
import next from "next";
import { prisma } from "@/lib/prisma";
import { attachRealtimeServer } from "@/server/realtime";

const production = process.argv.includes("--production");
const hostname = process.env.HOSTNAME ?? "127.0.0.1";
const port = Number(process.env.PORT ?? 3000);
const app = next({ dev: !production, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();

const httpServer = createServer((request, response) => {
  void handle(request, response);
});

attachRealtimeServer(httpServer, prisma);
httpServer.listen(port, hostname, () => {
  console.info(`KARAKA KARAOKÊ disponível em http://${hostname}:${port}`);
});

const shutdown = async () => {
  httpServer.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
