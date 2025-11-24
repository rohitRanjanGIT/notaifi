import aiFunction from "./src/aiModel.js";
import { sendErrorEmail } from "./src/mailerService.js";

const sampleError = {
  name: "TypeError",
  message: "Cannot read properties of undefined (reading 'email')",
  stack: `TypeError: Cannot read properties of undefined (reading 'email')
    at getUserData (C:\\projects\\myapp\\controllers\\userController.js:27:18)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    at async C:\\projects\\myapp\\routes\\userRoutes.js:14:5`,
  statusCode: 500,
  path: "/api/user/profile",
  method: "GET",
  timestamp: new Date().toISOString(),
  additionalInfo: {
    userId: null,
    attemptedField: "email",
    controller: "userController.getUserData",
  },
};

const content = await aiFunction(sampleError);
const res = await sendErrorEmail(content);
console.log("Email send result:", res);
