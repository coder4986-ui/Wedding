import { app, connectDatabase } from './app.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`Wedding invitation API listening on http://localhost:${PORT}`);
  });
}

start();
