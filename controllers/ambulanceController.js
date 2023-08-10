const models = require("../models");
const bcrypt = require("bcrypt");
const Joi = require("joi");

const ambulanceController = {
  login: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        "Ambulance Id": Joi.string().required(),
        Password: Joi.string().required(),
        "FCM Token": Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "Ambulance Id": req.body.ambulance_id,
            Password: req.body.password,
            "FCM Token": req.body.fcm_token,
          },
          validationSchema
        );
      } catch (err) {
        return res.status(400).json({
          messageType: "error",
          message: err.message,
        });
      }

      const checkUser = await models.Ambulance.findOne({
        where: {
          id: req.body.ambulance_id,
        },
      });

      if (!checkUser) {
        return res.status(400).json({
          messageType: "error",
          message: "Wrong ID or Password",
        });
      }

      const checkPassword = await bcrypt.compareSync(
        req.body.password,
        checkUser.password
      );

      if (!checkPassword) {
        return res.status(400).json({
          messageType: "error",
          message: "Wrong ID or Password",
        });
      }

      // Update FCM Token
      const updateUser = await models.Ambulance.update({
        fcm_token: req.body.fcm_token
      }, {
        where: {
          id: req.body.ambulance_id
        }
      })

      if (updateUser) {
        return res.status(200).json({
          messageType: "alert",
          message: "Login Successful!",
          id: checkUser.id,
          title: checkUser.title,
          token: checkUser.token,
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
  checkForRequests: async function (req, res) {
    try {
      const checkRequest = await models.Order.findOne({
        where: {
          status: "pending",
          ambulance_id: req.body.id,
        },
      });

      if (checkRequest) {
        return res.status(200).json({
          messageType: "alert",
          message: "Order Available!",
          id: checkRequest.id,
          latitude: checkRequest.latitude,
          longitude: checkRequest.longitude
        });
      } else {
        return res.status(200).json({
          messageType: "alert",
          message: "No Orders!",
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
  finishOrder: async function (req, res) {
    try {
      const order = await models.Order.findOne({
        where: {
          id: req.params.order_id,
        },
      });

      // Delete Order
      const deleteOrder = await models.Order.destroy({
        where: {
          id: req.params.order_id,
        },
      });

      // Update Status Of Ambulance To Free
      const updateAmbulance = await models.Ambulance.update(
        {
          status: "FREE",
        },
        {
          where: {
            id: order.ambulance_id,
          },
        }
      );

      if (deleteOrder && updateAmbulance) {
        return res.status(200).json({
          messageType: "message",
          message: "Order Finished Successfully!",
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

module.exports = ambulanceController;
