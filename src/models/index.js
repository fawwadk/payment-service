import sequelize from "../config/database.js";
import { DataTypes } from "sequelize";
import PaymentModel from "./Payment.js";
const Payment = PaymentModel(sequelize, DataTypes);
export default {
  sequelize,
  Payment,
};
