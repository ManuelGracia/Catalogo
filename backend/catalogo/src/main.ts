import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  
  const corsOrigin = configService.get<string>(
    'CORS_ORIGIN',
    'http://localhost:5173'
  );
  
  const allowedOrigins = corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);

  app.enableCors({
    origin: allowedOrigins,
  });
  
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  })
);
 
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
