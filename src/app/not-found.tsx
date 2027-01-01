import Image from "next/image";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-border bg-white p-7 sm:p-9 text-center shadow-card">
        <Image
          src="/images/pharmacomply-logo.png"
          alt="PharmaComply logo"
          width={56}
          height={56}
          className="mx-auto mb-5 h-14 w-14 rounded-2xl object-contain"
          priority
        />
        <h1 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.015em] text-ink leading-snug">
          Pharmacy No Longer Available
        </h1>
        <p className="mt-3 text-[14px] sm:text-[14.5px] leading-relaxed text-muted">
          This pharmacy&apos;s public profile is no longer available. It may have
          been permanently removed or its website has been deactivated.
        </p>
      </div>
    </main>
  );
}
