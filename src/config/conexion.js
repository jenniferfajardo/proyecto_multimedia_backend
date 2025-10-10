// src/config/conexion.js
import { createPool } from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const environment = process.env.NODE_ENV || "development";

const dbConfig = {
  development: {
    host: process.env.DB_HOST_DEVELOPMENT,
    port: process.env.DB_PORT_DEVELOPMENT,
    user: process.env.DB_USER_DEVELOPMENT,
    password: process.env.DB_PASSWORD_DEVELOPMENT,
    database: process.env.DB_NAME_DEVELOPMENT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  },
  test: {
    host: process.env.DB_HOST_TEST,
    port: process.env.DB_PORT_TEST,
    user: process.env.DB_USER_TEST,
    password: process.env.DB_PASSWORD_TEST,
    database: process.env.DB_NAME_TEST,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  },
  production: {
    host: process.env.DB_HOST_PRODUCTION,
    port: process.env.DB_PORT_PRODUCTION,
    user: process.env.DB_USER_PRODUCTION,
    password: process.env.DB_PASSWORD_PRODUCTION,
    database: process.env.DB_NAME_PRODUCTION,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  },
};

export const pool = createPool(dbConfig[environment]);

// 🔹 Función para consultas rápidas
export const query = async (sql, params) => {
  const [rows] = await pool.query(sql, params);
  return rows;
};

// 🔹 Obtener conexión para transacciones
export const getConnection = async () => {
  const connection = await pool.getConnection();
  return connection;
};

// 🔹 Compatibilidad retroactiva con tu código viejo
//    Devuelve una conexión y la libera automáticamente
export const conexionBD = async () => {
  const connection = await pool.getConnection();
  //onsole.log("Conexión establecida");
  connection.release();
  //console.log("Conexión liberada");
  return connection;
};
