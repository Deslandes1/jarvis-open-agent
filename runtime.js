// J.A.R.V.I.S Open Agent Runtime with Auto-Detect Groq Integration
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
            // 1. Fetch available models from Groq to prevent "decommissioned" errors
            const modelsResponse = await fetch("https://api.groq.com/openai/v1/models", {
                method: "GET",
                headers: { "Authorization": `Bearer ${this.apiKey}` }
            });

            if (!modelsResponse.ok) {
                throw new Error("Invalid API Key or failed to connect to Groq.");
            }

            const modelsData = await modelsResponse.json();
            const availableModels = modelsData.data.map(m => m.id);
            
            // 2. Pick a preferred model from the available list
            // We try the newest fast models first, then fallback to any available model
            const preferredModels = [
                "openai/gpt-oss-20b",
                "openai/gpt-oss-120b",
                "qwen/qwen3.6-27b",
                "llama-3.3-70b-versatile",
                "llama-3.1-8b-instant"
            ];
            
            const modelToUse = preferredModels.find(m => availableModels.includes(m)) || availableModels[0];
            
            if (!modelToUse) {
                throw new Error("No available models found on your Groq account.");
            }

            // 3. Make the chat completion request using the dynamic model
            const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: modelToUse,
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
                throw new Error(errorData.error?.message || "Failed to generate a response.");
            }

            const data = await response.json();
            
            return {
                status: "success",
                agent: "J.A.R.V.I.S",
                model_used: modelToUse, // Helpful for debugging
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
