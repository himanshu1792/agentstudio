import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Seed default model pricing. Prices are stored per 1k tokens.
const DEFAULT_MODELS: Array<{
  modelId: string;
  displayName: string;
  inputPricePer1k: number;
  outputPricePer1k: number;
}> = [
  { modelId: 'gpt-4o', displayName: 'GPT-4o', inputPricePer1k: 0.0025, outputPricePer1k: 0.01 },
  { modelId: 'gpt-4o-mini', displayName: 'GPT-4o mini', inputPricePer1k: 0.00015, outputPricePer1k: 0.0006 },
  { modelId: 'claude-3-5-sonnet', displayName: 'Claude 3.5 Sonnet', inputPricePer1k: 0.003, outputPricePer1k: 0.015 },
  { modelId: 'claude-3-haiku', displayName: 'Claude 3 Haiku', inputPricePer1k: 0.00025, outputPricePer1k: 0.00125 },
  { modelId: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', inputPricePer1k: 0.00125, outputPricePer1k: 0.005 },
  { modelId: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', inputPricePer1k: 0.000075, outputPricePer1k: 0.0003 },
];

export async function POST() {
  try {
    const results = await Promise.all(
      DEFAULT_MODELS.map((m) =>
        prisma.modelPricing.upsert({
          where: { modelId: m.modelId },
          create: {
            modelId: m.modelId,
            displayName: m.displayName,
            inputPricePer1k: m.inputPricePer1k.toFixed(6),
            outputPricePer1k: m.outputPricePer1k.toFixed(6),
            isActive: true,
          },
          update: {
            displayName: m.displayName,
            inputPricePer1k: m.inputPricePer1k.toFixed(6),
            outputPricePer1k: m.outputPricePer1k.toFixed(6),
            isActive: true,
            updatedAt: new Date(),
          },
        })
      )
    );
    return NextResponse.json({ seeded: results.length, models: results });
  } catch (error) {
    console.error('Failed to seed model pricing:', error);
    return NextResponse.json({ error: 'Failed to seed model pricing' }, { status: 500 });
  }
}
