import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createModelPricingSchema } from '@/lib/validation/model-pricing';

export async function GET() {
  try {
    const result = await prisma.modelPricing.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ models: result });
  } catch (error) {
    console.error('Failed to list model pricing:', error);
    return NextResponse.json(
      { error: 'Failed to list model pricing' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createModelPricingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', message: parsed.error.message },
        { status: 400 }
      );
    }

    const created = await prisma.modelPricing.upsert({
      where: { modelId: parsed.data.modelId },
      create: {
        modelId: parsed.data.modelId,
        displayName: parsed.data.displayName,
        inputPricePer1k: parsed.data.inputPricePer1k.toFixed(6),
        outputPricePer1k: parsed.data.outputPricePer1k.toFixed(6),
        isActive: parsed.data.isActive,
      },
      update: {
        displayName: parsed.data.displayName,
        inputPricePer1k: parsed.data.inputPricePer1k.toFixed(6),
        outputPricePer1k: parsed.data.outputPricePer1k.toFixed(6),
        isActive: parsed.data.isActive,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Failed to create/update model pricing:', error);
    return NextResponse.json(
      { error: 'Failed to create/update model pricing' },
      { status: 500 }
    );
  }
}
