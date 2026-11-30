import "dotenv/config";
import emailWorker from "./email.worker";
import nodemailer from "nodemailer";

const startWorker = async () => {
  try {
    console.log("Starting email worker...");

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.verify();

    console.log("Gmail SMTP connection successful");

    // Wait until BullMQ worker is ready
    await emailWorker.waitUntilReady();

    console.log("Email worker is running and waiting for jobs...");

  } catch (error) {
    console.error("Worker startup failed:", error);
    process.exit(1);
  }
};

startWorker();