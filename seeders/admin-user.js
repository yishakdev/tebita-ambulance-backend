module.exports = {
  up: (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert("Users", [
      {
        name: "Admin",
        phone: "0911111111",
        password:
          "$2b$10$8f4fShJwm548P0jeDH95Ku3WLkSvEyBQE0Hr0P1EQsatWA7gcOnea",
        token: "65e1275d-ca0a-45a1-96c7-b698ec98bfa2",
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },
  down: (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("Users", null, {});
  },
};
