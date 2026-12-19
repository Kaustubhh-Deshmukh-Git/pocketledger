import config from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import app from './src/app.js';

async function start() {
  try {
    await connectDB();
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port} (${config.nodeEnv})`);
    });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

start();
