import { input } from "@inquirer/prompts";
import { searchNetflix } from "../../lib/qdrant.js";
import { spinner } from "../../utils/spinner.js";

try {
  while (true) {
    const query = (
      await input({ message: "請輸入搜尋內容（輸入 exit 離開）：" })
    ).trim();

    if (query === "") continue;
    if (query.toLowerCase() === "exit") {
      console.log("程式結束");
      break;
    }

    const spin = spinner("搜尋中...").start();
    try {
      const results = await searchNetflix(query, 3);
      spin.stop();

      if (results.length === 0) {
        console.log("找不到相關影片。\n");
        continue;
      }

      console.log("\n===== 搜尋結果 =====");
      for (const [index, result] of results.entries()) {
        console.log(`\n${index + 1}. ${result.title}`);
        console.log(`   類型：${result.type}`);
        console.log(`   上映年份：${result.release_year}`);
        console.log(`   相似度：${result.score.toFixed(3)}`);
        console.log(`   分類：${result.listed_in}`);
        console.log(`   描述：${result.description}`);
      }
      console.log();
    } catch (error) {
      spin.stop();
      throw error;
    }
  }
} catch (error) {
  if (error.name === "ExitPromptError") {
    console.log("\n程式結束");
  } else {
    console.error("執行失敗：", error.message);
    process.exitCode = 1;
  }
}
