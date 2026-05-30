import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./data-source";
const app = express();
const PORT = process.env.PORT || 3001;


AppDataSource.initialize()
  .then(() => {
    console.log("Data Source has been initialized!");
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) =>
    console.log("Error during Data Source initialization:", error)
  );
