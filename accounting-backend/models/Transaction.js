const Transaction = (sequelize, DataTypes) => {
  const Transaction = sequelize.define('Transaction', {
    description: { type: DataTypes.STRING },
    date: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    customerName: { type: DataTypes.STRING, allowNull: false },
    items: { type: DataTypes.INTEGER, allowNull: true },
    rate: { type: DataTypes.FLOAT, allowNull: true },
    total: { type: DataTypes.FLOAT, allowNull: true }
  });
  return Transaction;
};

module.exports = Transaction;
