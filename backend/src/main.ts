import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { TimingPaddingInterceptor } from './core/security/timing-padding.interceptor';
import { RequestSanitizerMiddleware } from './core/security/request-sanitizer.middleware';
import { IPAnonymizerMiddleware } from './core/security/ip-anonymizer.middleware';
import helmet from 'helmet';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  // ============ SECURITY MIDDLEWARE ============

  // Helmet — security HTTP headers
  app.use(helmet({
    contentSecurityPolicy: true,
    crossOriginEmbedderPolicy: true,
    crossOriginOpenerPolicy: true,
    crossOriginResourcePolicy: true,
    dnsPrefetchControl: true,
    frameguard: true,
    hidePoweredBy: true,
    hsts: true,
    ieNoOpen: true,
    noSniff: true,
    referrerPolicy: true,
    xssFilter: true,
  }));

  // Compression
  app.use(compression());

  // Request sanitization (removes XSS, SQL injection)
  app.use(new RequestSanitizerMiddleware().use.bind(new RequestSanitizerMiddleware()));

  // IP anonymization (hash IPs, remove tracking headers)
  app.use(new IPAnonymizerMiddleware().use.bind(new IPAnonymizerMiddleware()));

  // ============ GLOBAL PIPES ============
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: process.env.NODE_ENV === 'production',
    }),
  );

  // ============ GLOBAL FILTERS ============
  app.useGlobalFilters(new GlobalExceptionFilter());

  // ============ GLOBAL INTERCEPTORS ============
  // Timing padding (prevents timing attacks)
  app.useGlobalInterceptors(new TimingPaddingInterceptor());

  // ============ CORS ============
   app.enableCors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Device-Fingerprint',
      'X-Device-Id',
    ],
  });

  // ============ PREFIX ============
  app.setGlobalPrefix('api/v1');

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');

  console.log(`
  ╔══════════════════════════════════════════╗
  ║      🔮 PHANTOM PAY API SERVER 🔮        ║
  ╠══════════════════════════════════════════╣
  ║  Status:    RUNNING                      ║
  ║  Port:      ${port}                          ║
  ║  Env:       ${process.env.NODE_ENV || 'development'}                ║
  ║                                          ║
  ║  Security:                               ║
  ║  ✅ Helmet (HTTP headers)                ║
  ║  ✅ Request sanitization                 ║
  ║  ✅ IP anonymization                     ║
  ║  ✅ Timing attack prevention             ║
  ║  ✅ Rate limiting                        ║
  ║  ✅ JWT authentication                   ║
  ║  ✅ Global exception filter              ║
  ╚══════════════════════════════════════════╝
  `);
}

bootstrap();