const models = require("../models");
const Joi = require("joi");

const orderController = {
  order: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        latitude: Joi.any().required(),
        longitude: Joi.any().required(),
      });

      try {
        Joi.attempt(
          {
            latitude: req.body.latitude,
            longitude: req.body.longitude,
          },
          validationSchema
        );
      } catch (err) {
        return res.status(400).json({
          messageType: "error",
          message: err.message,
        });
      }

      const checkOrder = await models.Order.findOne({
        where: {
          user_id: req.body.id,
          status: "pending",
        },
      });

      if (checkOrder) {
        return res.status(400).json({
          messageType: "error",
          message:
            "You have already made a request. Please be paitent until the ambulance arrives!",
        });
      }

      const createOrder = await models.Order.create({
        user_id: req.body.id,
        latitude: req.body.latitude,
        longitude: req.body.longitude,
        status: "pending",
      });

      if (createOrder) {
        return res.status(201).json({
          messageType: "alert",
          message: "Order Successful! We will send ambulance within 5 minutes",
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
};

module.exports = orderController;
