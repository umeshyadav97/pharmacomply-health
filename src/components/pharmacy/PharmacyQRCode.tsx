"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, QrCode, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";

type PharmacyQRCodeProps = {
  slug: string;
  pharmacyName: string;
  publicBaseUrl: string;
  customDomain?: string;
  subdomain?: string;
  qrDarkColor?: string;
};

export function PharmacyQRCode({
  slug,
  pharmacyName,
  publicBaseUrl,
  customDomain,
  subdomain,
  qrDarkColor = "#075B46",
}: PharmacyQRCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [publicUrl, setPublicUrl] = useState<string>(
    customDomain ? `https://${customDomain}` : publicBaseUrl
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const resolvedUrl = customDomain
      ? `https://${customDomain}`
      : subdomain
        ? publicBaseUrl
        : typeof window !== "undefined" && window.location.origin
          ? `${window.location.origin}/${slug}`
          : publicBaseUrl;

    setPublicUrl(resolvedUrl);

    let active = true;
    // High-resolution PNG (960px) suitable for counter print displays
    QRCode.toDataURL(resolvedUrl, {
      width: 960,
      margin: 2,
      color: {
        dark: qrDarkColor,
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, [slug, publicBaseUrl, customDomain, subdomain, qrDarkColor]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${slug}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <section aria-label="Scan to Access Pharmacy Information" className="py-10 md:py-12 bg-white">
      <div className="page-container">
        <div className="overflow-hidden rounded-[26px] border border-primary/15 bg-gradient-to-br from-mint-surface via-white to-surface shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6 md:gap-8 p-5 sm:p-7 lg:p-9">
            {/* Copy column */}
            <div className="md:col-span-7 lg:col-span-8 min-w-0 text-center md:text-left">
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold text-primary mb-2">
                <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Mobile QR Access</span>
              </p>

              <h2 className="section-title font-bold text-ink">
                Scan to Access Pharmacy Information
              </h2>

              <p className="mt-2.5 max-w-xl mx-auto md:mx-0 text-[14.5px] sm:text-[15px] leading-relaxed text-muted">
                Scan the QR code using your smartphone camera to open this pharmacy&apos;s public
                information page.
              </p>

              {/* Resolved URL box */}
              <div className="mt-5 mx-auto md:mx-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl rounded-2xl border border-border bg-white p-2 pl-4 shadow-sm">
                <div className="flex items-center gap-2 min-w-0 flex-1 py-1 sm:py-0">
                  <ExternalLink className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span className="truncate text-[13px] font-medium text-ink">{publicUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-mint px-3.5 py-2 text-[12.5px] font-semibold text-primary-dark hover:bg-primary/15 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleDownload}
                  disabled={!qrDataUrl}
                  fullWidthOnMobile
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download QR Code</span>
                </Button>
                <span className="text-[12px] text-muted">High-resolution print-ready PNG</span>
              </div>
            </div>

            {/* QR column */}
            <div className="md:col-span-5 lg:col-span-4 flex flex-col items-center">
              <div className="rounded-[22px] border border-primary/15 bg-white p-4 shadow-[0_14px_34px_-18px_rgba(7,91,70,0.28)]">
                <div className="flex h-40 w-40 sm:h-44 sm:w-44 items-center justify-center rounded-xl bg-surface overflow-hidden">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={`QR code linking to ${pharmacyName}`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-primary p-4 text-center">
                      <QrCode className="h-12 w-12 mb-1.5" aria-hidden="true" />
                      <span className="text-[11px] font-medium">Generating QR…</span>
                    </div>
                  )}
                </div>
                <p className="mt-2.5 text-center text-[12.5px] font-bold text-ink wrap-anywhere max-w-[180px] mx-auto">
                  {pharmacyName}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
