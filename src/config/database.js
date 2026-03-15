import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

let sequelize;

export const connectDB = async () => {
  if (sequelize) return sequelize; // already connected

  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      dialect: 'mysql',
      logging: false, // true for debugging
    }
  );

  try {
    await sequelize.authenticate();
    console.log('Sequelize: Database connected successfully.');
    return sequelize;
  } catch (err) {
    console.error('Sequelize: Unable to connect to database:', err);
    process.exit(1);
  }
};