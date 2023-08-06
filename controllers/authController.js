const models = require("../models");
const Joi = require("joi");
const { v4: uuid } = require("uuid");
const bcrypt = require("bcrypt");
const axios = require("axios");

const authController = {
  registerFromAPI: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        Name: Joi.string().required(),
        "Phone Number": Joi.string().length(10).required(),
        Password: Joi.string().min(8).required(),
      });

      try {
        Joi.attempt(
          {
            Name: req.body.name,
            "Phone Number": req.body.phone,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        return res.status(400).json({
          messageType: "error",
          message: err.message,
        });
      }

      const checkPhone = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (checkPhone) {
        return res.status(400).json({
          messageType: "error",
          message: "This phone belongs to another account.",
        });
      }

      const createUser = await models.User.create({
        name: req.body.name,
        phone: req.body.phone,
        password: (await bcrypt.hash(req.body.password, 10)).toString(),
        role: "user",
        token: uuid(),
      });

      if (createUser) {
        return res.status(201).json({
          messageType: "alert",
          message: "Registration successful! You can now login",
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
  sendOTP: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        "Phone Number": Joi.string().length(10).required(),
        OTP: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "Phone Number": req.body.phone,
            OTP: req.body.otp,
          },
          validationSchema
        );
      } catch (err) {
        return res.status(400).json({
          messageType: "error",
          message: err.message,
        });
      }

      const formData = new FormData();
      formData.append("phone", req.body.phone);
      formData.append("otp", req.body.otp);

      const request = await axios.post("https://sms.addismeraf.com", formData);

      return res.status(200).json({
        messageType: "alert",
        message: "OTP Sent Successfully!",
      });
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
  loginFromAPI: async function (req, res) {
    try {
      console.log(req.body);
      const validationSchema = Joi.compile({
        "Phone Number": Joi.string().length(10).required(),
        Password: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "Phone Number": req.body.phone,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        return res.status(400).json({
          messageType: "error",
          message: err.message,
        });
      }

      const checkUser = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (!checkUser) {
        return res.status(400).json({
          messageType: "error",
          message: "Wrong Phone Number or Password",
        });
      }

      const checkPassword = await bcrypt.compareSync(
        req.body.password,
        checkUser.password
      );

      if (!checkPassword) {
        return res.status(400).json({
          messageType: "error",
          message: "Wrong Phone Number or Password",
        });
      }

      return res.status(200).json({
        messageType: "alert",
        message: "Login Successful!",
        id: checkUser.id,
        name: checkUser.name,
        phone: checkUser.phone,
        token: checkUser.token,
      });
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something Went Wrong!",
      });
    }
  },
  loginFromWeb: async function (req, res) {
    try {
      return res.render("login.ejs", {
        error: req.flash("error"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  loginFromWebPost: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        "Phone Number": Joi.string().required(),
        Password: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "Phone Number": req.body.phone,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const user = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (!user) {
        req.flash("error", "Wrong Login Credentials!");
        return res.redirect("back");
      }

      const checkPassword = await bcrypt.compare(
        req.body.password,
        user.password
      );

      if (!checkPassword) {
        req.flash("error", "Wrong Login Credentials!");
        return res.redirect("back");
      }

      if (user.role != "admin" || user.role == "ambulance") {
        req.flash("error", "Wrong Login Credentials!");
        return res.redirect("back");
      }

      req.session.hasAuth = true;
      req.session.userId = user.id;

      // if (user.role == "admin") {
      //   return res.redirect("/admin");
      // } else if (user.role == "ambulance") {
      //   return res.redirect("/ambulance");
      // }
      return res.redirect("/admin");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  logout: async function (req, res) {
    try {
      req.session.destroy();

      return res.redirect("/login");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
};

module.exports = authController;
