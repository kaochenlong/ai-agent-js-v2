import { client, DEFAULT_MODEL,  DEFAULT_REASONING } from "./lib/openai.js";
import { spinner } from "./utils/spinner.js";
import { toOpenAITool } from "./utils/func-tool.js";
import * as allTools from "./tools/index.js";
import { input } from "@inquirer/prompts";
const toolList = Object.values(allTools);
const tools = toolList.map(toOpenAITool);
const TOOLS_BY_NAME = Object.fromEntries(toolList.map((tool) => [tool.name, tool]));
const MAX_TOOL_ROUNDS = 8;



let completed = false;

while(true) {
  const userQuestion = (
    await input({ message: "你又有甚麼問題：" })
  ).trim();
  
  if (userQuestion === "") continue;
  if (userQuestion.toLowerCase() === "exit") {
    console.log("快滾~");
    break;
  }

  // 1. 初始化這次對話的 history，必須在循環外維持這一次的狀態
  const history = [{
    role: "user",
    content: userQuestion,
  }];

  // 2. 建立一個內部循環，直到模型不再呼叫工具為止
  while (true) {
    const spin = spinner("思考中...").start();

    const response = await client.responses.create({
      model: DEFAULT_MODEL,
      reasoning: DEFAULT_REASONING,
      input: history, // 每次都帶入最新的歷史紀錄
      tools,
      tool_choice: "auto",
    });

    spin.stop();

    // 將模型的最新回應（包含文字或工具呼叫）加入歷史紀錄
    history.push(...response.output);

    // 檢查是否有工具呼叫
    const functionCalls = response.output.filter(
      (item) => item.type === "function_call",
    );

    // 如果模型沒有要求呼叫工具，代表它已經根據現有資訊回答完畢了
    if (functionCalls.length === 0) {
      console.log(response.output_text);
      break; // 跳出內部循環，回到上一層等待使用者下一個問題
    }

    // 執行所有被要求的工具
    for (const functionCall of functionCalls) {
      const fnName = functionCall.name;
      const tool = TOOLS_BY_NAME[fnName];
      if (!tool) {
        throw new Error(`模型要求了未註冊的工具：${fnName}`);
      }

      const args = tool.parameters.parse(JSON.parse(functionCall.arguments));
      console.log(`\n[呼叫 tool] ${fnName}(${JSON.stringify(args)})`);

      const result = await tool.fn(args);
      //console.log(JSON.stringify(result)); // 呈現工具執行結果

      // 將工具執行結果塞回對話紀錄中
      history.push({
        type: "function_call_output",
        call_id: functionCall.call_id,
        output: JSON.stringify(result),
      });
    }
    
    // 執行完工具後，while 內部循環會重新執行
    // 這時 client.responses.create 會帶著含有 tool 執行結果的 history 再次呼叫模型
  }
}
