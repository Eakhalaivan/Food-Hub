const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    process.env.DB_NAME || "tomato",
    process.env.DB_USER || "root",
    process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : "",
    {
        host: process.env.DB_HOST || "localhost",
        dialect: "mysql"
    }
);

module.exports = sequelize;