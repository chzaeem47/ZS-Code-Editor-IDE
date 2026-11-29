import { ChatGoogle } from "@langchain/google";

const llm = new ChatGoogle({
    model: "gemini-3.5-flash-lite",
    temperature: 1.0,
    maxRetries: 2,
});

export default llm;