import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "../../lib/openai.js";

const tools = [
  {
    type: "function",
    name: "calculate",
    description: "進行基本數學運算",
    parameters: {
      type: "object",
      properties: {
        expression: {
          type: "string",
          description: "數學運算式，例如 10 + 5 * 2",
        },
      },
      required: ["expression"],
      additionalProperties: false,
    },
    strict: true,
  },
];

function calculate(expression) {
  if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
    return { error: "只允許數字、括號與基本算術運算子" };
  }

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    if (!Number.isFinite(result)) {
      return { error: "計算結果不是有限數值" };
    }
    return { expression, result };
  } catch (error) {
    return { error: error.message };
  }
}

const userInput = (await input({ message: "請輸入問題：" })).trim();

if (userInput === "") {
  process.exit(0);
}

const firstResponse = await client.responses.create({
  model: DEFAULT_MODEL,
  input: [{ role: "user", content: userInput }],
  tools,
  tool_choice: "auto",
});

const functionCall = firstResponse.output.find(
  (item) => item.type === "function_call",
);

if (!functionCall) {
  console.log(firstResponse.output_text);
  process.exit(0);
}

const argumentsObject = JSON.parse(functionCall.arguments);
const result = calculate(argumentsObject.expression);

console.log("\n=== Function Calling 成功 ===");
console.log("呼叫工具：", functionCall.name);
console.log("運算式：", argumentsObject.expression);
console.log("計算結果：", result.result ?? result.error);

const secondResponse = await client.responses.create({
  model: DEFAULT_MODEL,
  input: [
    ...firstResponse.output,
    {
      type: "function_call_output",
      call_id: functionCall.call_id,
      output: JSON.stringify(result),
    },
  ],
  tools,
});

console.log("\n=== AI 回覆 ===");
console.log(secondResponse.output_text);
