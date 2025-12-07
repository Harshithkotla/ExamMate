const express = require("express");
const cors = require("cors");
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json());

// YOUR API KEY
const OPENROUTER_KEY = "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";

app.post("/api/answer", async (req, res) => {
  try {
    const { subject, question, marks } = req.body;

    console.log("\n📥 REQUEST RECEIVED:", req.body);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${OPENROUTER_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `
WRITE ANSWERS IN PURE NOTEBOOK STYLE (NO MARKDOWN, NO SYMBOLS)

STRUCTURE ORDER:
1. Introduction
2. Explanation
3. Numbered Points
4. Diagram explanation (in words)
5. Advantages
6. Limitations
7. Applications
8. Conclusion

MARKS RULES:
- If marks = 1 : answer MUST BE ONLY 3–4 lines (VERY SHORT, CRISP)
- If marks = 5 : short note with important points
- If marks = 10 : detailed descriptive answer with multiple sections

FORMAT RULES:
- NEVER USE headings like INTRODUCTION or CONCLUSION in all caps.
- Use clean paragraphs separated for readability.
- DO NOT USE formatting symbols (like ###, **, ----, code blocks).
`
          },
          {
            role: "user",
            content: `Subject: ${subject}\nQuestion: ${question}\nMarks: ${marks}`
          }
        ]
      })
    });

    const data = await response.json();

    // check if API returned error
    if (!data || data.error) {
      console.log("❌ OPENROUTER RESPONSE ERROR:", JSON.stringify(data));
      return res.json({ answer: "API ERROR — Check key or model!" });
    }

    console.log("\n📤 RESPONSE RECEIVED FROM OPENROUTER");

    const answer = data?.choices?.[0]?.message?.content || "No answer available";

    res.json({ answer });

  } catch (err) {
    console.log("\n❌ BACKEND SERVER ERROR:", err);
    res.status(500).json({ answer: "SERVER ERROR" });
  }
});

// START SERVER
app.listen(5000, () => {
  console.log("\n🔥 Backend running at http://localhost:5000\n");
});
