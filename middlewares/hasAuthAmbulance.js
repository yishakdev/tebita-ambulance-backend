const models = require("../models");

const hasAuthAmbulance = async function (req, res, next) {
  if (!req.body.token || req.body.token === "") {
    return res.status(403).json({
      message: "Authorization Token is Required",
      messageType: "error",
    });
  }

  if (!req.body.id || req.body.id === "") {
    return res.status(403).json({
      message: "Ambulance Id is Required",
      messageType: "error",
    });
  }

  const checkToken = await models.Ambulance.findOne({
    where: {
      id: req.body.id,
      token: req.body.token,
    },
  });

  if (!checkToken) {
    return res.status(403).json({
      message: "Invalid Authorization Token",
      messageType: "error",
    });
  }

  next();
};

module.exports = hasAuthAmbulance;
