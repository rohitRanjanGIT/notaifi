import nodemailer from "nodemailer";

export async function sendErrorEmail(content) {
  try {
    const SERVICE = "gmail";
    const {
      SMTP_USER,
      SMTP_PASS,
      EMAIL_FROM,
      EMAIL_TO,
    } = process.env;

    const transporter = nodemailer.createTransport({
      service: SERVICE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    const mailOptions = {
      from: EMAIL_FROM,
      to: EMAIL_TO,
      subject: "Application Error Notification",
      html: content,
    };
    const mailStatus = await transporter.sendMail(mailOptions);
    // console.log("Error email sent successfully.");
  } catch (error) {
    console.error("Failed to send error email:", error);
  }
}
