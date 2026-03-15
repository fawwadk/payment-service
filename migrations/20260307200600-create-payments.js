'use strict';

export async function up(queryInterface, Sequelize) {
  await queryInterface.createTable('payments', {
    id: {
      type: Sequelize.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    paymentId: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true,
    },
    orderId: {
      type: Sequelize.BIGINT,
      allowNull: false,
    },
    amount: {
      type: Sequelize.BIGINT,
      allowNull: false,
    },
    currency: {
      type: Sequelize.STRING(10),
      allowNull: false,
    },
    status: {
      type: Sequelize.STRING(50),
      allowNull: false,
    },
    paymentMethod: {
      type: Sequelize.STRING(50),
      allowNull: true,
    },
    createdAt: {
      allowNull: false,
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    updatedAt: {
      allowNull: false,
      type: Sequelize.DATE,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    }
  });
}

export async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable('payments');
}