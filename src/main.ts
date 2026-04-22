import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import * as bcrypt from 'bcrypt';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  console.log(process.env.DATABASE_URL);
  console.log(await bcrypt.hash('tankhai123', 10));
  app.use(cookieParser());
  app.enableCors({
    origin: 'http://localhost:3000', // hoặc '\*' nếu muốn cho tất cả
    methods: ['GET', 'POST', 'OPTIONS', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true, // nếu bạn dùng cookie
  });
  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
