import Link from "next/link";
import { ArrowLeft, Pill } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-border bg-white p-8 text-center shadow-card">
        <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-primary">
          <Pill className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-primary">
          Page Not Found
        </p>
        <h1 className="mt-2 text-[24px] font-bold text-ink">
          Pharmacy profile unavailable
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
          The pharmacy link you opened could not be found. Please check the pharmacy URL or return
          to the main portal.
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-[14px] font-semibold text-white hover:bg-primary-dark transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
