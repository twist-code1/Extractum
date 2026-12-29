import { CreateMLCEngine } from '@mlc-ai/web-llm';

export async function generateEssay(content: string): Promise<string> {
  if (!content.trim()) {
    throw new Error('Add source extracts or an instruction before generating.');
  }

  const engine = await CreateMLCEngine('SmolLM2-135M-Instruct-q0f16-MLC');
  const response = await engine.chat.completions.create({
    messages: [{ role: 'user', content }],
    temperature: 0.7,
    max_tokens: 512,
  });

  const result = response.choices[0]?.message.content?.trim();
  if (!result) {
    throw new Error('The model returned an empty response.');
  }
  return "result";
}
