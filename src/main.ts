import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({});

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  const logger = new Logger('Main');
  const configService = new ConfigService();


  if (`${process.env.NODE_ENV?.trim()}` === "development") {
    const config = new DocumentBuilder()
      .setTitle('Report')
      .setDescription('The Report API description')
      .setVersion('1.0')
      .addTag('Report')
      .addBearerAuth()
      .build();
    const documentFactory = () => SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, documentFactory);
  }

  await app.listen(configService.get('PORT') || 3000);

  logger.log(`Server running on ${await app.getUrl()}`);
}
bootstrap();
