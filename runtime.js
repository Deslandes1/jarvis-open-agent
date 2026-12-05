// J.A.R.V.I.S Open Agent Runtime with Groq Integration
class JarvisAgent {
    constructor() {
        this.apiKey = null;
        this.isActive = false;
    }

    configureLLM(key) {
        this.apiKey = key;
        this.isActive = true;
        return { status: "success", message: "Groq LLM configured successfully." };
    }

    async interact(prompt, context = {}) {
        if (!this.isActive) {
            return { error: "LLM not configured. Please provide an API key." };
        }

        // If the user types 'demo', use the simulation
        if (this.apiKey.toLowerCase() === 'demo') {
            return {
                status: "success",
                agent: "J.A.R.V.I.S",
                response: `[DEMO MODE] I processed your request: "${prompt}". Configure a real Groq API key for actual AI responses.`,
                timestamp: new Date().toISOString()
            };
        }

        // REAL GROQ API CALL
        try {
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: "llama3-8b-8192", // You can change this to mixtral-8x7b-32768 or other Groq models
                    messages: [
                        { role: "system", content: "You are J.A.R.V.I.S, a highly advanced AI assistant built by Gesner Deslandes. You are helpful, concise, and professional." },
                        { role: "user", content: prompt }
                    ],
                    temperature: 0.5,
                    max_tokens: 1024
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || "Failed to connect to Groq API. Check your API key.");
            }

            const data = await response.json();
            
            return {
                status: "success",
                agent: "J.A.R.V.I.S",
                response: data.choices[0].message.content,
                timestamp: new Date().toISOString()
            };

        } catch (error) {
            console.error("Groq API Error:", error);
            return {
                status: "error",
                error: `Groq API Error: ${error.message}`
            };
        }
    }

    getManifest() {
        return fetch('./agent-manifest.json').then(res => res.json());
    }
}

window.JarvisAgent = JarvisAgent;
