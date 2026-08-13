import { QdrantClient } from "@qdrant/js-client-rest";
import { QDRANT_URL, QDRANT_API_KEY } from "../config.js";
import { client } from "./openai.js";

export const qdrant = new QdrantClient({
  url: QDRANT_URL,
  ...(QDRANT_API_KEY && { apiKey: QDRANT_API_KEY }),
  checkCompatibility: false,
});

export const NETFLIX_COLLECTION = "lang";
export const EMBEDDING_DIM = 1536;
export const EMBEDDING_MODEL = "text-embedding-3-small";

export async function embed(text) {
  const res = await client.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
  });
  return res.data[0].embedding;
}

export async function searchNetflix(query, limit = 5) {
  const vector = await embed(query);

  const results = await qdrant.search(
    NETFLIX_COLLECTION, {
    vector,
    limit,
    with_payload: true,
  });
//console.log("Qdrant 原始回傳：", JSON.stringify(results, null, 2));
  return results.map((r) => ({
    score: r.score,
    Name: r.payload.Name,
    Main_Usage: r.payload.Main_Usage,
    Difficulty: r.payload.Difficulty,
    Pros: r.payload.Pros,
    Cons: r.payload.Cons,
  }));
}
