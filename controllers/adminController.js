const models = require("../models");
const Joi = require("joi");
const bcrypt = require("bcrypt");
const { v4: uuid } = require("uuid");
const FCM = require("fcm-node");

const adminController = {
  home: async function (req, res) {
    try {
      const totalUsers = await models.User.findAll();
      const totalOrders = await models.Order.findAll();
      return res.render("admin/home.ejs", {
        totalUsers: totalUsers.length,
        totalOrders: totalOrders.length,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  users: async function (req, res) {
    try {
      const users = await models.User.findAll();
      return res.render("admin/users.ejs", {
        users: users,
        message: req.flash("message"),
        error: req.flash("error"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  deleteUser: async function (req, res) {
    try {
      const checkUser = await models.User.findOne({
        where: {
          id: req.params.id,
        },
      });

      if (checkUser.role == "admin") {
        req.flash("error", "Admin user cannot be deleted!");
        return res.redirect("back");
      }

      const deleteUser = await models.User.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteUser) {
        req.flash("message", "User Deleted Successfully!");
        res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  orders: async function (req, res) {
    try {
      const orders = await models.Order.findAll({
        where: {
          status: "pending",
          ambulance_id: null,
        },
        include: [models.User],
      });
      return res.render("admin/orders.ejs", {
        orders: orders,
        message: req.flash("message"),
        error: req.flash("error"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  ambulances: async function (req, res) {
    try {
      const ambulances = await models.Ambulance.findAll();
      return res.render("admin/ambulances.ejs", {
        message: req.flash("message"),
        error: req.flash("error"),
        ambulances: ambulances,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  deleteAmbulance: async function (req, res) {
    try {
      const deleteAmbulance = await models.Ambulance.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteAmbulance) {
        req.flash("message", "Ambulance Deleted Successfully!");
        res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  createAmbulance: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        Title: Joi.string().required(),
        Password: Joi.string().min(8).required(),
      });

      try {
        Joi.attempt(
          {
            Title: req.body.title,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const createAmbulance = await models.Ambulance.create({
        title: req.body.title,
        password: (await bcrypt.hash(req.body.password, 10)).toString(),
        status: "FREE",
        token: uuid(),
      });

      if (createAmbulance) {
        req.flash("message", "Ambulance Created Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  index: async function (req, res) {
    try {
      if (!req.session.hasAuth || req.session.hasAuth == false) {
        return res.redirect("/login");
      } else if (!req.session.userId) {
        return res.redirect("/login");
      }

      const checkRole = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      if (checkRole.role == "admin") {
        return res.redirect("/admin");
      } else if (checkRole.role == "ambulance") {
        return res.redirect("/ambulance");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  deleteOrder: async function (req, res) {
    try {
      const deleteOrder = await models.Order.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteOrder) {
        req.flash("message", "Order Deleted Successfully!");
        res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  sendAmbulance: async function (req, res) {
    try {
      const ambulances = await models.Ambulance.findAll({
        where: {
          status: "FREE",
        },
      });

      return res.render("admin/send-ambulance", {
        order_id: req.params.order_id,
        error: req.flash("error"),
        message: req.flash("message"),
        ambulances: ambulances,
      });
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
  sendAmbulancePost: async function (req, res) {
    // try {
      const validationSchema = Joi.compile({
        Ambulance: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            Ambulance: req.body.ambulance_id,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const order = await models.Order.findOne({
        where: {
          id: req.params.order_id,
        },
      });

      // Create New Order (For The Ambulance)
      const createNewOrder = await models.Order.create({
        ambulance_id: req.body.ambulance_id,
        latitude: order.latitude,
        longitude: order.longitude,
        status: "pending",
      });

      // Delete The Old Order (For The Admin)
      const deleteOldOrder = await models.Order.destroy({
        where: {
          id: req.params.order_id,
        },
      });

      // Update The Ambulance To Status To Busy
      const updateAmbulance = await models.Ambulance.update(
        {
          status: "BUSY",
        },
        {
          where: {
            id: req.body.ambulance_id,
          },
        }
      );

      // Send Push Notification Here
      const ambulance = await models.Ambulance.findOne({
        where: {
          id: req.body.ambulance_id
        }
      })
      const fcm = new FCM(process.env.FCM_KEY);
      const message = {
        to: ambulance.fcm_token, 
        // collapse_key: 'your_collapse_key',
        notification: {
            title: 'New Request...', 
            body: 'New Request on Teblita Abulance. Please Go To Specified Location As Soon As Possible.' 
        }
      }
      const sendNotification = await fcm.send(message, function(err, response){
        if (err) {
            console.log("Something Has Gone Wrong!");
        } else {
            console.log("Successfully Sent With Response: ", response);
        }

        if (createNewOrder && deleteOldOrder && updateAmbulance) {
          req.flash("message", "Ambulance Sent Successfully!");
          return res.redirect("/admin/orders");
        }
      });
    // } catch (err) {
    //   return res.status(500).json({
    //     messageType: "error",
    //     message: "Something Went Wrong!",
    //   });
    // }
  },
};

module.exports = adminController;
