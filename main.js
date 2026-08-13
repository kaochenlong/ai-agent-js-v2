import { input } from "@inquirer/prompts";
import { searchNetflix } from "./lib/qdrant.js";
import { spinner } from "./utils/spinner.js";

try {
  while (true) {
    const query = (
      await input({ message: "請輸入要搜尋的程式語言內容：" })
    ).trim();

    if (query === "") continue;
    if (query.toLowerCase() === "exit") {
      console.log("再會~");
      break;
    }

    const spin = spinner("搜尋中...").start();
    const results = await searchNetflix(query, 5);
    spin.stop();

    for (const [i, r] of results.entries()) {
      console.log(`\n${i + 1}. ${r.Name} (相似分數:${Number(r.score).toFixed(2)})`);
      console.log(`   使用：${r.Main_Usage}`);
      console.log(`   難易度：${r.Difficulty}`);
      console.log(`   優點：${r.Pros}`);
      console.log(`   缺點：${r.Cons}`);
    }
    console.log();
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n再會~");
  } else {
    throw err;
  }
}
