import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Environment validation schema
const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid PostgreSQL URL'),
  
  // JWT Configuration
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  
  // Server Configuration
  PORT: z.string().regex(/^\d+$/, 'PORT must be a number').transform(Number).default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // CORS Configuration
  FRONTEND_URL: z.string().url('FRONTEND_URL must be a valid URL'),
  
  // Optional Database Credentials (for Docker)
  POSTGRES_USER: z.string().optional(),
  POSTGRES_PASSWORD: z.string().optional(),
  POSTGRES_DB: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

/**
 * Validate environment variables and return typed config
 */
export function validateEnv(): EnvConfig {
  try {
    const config = envSchema.parse(process.env);
    console.log('✅ Environment variables validated successfully');
    return config;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment validation failed:');
      error.errors.forEach((err) => {
        console.error(`   ${err.path.join('.')}: ${err.message}`);
      });
      console.error('\n📋 Required environment variables:');
      console.error('   DATABASE_URL - PostgreSQL connection string');
      console.error('   JWT_SECRET - Secret key for JWT tokens (min 32 chars)');
      console.error('   FRONTEND_URL - Frontend application URL');
      console.error('\n💡 Copy .env.example to .env and update the values');
    } else {
      console.error('❌ Unexpected error validating environment:', error);
    }
    process.exit(1);
  }
}

/**
 * Check if all required services are available
 */
export async function checkServices(): Promise<void> {
  console.log('🔍 Checking services...');
  
  // Check database connection
  try {
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    await prisma.$connect();
    await prisma.$disconnect();
    console.log('✅ Database connection successful');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    console.error('💡 Make sure PostgreSQL is running and DATABASE_URL is correct');
    throw error;
  }
}

/**
 * Create a comprehensive system check
 */
export async function systemCheck(): Promise<void> {
  console.log('🏥 Running system health check...\n');
  
  try {
    // Validate environment
    const config = validateEnv();
    
    // Check services
    await checkServices();
    
    // Additional checks
    console.log('🔧 System information:');
    console.log(`   Node.js: ${process.version}`);
    console.log(`   Environment: ${config.NODE_ENV}`);
    console.log(`   Port: ${config.PORT}`);
    console.log(`   Frontend URL: ${config.FRONTEND_URL}`);
    
    console.log('\n✅ All systems are operational!');
    console.log('🚀 Ready to start the application');
    
  } catch (error) {
    console.error('\n❌ System check failed');
    process.exit(1);
  }
}

/**
 * Setup verification script
 */
export async function setupVerification(): Promise<void> {
  console.log('🔍 Verifying project setup...\n');
  
  try {
    // Check if .env exists
    const fs = await import('fs');
    if (!fs.existsSync('.env')) {
      console.error('❌ .env file not found');
      console.error('💡 Copy .env.example to .env and configure your environment');
      process.exit(1);
    }
    console.log('✅ .env file found');
    
    // Validate environment
    validateEnv();
    
    // Check database
    await checkServices();
    
    // Check if migrations are up to date
    const { exec } = await import('child_process');
    const { promisify } = await import('util');
    const execAsync = promisify(exec);
    
    try {
      await execAsync('npx prisma migrate status');
      console.log('✅ Database migrations are up to date');
    } catch (error) {
      console.log('⚠️  Database migrations need to be run');
      console.log('💡 Run: pnpm db:migrate');
    }
    
    console.log('\n🎉 Setup verification complete!');
    console.log('📖 See SETUP.md for detailed instructions');
    
  } catch (error) {
    console.error('\n❌ Setup verification failed');
    process.exit(1);
  }
}

// CLI interface
if (require.main === module) {
  const command = process.argv[2];
  
  switch (command) {
    case 'check':
      systemCheck();
      break;
    case 'verify':
      setupVerification();
      break;
    case 'env':
      validateEnv();
      break;
    default:
      console.log('Usage: tsx scripts/env-check.ts [check|verify|env]');
      console.log('  check  - Run full system health check');
      console.log('  verify - Verify project setup');
      console.log('  env    - Validate environment variables only');
  }
}
