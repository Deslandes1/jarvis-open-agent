async interact(prompt, context = {}) {
    if (!this.isActive) {
        return { error: "LLM not configured. Please provide an API key." };
    }

    if (this.apiKey.toLowerCase() === 'demo') {
        return {
            status: "success",
            agent: "J.A.R.V.I.S",
            response: `[DEMO MODE] I processed your request: "${prompt}". Configure a real Groq API key for actual AI responses.`,
            timestamp: new Date().toISOString()
        };
    }

    try {
        // 1. Fetch available models from Groq
        const modelsResponse = await fetch("https://api.groq.com/openai/v1/models", {
            headers: { "Authorization": `Bearer ${this.apiKey}` }
        });
        
        if (!modelsResponse.ok) {
            throw new Error("Failed to fetch available models. Check your API key.");
        }
        
        const modelsData = await modelsResponse.json();
        const availableModels = modelsData.data.map(m => m.id);
        
        // 2. Pick a preferred model from the available list
        const preferredModels = [
            "openai/gpt-oss-20b",
            "openai/gpt-oss-120b",
            "qwen/qwen3.6-27b",
            "llama-3.3-70b-versatile"
        ];
        
        const modelToUse = preferredModels.find(m => availableModels.includes(m)) || availableModels[0];
        
        if (!modelToUse) {
            throw new Error("No available models found on your Groq account.");
        }

        // 3. Make the chat completion request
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
            throw new Error(errorData.error?.message || "Failed to connect to Groq API.");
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
