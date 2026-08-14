# AI Agent 實作工作坊 v5（JavaScript 版）

by eddie@5xcampus.com

這個 repo 以 Git 分支保存每一個教學進度。切到教材對應的
分支後，開啟 GitHub Codespaces 即可直接使用 Node.js 22。
---
@tony310199 ➜ /workspaces/ai-agent-js-v2 (HW04) $ node function_call.js
✔ 你又有甚麼問題： 現在幾點?

[呼叫 tool] get_current_time({})
現在是 **2026/8/14 下午 2:13:44**（台灣時間）。
✔ 你又有甚麼問題： 台北天氣如何?

[呼叫 tool] get_weather({"city":"Taipei"})
台北目前天氣是**小雨**，氣溫約 **31.7°C**，濕度 **65%**。  
如果你要，我也可以幫你看今天適不適合出門、穿搭建議或接下來幾小時的天氣。
✔ 你又有甚麼問題： 現在幾點?台北天氣好嗎?

[呼叫 tool] get_current_time({})

[呼叫 tool] get_weather({"city":"Taipei"})
現在台灣時間是 **2026/8/14 下午 2:14:04**。

台北目前天氣是 **小雨**，氣溫約 **31.7°C**，濕度 **65%**。  
如果你要出門，建議帶把傘、注意補水。
✔ 你又有甚麼問題： exit
快滾~