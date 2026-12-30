const production = process.env.NODE_ENV === 'production';

if (production && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured in production.');
}
if (production && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be configured in production.');
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  webOrigins: (process.env.WEB_ORIGIN ?? 'http://localhost:3000').split(',').map((item) => item.trim()),
  jwtSecret: process.env.JWT_SECRET ?? 'development-only-replace-before-deploy-office-arena',
  jwtTtl: process.env.JWT_TTL ?? '30d',
  hasDatabase: Boolean(process.env.DATABASE_URL),
  isProduction: production,
};
