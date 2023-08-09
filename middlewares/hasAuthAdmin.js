const models = require("../models");

const hasAuthAdmin = async function (req, res, next) {
  // if (!req.session.hasAuth || req.session.hasAuth == false) {
  //   return res.redirect("/login");
  // } else if (!req.session.userId) {
  //   return res.redirect("/login");
  // }

  // const checkRole = await models.User.findOne({
  //   where: {
  //     id: req.session.userId,
  //   },
  // });

  // if (checkRole.role != "admin") {
  //   return res.redirect("/login");
  // }

  next();
};

module.exports = hasAuthAdmin;
