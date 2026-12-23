import { ShieldCheck } from "lucide-react";

type AnnouncementBarProps = {
  text?: string;
  isDemoData?: boolean;
};

export function AnnouncementBar({
  text = "Pharmacy Information Portal | Public Pharmacy Details",
  isDemoData = false,
}: AnnouncementBarProps) {
  return (
    <div className="w-full bg-mint border-b border-primary/15">
      <div className="page-container min-h-[36px] py-1.5 flex items-center justify-center gap-2 text-center text-[11.5px] sm:text-[12px] font-medium text-primary-dark">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span className="wrap-anywhere">{text}</span>
        {isDemoData ? (
          <span className="hidden xs:inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#3c3008] shrink-0">
            Demo Data
          </span>
        ) : null}
      </div>
    </div>
  );
}
