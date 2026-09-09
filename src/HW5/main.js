import { client } from "../../lib/openai.js";

const embeddingModel = "text-embedding-3-small";

const testGroups = {
  "第1組（意思相近）": [
    "我喜歡貓",
    "貓咪很可愛",
    "我養了一隻貓",
  ],
  "第2組（意思不同）": [
    "今天天氣很好",
    "我要去買菜",
    "電腦壞了",
  ],
  "第3組（自訂案例）": [
    "我喜歡爬山",
    "高山空氣很稀薄",
    "今天吃素",
  ],
};

async function getEmbeddings(sentences) {
  const response = await client.embeddings.create({
    model: embeddingModel,
    input: sentences,
  });

  return response.data
    .sort((a, b) => a.index - b.index)
    .map((item) => item.embedding);
}

function cosineSimilarity(vectorA, vectorB) {
  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let index = 0; index < vectorA.length; index += 1) {
    dotProduct += vectorA[index] * vectorB[index];
    magnitudeA += vectorA[index] ** 2;
    magnitudeB += vectorB[index] ** 2;
  }

  const denominator = Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

for (const [groupName, sentences] of Object.entries(testGroups)) {
  console.log(`\n${"=".repeat(50)}`);
  console.log(groupName);
  console.log("=".repeat(50));

  const embeddings = await getEmbeddings(sentences);
  const comparisons = [
    [0, 1],
    [0, 2],
    [1, 2],
  ];

  console.log("\n相似度結果：");
  for (const [firstIndex, secondIndex] of comparisons) {
    const similarity = cosineSimilarity(
      embeddings[firstIndex],
      embeddings[secondIndex],
    );
    console.log(
      `${sentences[firstIndex]} vs ${sentences[secondIndex]}: ` +
        `${similarity.toFixed(4)}`,
    );
  }
}

console.log("\n實驗完成");
