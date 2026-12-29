import { generateEssay } from './generators/generateEssay.js';

export type GenerationType = 'presentation' | 'essay' | 'table';

export async function generate(type: GenerationType, content: string): Promise<string> {
  const instructions: Record<GenerationType, string> = {
    essay: 'Write a clear, concise essay that summarizes the source material. Use headings where helpful.',
    presentation: 'Create a presentation outline. Organize the response into numbered slides with a title and concise bullet points for each slide.',
    table: 'Organize the key information from the source material into a Markdown table. Include clear column headers.',
  };

  return generateEssay(`${instructions[type]}\n\n${content}`);
}
