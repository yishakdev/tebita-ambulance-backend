module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert("Ambulances", [
      {
        title: "Mexico Station",
        password:
          "$2b$10$8f4fShJwm548P0jeDH95Ku3WLkSvEyBQE0Hr0P1EQsatWA7gcOnea",
        status: "FREE",
        token: "65e1275d-ca0a-45a1-96c7-b698ec98bfa2",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("Users", null, {});
  },
};
