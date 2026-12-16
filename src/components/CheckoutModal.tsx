import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  X,
  Copy,
  Check,
  Download,
  Upload,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CreditCard,
} from 'lucide-react';
import { STORE_CONFIG, type Product } from '../config/store';
import { generatePromptPayPayload } from '../utils/promptpay';

interface CheckoutModalProps {
  product: Product | null;
  lang: 'th' | 'en';
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ product, lang, onClose }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [buyerContact, setBuyerContact] = useState('');
  const [slipFileName, setSlipFileName] = useState<string>('');
  const [slipPreviewUrl, setSlipPreviewUrl] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);

  const orderRef = useMemo(() => {
    if (!product) return '';
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `CL-${product.id.slice(0, 3).toUpperCase()}-${rand}`;
  }, [product]);

  useEffect(() => {
    if (!product) return;
    setSubmitted(false);
    setSlipFileName('');
    setSlipPreviewUrl('');
    const payload = generatePromptPayPayload(STORE_CONFIG.promptPayId, product.price);
    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [product]);

  if (!product) return null;

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSlipUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlipFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSlipPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const orderSummaryText =
    lang === 'th'
      ? `แจ้งโอนเงินสั่งซื้อสกิล ${product.name.th}\nรหัสคำสั่งซื้อ: ${orderRef}\nยอดโอน: ${product.price} บาท\nช่องทางรับไฟล์: ${buyerContact || 'ทางแชตนี้'}`
      : `Payment Confirmation: ${product.name.en}\nOrder Ref: ${orderRef}\nAmount: ${product.price} THB\nDelivery Contact: ${buyerContact || 'This chat'}`;

  const lineShareUrl = `${STORE_CONFIG.lineOaUrl}?text=${encodeURIComponent(orderSummaryText)}`;

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `promptpay-${product.slug}-${product.price}thb.png`;
    link.click();
  };

  const handleSubmitConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      id="checkout-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'th' ? 'ชำระเงินด้วย PromptPay QR' : 'Pay with Thai PromptPay QR'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'th'
                ? `รหัสคำสั่งซื้อ ${orderRef} · จ่ายครั้งเดียวใช้ได้ตลอด ไม่มีลายน้ำ`
                : `Order ${orderRef} · One-time payment, lifetime access`}
            </p>
          </div>
          <button
            id="checkout-modal-close"
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close checkout"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {STORE_CONFIG.isPlaceholderPayment && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {lang === 'th'
                  ? 'โหมดตัวอย่างเจ้าของร้าน: แก้เบอร์ PromptPay และ LINE OA ของคุณได้ที่ไฟล์ src/config/store.ts เพื่อรับเงินเข้าบัญชีจริงทันที'
                  : 'Store owner setup note: Replace PromptPay ID & LINE OA in src/config/store.ts to receive live payments.'}
              </span>
            </div>
          )}

          {/* Product summary */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {product.name[lang]}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {product.zipFileName} · 5 Languages Ready
              </div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {product.price} {lang === 'th' ? 'บาท' : 'THB'}
              </div>
              {product.compareAtPrice && (
                <div className="text-xs text-emerald-600 dark:text-emerald-400">
                  {lang === 'th'
                    ? `ประหยัด ${product.compareAtPrice - product.price} บาท`
                    : `Save ฿${product.compareAtPrice - product.price}`}
                </div>
              )}
            </div>
          </div>

          {/* Optional Stripe Express Checkout (PromptPay · Card · Apple Pay · Google Pay) */}
          {product.stripePaymentLink && (
            <div className="mt-4">
              <a
                href={product.stripePaymentLink}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                <CreditCard className="h-4 w-4" />
                {lang === 'th'
                  ? `ชำระผ่าน Stripe (PromptPay · บัตร · Apple Pay · Google Pay) · ${product.price}฿`
                  : `Pay via Stripe (PromptPay · Card · Apple Pay · Google Pay) · ฿${product.price}`}
                <ExternalLink className="h-3.5 w-3.5 opacity-75" />
              </a>
              <div className="my-3 flex items-center gap-3 text-[11px] text-slate-400">
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                <span>{lang === 'th' ? 'หรือสแกน PromptPay QR โดยตรง (ไม่มีค่าธรรมเนียม)' : 'or scan direct PromptPay QR'}</span>
                <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          )}

          {!submitted ? (
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              {/* Left: Dynamic PromptPay QR */}
              <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-950/60">
                <div className="mb-2.5 w-full rounded-lg bg-[#113566] py-1.5 text-xs font-bold tracking-wide text-white">
                  THAI QR PAYMENT · PROMPTPAY
                </div>
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`PromptPay QR ${product.price} THB`}
                    className="h-48 w-48 rounded-lg border border-slate-100 bg-white p-1"
                  />
                ) : (
                  <div className="flex h-48 w-48 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                    Generating QR...
                  </div>
                )}

                <div className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'th' ? `ยอดโอนพอดี ${product.price}.00 บาท` : `Exact Amount: ฿${product.price}.00`}
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {STORE_CONFIG.accountName}
                </div>

                <div className="mt-3 flex w-full gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {lang === 'th' ? 'บันทึก QR' : 'Save QR'}
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText(STORE_CONFIG.promptPayId, 'pp')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {copiedKey === 'pp' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === 'pp'
                      ? lang === 'th'
                        ? 'คัดลอกแล้ว'
                        : 'Copied'
                      : STORE_CONFIG.promptPayDisplay}
                  </button>
                </div>
              </div>

              {/* Right: Step 2 Slip & Instant Delivery */}
              <form onSubmit={handleSubmitConfirm} className="flex flex-col justify-between gap-3">
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="buyer-contact"
                      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'th' ? 'อีเมล หรือ LINE ID สำหรับรับลิงก์ไฟล์' : 'Email or LINE ID for delivery'}
                    </label>
                    <input
                      id="buyer-contact"
                      type="text"
                      required
                      value={buyerContact}
                      onChange={(e) => setBuyerContact(e.target.value)}
                      placeholder={lang === 'th' ? 'เช่น name@gmail.com หรือ @lineid' : 'name@gmail.com or @lineid'}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="slip-upload"
                      className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {lang === 'th' ? 'แนบสลิปโอนเงิน (รูปภาพ)' : 'Upload payment slip (image)'}
                    </label>
                    <label
                      htmlFor="slip-upload"
                      className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center transition hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-700 dark:bg-slate-800/50"
                    >
                      {slipPreviewUrl ? (
                        <div className="flex items-center gap-2.5">
                          <img
                            src={slipPreviewUrl}
                            alt="Slip preview"
                            className="h-12 w-12 rounded-md object-cover"
                          />
                          <div className="text-left">
                            <div className="max-w-[150px] truncate text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              {slipFileName}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {lang === 'th' ? 'คลิกเพื่อเปลี่ยนรูป' : 'Click to change'}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className="h-5 w-5 text-slate-400" />
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                            {lang === 'th' ? 'แตะเพื่ออัปโหลดสลิป' : 'Tap to upload transfer slip'}
                          </span>
                        </>
                      )}
                      <input
                        id="slip-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleSlipUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <button
                    id="checkout-confirm-btn"
                    type="submit"
                    className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.99]"
                  >
                    {lang === 'th' ? `ยืนยันการโอน · ${product.price} บาท` : `Confirm Transfer · ฿${product.price}`}
                  </button>

                  <a
                    href={lineShareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#06C755] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#05b34c]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {lang === 'th'
                      ? `ส่งสลิปทาง LINE (${STORE_CONFIG.lineOaId})`
                      : `Send Slip via LINE (${STORE_CONFIG.lineOaId})`}
                  </a>
                </div>
              </form>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 text-center dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <h4 className="mt-2.5 text-base font-bold text-slate-900 dark:text-white">
                {lang === 'th' ? 'บันทึกข้อมูลแจ้งโอนเรียบร้อย!' : 'Transfer Details Ready!'}
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {lang === 'th'
                  ? `กดส่งรหัสคำสั่งซื้อ ${orderRef} พร้อมสลิปไปที่ LINE ${STORE_CONFIG.lineOaId} เพื่อรับไฟล์ ${product.zipFileName} ทันที`
                  : `Send order ${orderRef} & your slip to LINE ${STORE_CONFIG.lineOaId} to receive ${product.zipFileName} right away.`}
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <a
                  href={lineShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#06C755] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#05b34c]"
                >
                  <ExternalLink className="h-4 w-4" />
                  {lang === 'th' ? 'เปิด LINE ส่งสลิปรับไฟล์' : 'Open LINE to Receive Pack'}
                </a>
                <button
                  type="button"
                  onClick={() => copyText(orderSummaryText, 'summary')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {copiedKey === 'summary' ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copiedKey === 'summary'
                    ? lang === 'th'
                      ? 'คัดลอกข้อความแล้ว'
                      : 'Copied Summary'
                    : lang === 'th'
                      ? 'คัดลอกรายละเอียดออเดอร์'
                      : 'Copy Order Summary'}
                </button>
              </div>
            </div>
          )}

          {/* Security footer note */}
          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {lang === 'th'
                ? 'PromptPay มาตรฐานธนาคารแห่งประเทศไทย · ไม่มีค่าธรรมเนียมแฝง · รับประกันไฟล์ใช้งานได้จริง'
                : 'Bank of Thailand EMVCo PromptPay QR · Zero hidden fees · Verified working skill pack'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
