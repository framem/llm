import express from 'express';
import {generateText, streamText} from 'ai';
import {createOllama} from "ollama-ai-provider";
import cors from 'cors';


const app = express();

app.use(express.json());

const MODEL_VERSION = "llama3.2"

const ollama = createOllama({
    baseURL: 'http://localhost:11434/api',
});

// CORS für alle Routen aktivieren
app.use(cors());

// Oder mit spezifischen Optionen
app.use(cors({
    origin: '*',  // Alle Origins erlauben
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));


app.post('/api/generate', async (req, res) => {
    try {
        const { message } = req.body;
        console.log("Prompt:", message)

        const result = await generateText({
            model: ollama(MODEL_VERSION),
            maxSteps: 5,
            prompt: message
        });

        res.json({
            success: true,
            text: result.text
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: JSON.stringify(error)
        });
    }
});

// Streaming Response (Echtzeit)
app.post('/api/generate-stream', async (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/plain',
        'Transfer-Encoding': 'chunked'
    });


    const { message } = req.body;
    console.log("Prompt:", message)

    const result = streamText({
        model: ollama(MODEL_VERSION),
        maxSteps: 5,
        prompt: message
    });

    for await (const chunk of result.textStream) {
        res.write(chunk);
    }
    res.end();
});

app.post('/api/sse', async (req, res) => {
    const { message } = req.body;
    console.log("Prompt:", message)

    // SSE Headers setzen
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
    });

    try {
        const result = streamText({
            model: ollama(MODEL_VERSION),
            maxSteps: 5,
            prompt: message
        });

        for await (const chunk of result.textStream) {
            // SSE Format
            res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
        }

        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();

    } catch (error) {
        res.write(`data: ${JSON.stringify({ error: error })}\n\n`);
        res.end();
    }
});



const port = 3000;

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})