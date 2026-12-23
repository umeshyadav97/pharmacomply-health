"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, QrCode, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";

type PharmacyQRCodeProps = {
  slug: string;
  pharmacyName: string;
  shortName?: string;
  publicBaseUrl: string;
  qrDarkColor?: string;
};

export function PharmacyQRCode({
  slug,
  pharmacyName,
  shortName,
  publicBaseUrl,
  qrDarkColor = "#075B46",
}: PharmacyQRCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [publicUrl, setPublicUrl] = useState<string>(publicBaseUrl);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const resolvedUrl =
      typeof window !== "undefined" && window.location.origin
        ? `${window.location.origin}/p/${slug}`
        : publicBaseUrl;

    setPublicUrl(resolvedUrl);

    let active = true;
    QRCode.toDataURL(resolvedUrl, {
      width: 520,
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
  }, [slug, publicBaseUrl, qrDarkColor]);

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
    link.download = `${slug}-pharmacomply-qr.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <section aria-label="QR code access" className="pb-[var(--section-space)] bg-white">
      <div className="page-container">
        <div className="overflow-hidden rounded-[28px] border border-primary/15 bg-gradient-to-br from-mint-surface via-white to-surface shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 p-6 sm:p-8 lg:p-11">
            {/* Text column */}
            <div className="md:col-span-7 lg:col-span-8 min-w-0 text-center md:text-left">
              <p className="inline-flex items-center gap-2 text-[11.5px] font-bold uppercase tracking-[0.14em] text-primary mb-2.5">
                <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Quick Mobile Access</span>
              </p>

              <h2 className="section-title font-bold text-ink">
                Access Pharmacy Information Easily
              </h2>

              <p className="mt-3 max-w-xl mx-auto md:mx-0 text-[14.5px] sm:text-[15px] leading-relaxed text-muted">
                Scan this QR code with any smartphone camera to open{" "}
                <strong className="font-semibold text-ink">{pharmacyName}</strong>&apos;s public
                information page—ideal for counter displays and quick reference.
              </p>

              {/* Public URL box */}
              <div className="mt-5 mx-auto md:mx-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl rounded-2xl border border-border bg-white p-2 pl-4 shadow-sm">
                <div className="flex items-center gap-2 min-w-0 flex-1 py-1.5 sm:py-0">
                  <ExternalLink
                    className="h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="truncate text-[13px] font-medium text-ink">{publicUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-mint px-3.5 py-2 text-[12.5px] font-semibold text-primary-dark hover:bg-primary/15 transition-colors cursor-pointer"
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

              <div className="mt-5 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3">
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
                <span className="text-[12px] text-muted">
                  Print-ready PNG · Points to this pharmacy page
                </span>
              </div>
            </div>

            {/* QR column */}
            <div className="md:col-span-5 lg:col-span-4 flex flex-col items-center">
              <div className="rounded-[24px] border border-primary/15 bg-white p-4 sm:p-5 shadow-[0_16px_38px_-18px_rgba(7,91,70,0.28)]">
                <div className="flex h-44 w-44 sm:h-48 sm:w-48 items-center justify-center rounded-2xl bg-surface overflow-hidden">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt={`QR code linking to ${pharmacyName} public pharmacy page`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-primary p-4 text-center">
                      <QrCode className="h-14 w-14 mb-2" aria-hidden="true" />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
                        Generating QR…
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-3 text-center">
                  <p className="text-[12px] font-bold text-ink truncate max-w-[190px] mx-auto">
                    {shortName ?? pharmacyName}
                  </p>
                  <p className="text-[10.5px] font-medium text-muted uppercase tracking-[0.1em] mt-0.5">
                    Scan to view profile
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
