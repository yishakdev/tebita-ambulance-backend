module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert("Ambulances", [
      {
        title: "Mexico Station",
        latitude: "9.013622",
        longitude: "38.7443143",
        status: "free",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("Users", null, {});
  },
};
