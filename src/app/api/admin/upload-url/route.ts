import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { getSupabaseServiceClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    await requireAdmin(['SUPER_ADMIN', 'CONTENT_EDITOR'], {
      throwOnUnauthorized: true,
    });

    const { mockTestId, kind, fileName } = await req.json();
    if (!mockTestId || !kind || !fileName) {
      return NextResponse.json(
        { error: 'mockTestId, kind, and fileName are required' },
        { status: 400 }
      );
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${mockTestId}/${kind}-${Date.now()}-${safeName}`;

    const service = getSupabaseServiceClient();
    const { data, error } = await service.storage
      .from('admin-pdfs')
      .createSignedUploadUrl(path);

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? 'Failed to create signed upload URL' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      path,
      signedUrl: data.signedUrl,
      token: data.token,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    const status = msg === 'FORBIDDEN' ? 403 : 401;
    return NextResponse.json({ error: msg }, { status });
  }
}
