"use strict";
const { Model } = require("sequelize");
module.exports = (sequelize, DataTypes) => {
  class Ambulance extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  Ambulance.init(
    {
      title: DataTypes.STRING,
      password: DataTypes.STRING,
      status: DataTypes.STRING,
      token: DataTypes.STRING,
      fcm_token: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: "Ambulance",
    }
  );
  return Ambulance;
};
