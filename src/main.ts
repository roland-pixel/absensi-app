import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Otomatis menghapus properti yang tidak terdaftar di DTO
      transform: true, // Mengonversi tipe data secara otomatis sesuai tipe di DTO
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
