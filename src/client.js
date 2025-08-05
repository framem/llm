async function callStreamingAPI() {
    try {
        document.getElementById('output').textContent = "Loading"

        const response = await fetch('http://localhost:3000/api/generate-stream', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: document.getElementById("input").value
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        document.getElementById('output').textContent = ""

        // ReadableStream für Streaming-Response
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            // Chunk verarbeiten
            const chunk = decoder.decode(value);
            console.log('Neuer Chunk:', chunk);

            // DOM Update (z.B. Text anhängen)
            document.getElementById('output').textContent += chunk;
        }

    } catch (error) {
        console.error('Streaming-Fehler:', error);
    }
}

function callStreamingAPIWithSSE() {
    // Zuerst POST-Request senden (falls nötig)
    fetch('http://localhost:3000/api/sse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Erkläre mir TypeScript' })
    });

    // Dann EventSource für Streaming
    const eventSource = new EventSource('http://localhost:3000/api/sse');

    eventSource.onmessage = function(event) {
        const data = JSON.parse(event.data);

        if (data.done) {
            eventSource.close();
            console.log('Stream beendet');
            return;
        }

        if (data.error) {
            console.error('Fehler:', data.error);
            eventSource.close();
            return;
        }

        // Chunk verarbeiten
        console.log('Neuer Chunk:', data.chunk);
        document.getElementById('output').textContent += data.chunk;
    };

    eventSource.onerror = function(error) {
        console.error('SSE Fehler:', error);
        eventSource.close();
    };
}
