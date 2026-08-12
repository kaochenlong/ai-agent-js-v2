import { z } from "zod";
import { defineTool } from "../utils/func-tool.js";

function calculate({ expression }) {
  try {
    // 移除算式中所有的空格
    const sanitizedExpression = expression.replace(/\s+/g, "");

    // 安全檢查：限制只能包含數字、小數點、以及四則運算符號 (+, -, *, /, (, ))
    if (!/^[0-9+\-*/().]+$/.test(sanitizedExpression)) {
      return { error: "錯誤：算式包含不合法的字元" };
    }

    // 動態執行並計算算式結果
    const result = new Function(`return ${sanitizedExpression}`)();

    // 檢查計算結果是否為合法的數字
    if (typeof result !== "number" || isNaN(result) || !isFinite(result)) {
      return { error: "錯誤：無法計算此算式或除數為零" };
    }

    return { result };
  } catch (error) {
    return { error: "錯誤：數學算式格式不正確" };
  }
}

export const calculateTool = defineTool({
  name: "calculate",
  description: "進行數學計算",
  fn: calculate,
  parameters: z.object({
    expression: z.string().describe("字串，如 '10+5*2'"),
  }),
});