import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { renderErrorHtml } from "./formater.js";

dotenv.config();

function extractJsonFromString(raw) {
  try {
    return JSON.parse(raw);
  } catch (e) {}

  const startDelimiter = "<<<JSON>>>";
  const endDelimiter = "<<<END_JSON>>>";
  const startIdx = raw.indexOf(startDelimiter);
  const endIdx = raw.indexOf(endDelimiter);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const between = raw.slice(startIdx + startDelimiter.length, endIdx).trim();
    try {
      return JSON.parse(between);
    } catch (e) {}
  }

  const firstBrace = raw.indexOf("{");
  if (firstBrace === -1) {
    throw new Error('No "{" found in model output to extract JSON.');
  }

  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = firstBrace; i < raw.length; i++) {
    const ch = raw[i];

    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === "\\") {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === "{") depth++;
    if (ch === "}") depth--;

    if (depth === 0) {
      const candidate = raw.slice(firstBrace, i + 1);
      try {
        return JSON.parse(candidate);
      } catch (err) {
        throw new Error("Found {...} block but JSON.parse still failed");
      }
    }
  }

  throw new Error(
    "Could not extract a balanced JSON object from model output."
  );
}

async function aiFunction(clgError) {
  const API_KEY = process.env.GEMINI_API_KEY;

  if (!API_KEY) {
    console.error("Error: GEMINI_API_KEY is not set in your .env file.");
    return null;
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);

    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_API_MODEL || "gemini-2.5-flash",
    });

    const prompt = `
Analyze the following error object and return ONLY a single valid JSON object.
Wrap the JSON between <<<JSON>>> and <<<END_JSON>>> delimiters so the output can be reliably extracted.

ERROR:
${JSON.stringify(clgError)}

OUTPUT FORMAT:
Return exactly one JSON object with these keys:
{"errorType": "","details": "","cause": "","fix": ""}

IMPORTANT RULES:
- Output ONLY the JSON object between <<<JSON>>> and <<<END_JSON>>>.
- Do NOT include any explanations, markdown, or extra text outside those delimiters.
- If any field is unknown, set it to a short message like "missing".
`;

    const result = await model.generateContent(prompt);

    const raw = result.response.text();

    // console.log("Gemini raw response:", raw);

    let parsedJson = null;
    try {
      parsedJson = JSON.parse(raw);
    } catch (err1) {
      try {
        parsedJson = extractJsonFromString(raw);
      } catch (err2) {
        console.error("JSON parse failed. Gemini response was not valid JSON.");
        console.error("Parse error (direct):", err1.message);
        console.error("Parse error (extraction):", err2.message);
        console.error("Gemini raw output (for debugging):\n", raw);
        return null;
      }
    }
    const safe = {
      errorType:
        typeof parsedJson.errorType === "string" &&
        parsedJson.errorType.trim() !== ""
          ? parsedJson.errorType
          : "missing",
      details:
        typeof parsedJson.details === "string" &&
        parsedJson.details.trim() !== ""
          ? parsedJson.details
          : "missing",
      cause:
        typeof parsedJson.cause === "string" && parsedJson.cause.trim() !== ""
          ? parsedJson.cause
          : "missing",
      fix:
        typeof parsedJson.fix === "string" && parsedJson.fix.trim() !== ""
          ? parsedJson.fix
          : "missing",
    };

    try {
      const formatted = renderErrorHtml(safe);
      return formatted;
    } catch (fmtErr) {
      console.error("renderErrorHtml failed:", fmtErr);
      return null;
    }
  } catch (error) {
    console.error("An error occurred in aiFunction:", error);
    if (error?.message?.includes("API key not valid")) {
      console.error("Invalid GEMINI_API_KEY in .env.");
    }
    return null;
  }
}

export default aiFunction;
