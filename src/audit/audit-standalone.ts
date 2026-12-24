import { NestFactory } from '@nestjs/core';
import { AuditStandaloneModule } from './audit-standalone.module';

async function bootstrapAudit() {
  const app = await NestFactory.create(AuditStandaloneModule);
  app.setGlobalPrefix('api');

  const port = Number(process.env.AUDIT_PORT ?? 3001);
  await app.listen(port);
  console.log(`Audit API escuchando en http://localhost:${port}/api/audit`);
}

void bootstrapAudit();
