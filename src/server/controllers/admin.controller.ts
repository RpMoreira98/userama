import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { IMAGES_BUCKET, supabase } from '../lib/supabase.ts';
import { authService } from '../services/auth.service.ts';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES: Record<
  string,
  { ext: string; magicCheck: (buf: Buffer) => boolean }
> = {
  'image/jpeg': {
    ext: '.jpg',
    magicCheck: (buf) =>
      buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  'image/png': {
    ext: '.png',
    magicCheck: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47,
  },
  'image/webp': {
    ext: '.webp',
    magicCheck: (buf) =>
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP',
  },
};

export async function getAdminStatus(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = await authService.getStatus();
    res.json({ data: status });
  } catch (error) {
    next(error);
  }
}

export async function setupAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';
    const token = await authService.setupPassword(password);
    res.status(201).json({ data: { token } });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
      return;
    }
    next(error);
  }
}

export async function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';
    const token = await authService.login(password);
    if (!token) {
      res.status(401).json({ error: 'Senha incorreta.' });
      return;
    }
    res.json({ data: { token } });
  } catch (error) {
    next(error);
  }
}

export async function uploadProductImage(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const mimeType =
      typeof req.body?.mimeType === 'string'
        ? req.body.mimeType.trim().toLowerCase()
        : '';
    const rawData = typeof req.body?.data === 'string' ? req.body.data.trim() : '';

    const typeRule = ALLOWED_IMAGE_TYPES[mimeType];
    if (!typeRule) {
      res.status(400).json({
        error: 'Formato não suportado. Envie imagens JPG, PNG ou WebP.',
      });
      return;
    }

    const base64Payload = rawData.includes(',')
      ? (rawData.split(',')[1] ?? '')
      : rawData;

    if (!base64Payload) {
      res.status(400).json({ error: 'Arquivo de imagem vazio.' });
      return;
    }

    const buffer = Buffer.from(base64Payload, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({
        error: 'A imagem deve ter no máximo 5 MB.',
      });
      return;
    }

    if (!typeRule.magicCheck(buffer)) {
      res.status(400).json({
        error:
          'O conteúdo do arquivo não corresponde ao formato de imagem informado.',
      });
      return;
    }

    const filename = `usr-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${typeRule.ext}`;

    const { error: uploadError } = await supabase.storage
      .from(IMAGES_BUCKET)
      .upload(filename, buffer, {
        contentType: mimeType,
        upsert: false,
        cacheControl: '31536000',
      });

    if (uploadError) {
      throw new Error(`Falha ao enviar imagem para o Storage: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from(IMAGES_BUCKET)
      .getPublicUrl(filename);

    res.status(201).json({
      data: {
        url: publicUrlData.publicUrl,
      },
    });
  } catch (error) {
    next(error);
  }
}
