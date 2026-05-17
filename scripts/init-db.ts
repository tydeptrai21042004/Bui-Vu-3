import { initDatabase } from "../src/lib/db";

initDatabase()
  .then(() => {
    console.log("Database schema initialized.");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
