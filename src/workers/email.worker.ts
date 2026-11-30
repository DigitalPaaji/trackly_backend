
import { Worker } from "bullmq";
import nodemailer from "nodemailer";
import redis from "../config/redis";
import dotenv from "dotenv";
dotenv.config()

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Escape dynamic values before inserting into HTML
const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });

// Welcome Email Template
const adminWelcomeTemplate = ({
  name,
  email,
  phone,
  password,
  validity,
}: {
  name: string;
  email: string;
  phone: string;
  password:string;
  validity: string | Date;
}) => {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>

  <body style="margin:0;padding:30px 15px;background:#f4f5f9;font-family:Arial,sans-serif;">

    <div style="max-width:550px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;">

      <div style="background:#4338ca;padding:30px;text-align:center;">
        <h1 style="margin:0;color:white;font-size:25px;">
          Welcome Aboard!
        </h1>
        <p style="margin:10px 0 0;color:#e0e7ff;font-size:14px;">
          Your administrator account is ready.
        </p>
      </div>

      <div style="padding:30px;">

        <h2 style="color:#222;font-size:21px;">
          Hello ${escapeHtml(name)},
        </h2>

        <p style="color:#666;font-size:14px;line-height:1.8;">
          Your admin account has been successfully created.
          You can now access your administrator dashboard using your registered email and password.
        </p>

        <div style="background:#f8f9fc;border:1px solid #eaecf2;border-radius:10px;padding:20px;margin-top:25px;">

          <h3 style="margin:0 0 18px;color:#333;font-size:15px;">
            Account Details
          </h3>

          <p style="font-size:14px;color:#555;">
            <strong>Name:</strong> ${escapeHtml(name)}
          </p>

          <p style="font-size:14px;color:#555;">
            <strong>Email:</strong> ${escapeHtml(email)}
          </p>

          <p style="font-size:14px;color:#555;">
            <strong>Phone:</strong> ${escapeHtml(phone)}
          </p>
<p style="font-size:14px;color:#555;">
  <strong>Password:</strong> ${escapeHtml(password)}
</p>
          <p style="font-size:14px;color:#555;">
            <strong>Valid Until:</strong>
            ${escapeHtml(new Date(validity).toLocaleDateString("en-IN"))}
          </p>

        </div>

        <p style="margin-top:25px;color:#777;font-size:13px;line-height:1.7;">
          Please keep your login credentials secure. Never share your password with anyone.
        </p>

      </div>

      <div style="background:#f8f9fc;padding:20px;text-align:center;">
        <p style="margin:0;color:#999;font-size:12px;">
          This is an automated email. Please do not reply.
        </p>
      </div>

    </div>

  </body>
  </html>
  `;
};

const SubuserWelcomeTemplate = ({
  name,
  email,
  phone,
  password,
  permissions,
}: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  permissions: string | string[];
}) => {
  const permissionList: string[] =
    typeof permissions === "string"
      ? JSON.parse(permissions)
      : permissions;

  const permissionHtml = permissionList
    .map(
      (permission) => `
        <li style="padding:8px 0;color:#444;font-size:14px;">
          ✓ ${escapeHtml(permission)}
        </li>
      `
    )
    .join("");

  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>

  <body style="margin:0;padding:30px 15px;background:#f4f5f9;font-family:Arial,sans-serif;">

    <div style="max-width:550px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;">

      <div style="background:#4338ca;padding:30px;text-align:center;">
        <h1 style="margin:0;color:white;font-size:25px;">
          Welcome to the Team!
        </h1>
        <p style="margin:10px 0 0;color:#e0e7ff;font-size:14px;">
          Your subuser account is ready.
        </p>
      </div>

      <div style="padding:30px;">

        <h2 style="color:#222;font-size:21px;">
          Hello ${escapeHtml(name)},
        </h2>

        <p style="color:#666;font-size:14px;line-height:1.8;">
          Your team account has been successfully created.
          You can now access your dashboard using your login credentials.
        </p>

        <div style="background:#f8f9fc;border:1px solid #eaecf2;border-radius:10px;padding:20px;margin-top:25px;">

          <h3 style="margin:0 0 18px;color:#333;font-size:15px;">
            Account Details
          </h3>

          <p style="font-size:14px;color:#555;">
            <strong>Name:</strong> ${escapeHtml(name)}
          </p>

          <p style="font-size:14px;color:#555;">
            <strong>Email:</strong> ${escapeHtml(email)}
          </p>

          <p style="font-size:14px;color:#555;">
            <strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}
          </p>

          <p style="font-size:14px;color:#555;">
            <strong>Password:</strong> ${escapeHtml(password)}
          </p>

          <hr style="border:0;border-top:1px solid #e5e7eb;margin:20px 0;">

          <h3 style="font-size:15px;color:#333;">
            Your Assigned Permissions
          </h3>

          <ul style="padding-left:10px;list-style:none;">
            ${permissionHtml}
          </ul>

        </div>

        <p style="margin-top:25px;color:#777;font-size:13px;line-height:1.7;">
          Keep your login credentials secure. Never share your password with anyone.
        </p>

      </div>

      <div style="background:#f8f9fc;padding:20px;text-align:center;">
        <p style="margin:0;color:#999;font-size:12px;">
          This is an automated email. Please do not reply.
        </p>
      </div>

    </div>

  </body>
  </html>
  `;
};





const emailWorker = new Worker(
  "email-queue",

  async (job) => {
   

    switch (job.name) {
      case "admin-created": {
         const { name, email, phone, validity ,password} = job.data;
        if (!name || !email || !phone || !validity || !password) {
          throw new Error("Missing required admin email details");
        }

        const info = await transporter.sendMail({
          from: `"Admin Management" <${process.env.SMTP_USER}>`,
          to: email,
          subject: "Your Admin Account Has Been Created",
          html: adminWelcomeTemplate({
            name,
            email,
            phone,
            password,
            validity,
          }),
        });

        console.log("Welcome email delivered:", info.messageId);

        break;
      }
      case "subUser-created" : {
       const { name, email, phone ,password,permissions} = job.data;
        if (!name || !email || !phone  || !password ) {
          throw new Error("Missing required admin email details");
        }
        const info = await transporter.sendMail({
          from: `"Admin Management" <${process.env.SMTP_USER}>`,
          to: email,
          subject: "Your Admin Account Has Been Created",
          html: SubuserWelcomeTemplate({
            name,
            email,
            phone,
            password,
            permissions,
          }),
        });

        console.log("Welcome email delivered:", info.messageId);

        break;
      }

      default:
        throw new Error(`Unknown email job: ${job.name}`);
    }
  },

  {
    connection: redis,
    concurrency: 5,
  }
);


// Worker Events
emailWorker.on("ready", () => {
  console.log("Email worker is ready");
});

emailWorker.on("completed", (job) => {
  console.log(`Email job completed: ${job.id}`);
});

emailWorker.on("failed", (job, error) => {
  console.error(`Email job failed: ${job?.id}`, error.message);
});

emailWorker.on("error", (error) => {
  console.error("Email worker error:", error);
});


export default emailWorker;
