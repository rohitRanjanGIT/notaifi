export const renderErrorHtml = (data) => {
  const { errorType, details, cause, fix } = data;

  // Escape HTML special characters to prevent injection
  const escape = (str) => {
    if (typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "<")
      .replace(/>/g, ">")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escape(process.env.PROJECT_NAME || "Error Notification")}</title>
    <style>
            body {
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                    background-color: #f4f4f4;
                    margin: 0;
                    padding: 20px;
            }
            .container {
                    max-width: 800px;
                    margin: 0 auto;
                    background: #fff;
                    padding: 30px;
                    border-radius: 8px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            h1 {
                    color: #d9534f;
                    text-align: center;
                    margin-bottom: 30px;
            }
            h2 {
                    color: #d9534f;
                    border-bottom: 2px solid #eee;
                    padding-bottom: 10px;
                    margin-top: 30px;
            }
            p {
                    margin-bottom: 10px;
            }
            strong {
                    color: #555;
            }
    </style>
</head>
<body>
    <div class="container">
            <h1>⚠️ ${escape(
              process.env.PROJECT_NAME || "Your Application"
            )}: Error Notification </h1>

            <h2>Error Type</h2>
            <p><strong>Name:</strong> ${escape(errorType)}</p>
            <p><strong>Message:</strong> ${escape(details)}</p>

            <h2>Cause</h2>
            <p>${escape(cause)}</p>

            <h2>Fix</h2>
            <p>${escape(fix)}</p>
    </div>
</body>
</html>
`.trim();
};
