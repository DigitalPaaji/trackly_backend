
import mongoose from "mongoose";
import "dotenv/config"

const tracklyURI = process.env.DB_URL_TRACKLY;
const crmURI = process.env.DB_URL_CRM;

if (!tracklyURI) {
  throw new Error("DB_URL_TRACKLY is missing in .env");
}

if (!crmURI) { 
  throw new Error("DB_URL_CRM is missing in .env");
}
 
export const tracklyDB = mongoose.createConnection(tracklyURI);

export const crmDB = mongoose.createConnection(crmURI);

export const connectDatabases = async (): Promise<void> => {
  try {
    await Promise.all([
      tracklyDB.asPromise(),
      crmDB.asPromise(),
    ]);

    console.log("TracklyDB connected successfully");
    console.log("CRM database connected successfully");

  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};
