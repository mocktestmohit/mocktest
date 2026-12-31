import { NextRequest, NextResponse } from 'next/server';

interface ParsedCounts {
  qt: { correct: number; wrong: number };
  lr: { correct: number; wrong: number };
  lc: { correct: number; wrong: number };
  ga: { correct: number; wrong: number };
  ie: { correct: number; wrong: number };
}

function parseNtaHtml(html: string): { counts: ParsedCounts; totalParsed: number } {
  const counts: ParsedCounts = {
    qt: { correct: 0, wrong: 0 },
    lr: { correct: 0, wrong: 0 },
    lc: { correct: 0, wrong: 0 },
    ga: { correct: 0, wrong: 0 },
    ie: { correct: 0, wrong: 0 },
  };

  // Match NTA response sheet question blocks: Chosen Option vs Correct Option / rightAns
  const chosenMatches = [...html.matchAll(/Chosen\s*Option\s*[:\-]?\s*<[^>]*>\s*([A-D1-4]|--)/gi)];
  const correctMatches = [...html.matchAll(/(?:Correct\s*Option|Right\s*Answer)\s*[:\-]?\s*<[^>]*>\s*([A-D1-4])/gi)];

  const pairCount = Math.min(chosenMatches.length, correctMatches.length, 100);
  const sectionOrder: (keyof ParsedCounts)[] = ['qt', 'lr', 'lc', 'ga', 'ie'];

  for (let i = 0; i < pairCount; i++) {
    const chosen = chosenMatches[i][1].trim().toUpperCase();
    const correct = correctMatches[i][1].trim().toUpperCase();
    if (chosen === '--' || !chosen) continue;

    const secKey = sectionOrder[Math.min(4, Math.floor(i / 20))];
    if (chosen === correct) {
      counts[secKey].correct += 1;
    } else {
      counts[secKey].wrong += 1;
    }
  }

  return { counts, totalParsed: pairCount };
}

export async function POST(req: NextRequest) {
  try {
    const { url, html } = await req.json();
    let sourceHtml = typeof html === 'string' ? html : '';

    if (!sourceHtml && url) {
      const parsedUrl = new URL(String(url).trim());
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return NextResponse.json({ error: 'Invalid URL protocol' }, { status: 400 });
      }
      const res = await fetch(parsedUrl.toString(), {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: `Failed to fetch response sheet (HTTP ${res.status})` },
          { status: 400 }
        );
      }
      sourceHtml = await res.text();
    }

    if (!sourceHtml || sourceHtml.length < 50) {
      return NextResponse.json(
        { error: 'Please provide a valid Response Sheet URL or HTML source.' },
        { status: 400 }
      );
    }

    const { counts, totalParsed } = parseNtaHtml(sourceHtml);
    if (totalParsed === 0) {
      return NextResponse.json(
        {
          error:
            'Could not detect NTA Chosen/Correct option pairs in this HTML. Please use "Enter Marks Manually".',
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ ok: true, counts, totalParsed });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to parse response sheet';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
