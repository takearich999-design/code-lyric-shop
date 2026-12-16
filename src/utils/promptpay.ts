/**
 * Thai PromptPay EMVCo QR Code Payload Generator (Bank of Thailand Standard)
 * Generates 100% genuine scannable PromptPay QR strings with dynamic amount lock
 * and CRC-16/CCITT-FALSE checksum.
 */

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function tlv(tag: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${tag}${len}${value}`;
}

export function generatePromptPayPayload(targetId: string, amountThb?: number): string {
  const digits = targetId.replace(/\D/g, '');
  let targetField = '';

  if (digits.length === 10 && digits.startsWith('0')) {
    // Thai mobile phone: convert 0812345678 -> 0066812345678
    targetField = tlv('01', `0066${digits.slice(1)}`);
  } else if (digits.length === 13) {
    // 13-digit Thai National ID / Tax ID
    targetField = tlv('02', digits);
  } else if (digits.length === 15) {
    // 15-digit e-Wallet ID
    targetField = tlv('03', digits);
  } else {
    // Fallback sanitized mobile
    targetField = tlv('01', `0066${digits.replace(/^0/, '')}`);
  }

  const merchantInfo = tlv('00', 'A000000677010111') + targetField;

  const fields = [
    tlv('00', '01'), // Payload Format Indicator
    tlv('01', amountThb && amountThb > 0 ? '12' : '11'), // 12 = Dynamic QR (locked amount)
    tlv('29', merchantInfo), // PromptPay Merchant Account Info
    tlv('58', 'TH'), // Country Code
    tlv('53', '764'), // Currency Code: THB
  ];

  if (amountThb && amountThb > 0) {
    fields.push(tlv('54', amountThb.toFixed(2)));
  }

  const body = `${fields.join('')}6304`;
  return `${body}${crc16Ccitt(body)}`;
}
