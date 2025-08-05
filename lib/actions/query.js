import {createOllama} from 'ollama-ai-provider';
import {generateText, tool} from "ai"
import {z} from 'zod';
import {findRelevantContent} from "../ai/embedding.js";
import {createResource} from "./resources.js";

const MODEL_VERSION = "llama3.1"

const ollama = createOllama({
    baseURL: 'http://localhost:11434/api',
});

// const embeddingModel = ollama.embedding(MODEL_VERSION)


// const { text } = await generateText({
//     model: ollama(MODEL_VERSION),
//     maxSteps: 5, // allow up to 5 steps
//     prompt: "What is my favorite color?",
//     // system: `You are a helpful assistant. Check your knowledge base before answering any questions.
//     // Only respond to questions using information from tool calls.
//     // if no relevant information is found in the tool calls, respond, "Sorry, I don't know."`,
//     tools: {
//         // addResource: tool({
//         //     description: `add a resource to your knowledge base.
//         //   If the user provides a random piece of knowledge unprompted, use this tool without asking for confirmation.`,
//         //     parameters: z.object({
//         //         content: z
//         //             .string()
//         //             .describe('the content or resource to add to the knowledge base'),
//         //     }),
//         //     execute: async ({ content }) => createResource({ content }),
//         // }),
//         getInformation: tool({
//             description: `get information from your knowledge base to answer questions.`,
//             parameters: z.object({
//                 question: z.string().describe('the users question'),
//             }),
//             execute: async ({ question }) => findRelevantContent(question),
//         }),
//     },
// })

// https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings

const {text} = await generateText({
    model: ollama(MODEL_VERSION),
    maxSteps: 5, // allow up to 5 steps

    tools: {
        addResource: tool({
            description: `add a resource to your knowledge base.
          If the user provides a random piece of knowledge unprompted, use this tool without asking for confirmation.`,
            parameters: z.object({
                content: z
                    .string()
                    .describe('the content or resource to add to the knowledge base'),
            }),
            execute: async ({ content }) => createResource({ content }),
        }),
        getInformation: tool({
            description: 'get information from your knowledge base to answer questions.',
            parameters: z.object({
                question: z.string().describe('the users question'),
            }),
            execute: async ({ question }) => findRelevantContent(question),
        }),
    },
    prompt: 'What is my favorit color?',
});

console.log(text);