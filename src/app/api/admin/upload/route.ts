import { NextRequest, NextResponse } from 'next/server';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { getCurrentUser, hasPermission } from '@/lib/auth/session';

export const runtime = 'nodejs';

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_KINDS = ['products', 'categories', 'brands'] as const;
type UploadKind = (typeof ALLOWED_KINDS)[number];

const KIND_PERMISSIONS: Record<UploadKind, string[]> = {
  products: ['products.create', 'products.edit'],
  categories: ['categories.manage'],
  brands: ['categories.manage'],
};

function sanitizeFileName(name: string): string {
  const base = name.includes('.') ? name.split('.').slice(0, -1).join('.') : name;
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || 'image';
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !user.isStaff) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const kind = String(formData.get('kind') || '');
  if (!(ALLOWED_KINDS as readonly string[]).includes(kind)) {
    return NextResponse.json({ error: 'Invalid upload kind' }, { status: 400 });
  }
  const typedKind = kind as UploadKind;
  const allowed = KIND_PERMISSIONS[typedKind].some((p) => hasPermission(user, p));
  if (!allowed) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // File upload is local-only: Vercel's serverless filesystem is read-only
  // (only /tmp is writable), so writing under public/uploads can never
  // succeed on the live site. On live, images are added by URL instead.
  if (process.env.VERCEL) {
    return NextResponse.json(
      {
        error:
          'File upload is not available on the live site — please add the image by URL instead.',
      },
      { status: 400 }
    );
  }

  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
  }

  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    return NextResponse.json(
      { error: 'Only JPEG, PNG, WebP and GIF images are allowed' },
      { status: 400 }
    );
  }
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Image must be 5MB or smaller' }, { status: 400 });
  }

  const fileName = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}-${sanitizeFileName(file.name)}${ext}`;
  const dir = path.join(process.cwd(), 'public', 'uploads', typedKind);
  try {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, fileName), Buffer.from(await file.arrayBuffer()));
  } catch {
    return NextResponse.json(
      {
        error:
          'Could not save the uploaded image. Please try again or add the image by URL instead.',
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: `/uploads/${typedKind}/${fileName}` });
}
