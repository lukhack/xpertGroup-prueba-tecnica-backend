import { createApp } from './app';
import { config } from './config/environment';
import { DatabaseConnection } from './config/database';

const startServer = async (): Promise<void> => {
  try {
    const db = DatabaseConnection.getInstance();
    await db.connect();

    const app = createApp();

    const server = app.listen(config.server.port, () => {
      console.log(`🚀 Server running on port ${config.server.port}`);
      console.log(`📝 Environment: ${config.server.env}`);
      console.log(`🔗 Health check: http://localhost:${config.server.port}/health`);
    });

    const gracefulShutdown = async (signal: string): Promise<void> => {
      console.log(`\n${signal} received. Starting graceful shutdown...`);

      server.close(async () => {
        console.log('HTTP server closed');
        await db.disconnect();
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
