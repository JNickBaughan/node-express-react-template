import { createApp } from "./express-app.js";
import { env } from "./config/env.js";

const app = await createApp();

const server = app.listen(env.port, "0.0.0.0", () => {
  console.log(`App listening on 0.0.0.0:${env.port} (${env.nodeEnv})`);
  console.log(
    env.todoApiUrl
      ? `Todo API calls go to ${env.todoApiUrl}`
      : "TODO_API_URL is not set; /api/todos will return 503",
  );
});

function shutdown(signal: string): void {
  console.log(`Received ${signal}, shutting down`);
  server.close((error) => {
    if (error) {
      console.error(error);
      process.exit(1);
    }
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
