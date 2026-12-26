import { CreateMLCEngine } from "@mlc-ai/web-llm";
import { generate } from "../router";

export async function generateEssay(content: string){

const engine = await CreateMLCEngine("SmolLM2-135M-Instruct-q0f16-MLC") // test model
    if (!content.trim()) return;

    const response = await engine.chat.completions.create({
        messages: [{role: "user", content}]
    })

    return response.choices[0].message.content;
}