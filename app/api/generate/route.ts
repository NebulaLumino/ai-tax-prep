import { NextRequest, NextResponse } from 'next/server';

let _clientPromise: Promise<any> | null = null;

async function getClient() {
  if (!_clientPromise) {
    _clientPromise = (async () => {
      const { default: OpenAI } = await import('openai');
      return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL: 'https://api.deepseek.com/v1',
      });
    })();
  }
  return _clientPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();
    const income = inputs?.income || '';
    const filingStatus = inputs?.filingStatus || '';
    const deductions = inputs?.deductions || '';
    const taxYear = inputs?.taxYear || '';

    const prompt = `You are an expert tax preparation assistant. Based on the following information, create a comprehensive tax return preparation checklist and identify deductions:

Income: ${income}
Filing Status: ${filingStatus}
Existing Deductions/Notes: ${deductions || 'Not specified'}
Tax Year: ${taxYear}

Provide:
1. A complete tax preparation checklist organized by category (Income, Deductions, Credits, Filing)
2. Standard vs itemized deduction recommendation with reasoning
3. All common and lesser-known deductions the user might qualify for
4. Tax credits to look into based on their situation
5. Industry-specific deductions
6. Common tax pitfalls and how to avoid them
7. Documents to gather before filing

Be thorough, specific, and use clear checkboxes.`;

    const client = await getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
    });
    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
