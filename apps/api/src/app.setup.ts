import type { INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppConfig } from './config/app-config.service';

/** Shared by `main.ts` and the integration tests so both run the same middleware. */
export function configureApp(app: INestApplication): void {
  const config = app.get(AppConfig);
  app.use(helmet());
  app.use(cookieParser());
  app.enableCors({ origin: config.get('CORS_ORIGIN'), credentials: true });
}
