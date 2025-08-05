import {insertResourceSchema, resources,} from "../db/schema/resources.js";
import {generateEmbedding} from "../ai/embedding.js";
import {db} from "../db/db.js";
import {embeddings as embeddingsTable} from "../db/schema/embeddings.js";

export const createResource = async (input) => {
  try {
    const { content } = insertResourceSchema.parse(input);

    console.log("a")
    const [resource] = await db
      .insert(resources)
      .values({ content })
      .returning();

    console.log("b", resource)
    const embedding = await generateEmbedding(content);
    console.log("c", embedding)
    await db.insert(embeddingsTable).values({
      resourceId: resource.id,
      content,
      embedding,
    })

    console.log("d")
    // const embeddings = await generateEmbeddings(content);
    // await db.insert(embeddingsTable).values(
    //   embeddings.map((embedding) => ({
    //     resourceId: resource.id,
    //     ...embedding,
    //   })),
    // );
    return "Resource successfully created and embedded.";
  } catch (error) {
    return error instanceof Error && error.message.length > 0
      ? error.message
      : "Error, please try again.";
  }
};