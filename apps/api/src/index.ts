import { loadEnv } from "./env.js";
import { createApp } from "./server.js";

const config = loadEnv();
const app = createApp(config);

app.listen(config.port, () => {
  console.log(`CrisisComs API listening on port ${config.port} (${config.nodeEnv})`);
});
