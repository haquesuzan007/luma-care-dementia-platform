import QRCode from 'qrcode';
import { ParticipantProfile, PatientQrBadgeRecord } from '../types';

export async function downloadPermanentBadgePng(
  badge: PatientQrBadgeRecord,
  profile: ParticipantProfile
): Promise<void> {
  const width = 680;
  const height = 400;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm cream card base
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, width, height);

  // Outer teal frame
  ctx.strokeStyle = '#0F766E';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, width - 24, height - 24);

  // Top header bar
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(12, 12, width - 24, 72);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('LUMA CARE · PERMANENT PATIENT BADGE', 34, 54);

  // Patient details (Left column)
  ctx.fillStyle = '#78350F';
  ctx.font = 'bold 14px "DM Sans", sans-serif';
  ctx.fillText('LIFELONG PATIENT IDENTITY (NO PASSWORD NEEDED)', 34, 124);

  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${profile.displayName} ${profile.preferredHonorific}`.trim(), 34, 168);

  ctx.fillStyle = '#44403C';
  ctx.font = '18px "DM Sans", sans-serif';
  ctx.fillText(`Caregiver: ${profile.caregiverName} (${profile.caregiverRelationship})`, 34, 204);

  // Permanent Badge ID box
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(34, 228, 340, 56);
  ctx.strokeStyle = '#D6D3D1';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 228, 340, 56);

  ctx.fillStyle = '#57534E';
  ctx.font = 'bold 12px "DM Sans", sans-serif';
  ctx.fillText('PERMANENT BADGE ID', 48, 248);
  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 20px "IBM Plex Mono", monospace';
  ctx.fillText(badge.code, 48, 274);

  // Optional ABHA ID line
  ctx.fillStyle = '#57534E';
  ctx.font = '15px "IBM Plex Mono", monospace';
  const abhaLine = profile.abhaNumber || profile.abhaAddress
    ? `ABHA: ${profile.abhaNumber || '—'}${profile.abhaAddress ? ` · ${profile.abhaAddress}` : ''}`
    : 'ABHA ID: Optional (Not linked)';
  ctx.fillText(abhaLine.slice(0, 44), 34, 320);

  ctx.fillStyle = '#78716C';
  ctx.font = '13px "DM Sans", sans-serif';
  ctx.fillText('Hold this card up to any LUMA CARE tablet camera to begin.', 34, 356);

  // QR Code on Right
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, badge.qrPayload, {
    width: 220,
    margin: 2,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(412, 114, 232, 232);
  ctx.strokeStyle = '#D6D3D1';
  ctx.lineWidth = 2;
  ctx.strokeRect(412, 114, 232, 232);
  ctx.drawImage(qrCanvas, 418, 120, 220, 220);

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `luma_permanent_badge_${profile.displayName.toLowerCase().replace(/\s+/g, '_')}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
