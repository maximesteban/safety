import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

config();

// Use SQLite for quick local testing (no installation needed!)
// Switch to PostgreSQL when you have a database ready
const useSqlite = !process.env.DATABASE_URL || process.env.USE_SQLITE === 'true';

export const typeOrmConfig: DataSourceOptions = useSqlite
  ? {
      type: 'better-sqlite3',
      database: './dev-database.sqlite',
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      synchronize: true,
      logging: false,
    }
  : {
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      username: process.env.DATABASE_USER || 'Guard_user',
      password: process.env.DATABASE_PASSWORD || 'Guard_password',
      database: process.env.DATABASE_NAME || 'Guard',
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/../migrations/*{.ts,.js}'],
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development',
    };

export const AppDataSource = new DataSource(typeOrmConfig);
