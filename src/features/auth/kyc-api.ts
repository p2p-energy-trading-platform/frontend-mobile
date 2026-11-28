import { apiRequest } from '@/lib/api-client';

import type { PickedDocument } from './types';

export type KycState = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type KycUploadUrl = {
  uploadUrl: string;
  objectKey: string;
  expiresIn: number;
};

export type KycSubmitRequest = {
  fullName: string;
  /** YYYY-MM-DD */
  dateOfBirth: string;
  nicNumber: string;
  documentPath: string;
};

export type KycSubmission = {
  id: string;
  state: KycState;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
};

export class KycUploadError extends Error {
  constructor() {
    super('KYC document upload failed');
    this.name = 'KycUploadError';
  }
}

export function createKycUploadUrl(contentType: string, sizeBytes: number) {
  return apiRequest<KycUploadUrl>('/api/v1/kyc/upload-url', {
    method: 'POST',
    body: { contentType, sizeBytes },
  });
}

export async function readDocument(document: PickedDocument): Promise<Blob> {
  try {
    return await (await fetch(document.uri)).blob();
  } catch {
    throw new KycUploadError();
  }
}

// Presigned storage URL, not the gateway, so no auth header.
export async function uploadKycDocument(uploadUrl: string, file: Blob, contentType: string) {
  // Expo's fetch sends the Blob's own type as Content-Type, and a file read from a uri has none.
  // The URL is signed for this exact type, so a missing one fails with SignatureDoesNotMatch.
  const body = file.type === contentType ? file : file.slice(0, file.size, contentType);
  let response: Response;

  try {
    response = await fetch(uploadUrl, {
      method: 'PUT',
      body,
      headers: { 'Content-Type': contentType },
    });
  } catch {
    throw new KycUploadError();
  }

  if (!response.ok) throw new KycUploadError();
}

export function submitKyc(request: KycSubmitRequest) {
  return apiRequest<KycSubmission>('/api/v1/kyc', { method: 'POST', body: request });
}

export type KycNicOcrResult = {
  fullName: string;
  dateOfBirth: string;
  nicNumber: string;
};

export function extractKycNicOcr(objectKey: string) {
  return apiRequest<KycNicOcrResult>('/api/v1/kyc/extract-nic-ocr', {
    method: 'POST',
    body: { objectKey },
  });
}

export async function uploadKycFile(document: PickedDocument): Promise<string> {
  const file = await readDocument(document);
  const { uploadUrl, objectKey } = await createKycUploadUrl(
    document.mimeType,
    document.size || file.size,
  );

  await uploadKycDocument(uploadUrl, file, document.mimeType);

  return objectKey;
}

export async function submitKycWithDocument(
  details: Omit<KycSubmitRequest, 'documentPath'>,
  document: PickedDocument,
  objectKey?: string,
): Promise<KycSubmission> {
  const documentPath = objectKey ?? (await uploadKycFile(document));

  return submitKyc({ ...details, documentPath });
}
