import axios from "axios";
import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const webSearchTool = tool(
    async ({ query, topic }) => {

        const apiKey = process.env.TAVILY_API_KEY;

        if (!apiKey) {
            return JSON.stringify({
                success: false,
                error: "Web search API key is not configured."
            });
        }

        try {

            console.log("AI Tool: web_search", query);

            const { data } = await axios.post(
                "https://api.tavily.com/search",
                {
                    query,
                    topic,
                    search_depth: "basic",
                    max_results: 5,
                    chunks_per_source: 2,
                    include_answer: false,
                    include_raw_content: false,
                    include_published_date: true
                },
                {
                    headers: {
                        Authorization: `Bearer ${apiKey}`,
                        "Content-Type": "application/json"
                    },
                    timeout: 20000
                }
            );

            const results = (data.results || []).map(item => ({
                title: item.title,
                url: item.url,
                published_date: item.published_date || null,
                content: String(item.content || "").slice(0, 1400)
            }));

            return JSON.stringify({
                success: true,
                query,
                results,
                usage: data.usage
            });

        } catch (error) {

            console.error(
                "Tavily Search Error:",
                error.response?.data || error.message
            );

            return JSON.stringify({
                success: false,
                error: "Live web search is currently unavailable. Do not invent current information."
            });
        }
    },
    {
        name: "web_search",

        description: `
Search the live internet for information.

USE THIS TOOL WHEN:
1. The user asks for latest or current information.
2. The user asks about today's news or recent events.
3. The user asks about current software versions, pricing or releases.
4. The answer requires updated information that may have changed.
5. The user explicitly requests an internet search.

Do not use this for ordinary stable knowledge.

Make one search query per user request.
Use topic="news" for current news and topic="general" for
other searches.

Return the search results and their original source URLs.
        `,

        schema: z.object({
            query: z.string().min(3).max(400),

            topic: z.enum([
                "general",
                "news"
            ]).default("general")
        })
    }
);
