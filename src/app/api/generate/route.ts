import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { product, audience, days } = await req.json();
    if (!product?.trim()) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert email marketing copywriter specializing in onboarding sequences. Write warm, helpful, conversion-focused emails that guide new users to their first "aha!" moment.`,
        },
        {
          role: "user",
          content: `Create a complete onboarding email sequence for new users of:

**Product:** ${product}
**Target Audience:** ${audience || "General consumers / users"}
**Sequence Length:** ${days || 5} days

Generate a ${days || 5}-email drip sequence. For each email provide:
- Email subject line (with variants)
- Preview/preheader text
- Body copy (150-200 words each)
- CTA (call-to-action)
- Timing (when to send)

## Email Sequence Structure:

### Day 1 — Welcome Email
[Subject] | [Preheader]
[Body copy — warm welcome, what to expect, first action to take]
CTA: [button copy]

### Day 2 — Getting Started
[Subject] | [Preheader]
[Body copy — step-by-step guide to core feature, tips and tricks]
CTA: [button copy]

### Day 3 — Feature Spotlight
[Subject] | [Preheader]
[Body copy — highlight a key feature and why it matters]
CTA: [button copy]

### Day 4 — Social Proof / Success Story
[Subject] | [Preheader]
[Body copy — customer success story, quick wins]
CTA: [button copy]

### Day 5 — Check-in / Support
[Subject] | [Preheader]
[Body copy — offer help, invite questions, build connection]
CTA: [button copy]

Make each email feel personal and human. Avoid corporate jargon. Each email should drive one clear action. Include subject line variants (2-3) for A/B testing.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.7,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Email generation failed." }, { status: 500 });
  }
}
