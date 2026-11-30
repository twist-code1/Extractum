import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { EngineModule } from './engine/engine.module.js';
import { ProjectsModule } from './projects/projects.module.js';
import { ParagraphsModule } from './paragraphs/paragraphs.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    PrismaModule,
    EngineModule,
    ProjectsModule,
    ParagraphsModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
