import { NextResponse } from "next/server";
import { translate, remoteTranslate } from "@/lib/translate/engine";

export const runtime = "nodejs";

/**
 * Translation endpoint.
 *
 * Order of preference: configured neural MT (Bhashini / IndicTrans2) first,
 * then the offline lexicon. The client also runs the lexicon locally, so a
 * failure here degrades to a slightly less capable result rather than an error
 * screen — which is the behaviour a school with 2G actually needs.
 */
export async function POST(req: Request) {
  let body: { text?: string; from?: string; to?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const text = (body.text ?? "").slice(0, 2000);
  const from = body.from ?? "hi";
  const to = body.to ?? "sat";

  if (!text.trim()) {
    return NextResponse.json({ error: "`text` is required." }, { status: 400 });
  }

  const remote = await remoteTranslate(text, from, to);
  if (remote) return NextResponse.json(remote);

  return NextResponse.json(translate(text, from, to));
}
