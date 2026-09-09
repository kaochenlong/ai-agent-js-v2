import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "../../lib/openai.js";
import { toOpenAITool } from "../../utils/func-tool.js";
import { currentTimeTool } from "../../tools/current_time.js";
import { weatherTool } from "../../tools/weather.js";

const toolList = [currentTimeTool, weatherTool];
const tools = toolList.map(toOpenAITool);
const toolsByName = Object.fromEntries(
  toolList.map((tool) => [tool.name, tool]),
);
const maxToolRounds = 5;

const instructions = `你是一個智慧助理。
當使用者詢問現在時間時，呼叫 get_current_time。
當使用者詢問天氣時，呼叫 get_weather。
當使用者同時詢問時間與天氣時，兩個工具都要呼叫。
請根據工具結果使用繁體中文回答。`;

async function answerQuestion(question) {
  const history = [{ role: "user", content: question }];

  for (let round = 0; round < maxToolRounds; round += 1) {
    const response = await client.responses.create({
      model: DEFAULT_MODEL,
      instructions,
      input: history,
      tools,
      tool_choice: "auto",
    });

    history.push(...response.output);
    const functionCalls = response.output.filter(
      (item) => item.type === "function_call",
    );

    if (functionCalls.length === 0) {
      return response.output_text;
    }

    for (const functionCall of functionCalls) {
      const tool = toolsByName[functionCall.name];
      if (!tool) {
        throw new Error(`模型要求了未註冊的工具：${functionCall.name}`);
      }

      const args = tool.parameters.parse(JSON.parse(functionCall.arguments));
      const result = await tool.fn(args);

      history.push({
        type: "function_call_output",
        call_id: functionCall.call_id,
        output: JSON.stringify(result),
      });
    }
  }

  throw new Error(`Tool calling 超過 ${maxToolRounds} 輪，已停止執行`);
}

try {
  while (true) {
    const question = (
      await input({ message: "請輸入問題（輸入 exit 離開）：" })
    ).trim();

    if (question === "") continue;
    if (question.toLowerCase() === "exit") {
      console.log("程式結束");
      break;
    }

    console.log(await answerQuestion(question));
  }
} catch (error) {
  if (error.name === "ExitPromptError") {
    console.log("\n程式結束");
  } else {
    console.error("執行失敗：", error.message);
    process.exitCode = 1;
  }
}
