import dotenv from 'dotenv';
dotenv.config();
import { buildApp } from './app.js';

const start = async () => {
  try {
    const app = await buildApp();
    await app.listen({ port: 3000, host: '0.0.0.0' });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();