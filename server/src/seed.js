/**
 * Reset the database with sample content and (re)create the first admin from
 * environment variables. Usage: npm run seed
 */
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const { applySeed, dbPath, count } = require('./db');

try {
  applySeed({ force: true });
  console.log(`Seed complete: ${dbPath}`);
  console.log(`Menu items: ${count('menu_items')} | Reviews: ${count('reviews')} | Photos: ${count('gallery')}`);
  console.log(`Admin username: ${process.env.ADMIN_USERNAME || 'owner'}`);
  process.exit(0);
} catch (error) {
  console.error('Seed failed:', error);
  process.exit(1);
}
