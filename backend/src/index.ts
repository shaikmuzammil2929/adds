import 'dotenv/config';
import { createApp } from './app';
import { startBackgroundScheduler } from './services/scheduler';

const PORT = Number(process.env.PORT || 4000);
const app = createApp();

app.listen(PORT, () => {
  console.log(`TicketFree Backend API running at http://localhost:${PORT}`);
  console.log(`Swagger Docs available at http://localhost:${PORT}/api/docs`);
  startBackgroundScheduler();
});
