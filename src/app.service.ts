import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { InjectDataSource } from '@nestjs/typeorm';
import { Connection } from 'mongoose';
import { DataSource } from 'typeorm';

@Injectable()
export class AppService {
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    @InjectConnection() private readonly mongoConnection: Connection,
  ) {}

  getHello(): string {
    return 'Lab Clínico API activa';
  }

  getHealth() {
    return {
      status: 'ok',
      service: 'lab-clinico-api',
      postgres: this.dataSource.isInitialized ? 'connected' : 'disconnected',
      mongo:
        this.mongoConnection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    };
  }
}