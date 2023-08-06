const models = require("../models");
const Joi = require("joi");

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
        Longitude: Joi.string().required(),
        Latitude: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            Title: req.body.title,
            Longitude: req.body.longitude,
            Latitude: req.body.latitude,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const createAmbulance = await models.Ambulance.create({
        title: req.body.title,
        longitude: req.body.longitude,
        latitude: req.body.latitude,
        status: "free",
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
};

module.exports = adminController;
