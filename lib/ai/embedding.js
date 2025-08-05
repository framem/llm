import {embed, embedMany} from "ai";
import {cosineDistance, desc, gt, sql} from "drizzle-orm";
import {db} from "./../db/db.js";
import {createOllama} from "ollama-ai-provider";
import {embeddings} from "../db/schema/embeddings.js";


const MODEL_VERSION = "all-minilm"
const ollama = createOllama({
  baseURL: 'http://localhost:11434/api',
});

const embeddingModel = ollama.embedding(MODEL_VERSION)

const generateChunks = (input) => {
  return input
    .trim()
    .split(".")
    .filter((i) => i !== "");
};

export const generateEmbeddings = async (
  value,
) => {
  const chunks = generateChunks(value);
  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: chunks,
  });
  return embeddings.map((e, i) => ({ content: chunks[i], embedding: e }));
};

export const generateEmbedding = async (value) => {
  const input = value.replaceAll("\n", " ");
  const { embedding } = await embed({
    model: embeddingModel,
    value: input,
  });
  return embedding;
};

export const findRelevantContent = async (userQuery) => {
  const userQueryEmbedded = await generateEmbedding(userQuery);
  const similarity = sql`1 - (${cosineDistance(embeddings.embedding, userQueryEmbedded)})`;
  const similarGuides = await db
    .select({ name: embeddings.content, similarity })
    .from(embeddings)
    .where(gt(similarity, 0.3))
    .orderBy((t) => desc(t.similarity))
    .limit(4);
  return similarGuides;
};
