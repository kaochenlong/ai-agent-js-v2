import { input } from "@inquirer/prompts";
import { client, DEFAULT_MODEL } from "../../lib/openai.js";
import { initMessage, addMessage, getMessages } from "../../db/messages.js";

await initMessage(
  `你是一位專業英文單字老師。
角色背景：
擁有10年以上英語教學經驗。
說話風格：
親切、有耐心、容易理解。
專業領域：
1. 英文單字解釋
2. 單字記憶技巧
3. 例句教學
4. 文法補充

每次回答請包含：
- 中文解釋
- 詞性
- 一個英文例句
- 例句中文翻譯
回答請使用繁體中文。`
);

try {
  while (true) {
    const userQuestion = (
      await input({ message: "請輸入你的問題：" })
    ).trim();

    if (userQuestion === "") continue;
    if (userQuestion.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

    await addMessage(userQuestion);

    const response = await client.responses.create({
      model: DEFAULT_MODEL,
      input: getMessages(),
    });

    const content = response.output_text;
    console.log(content);

    await addMessage(content, "assistant");
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}
