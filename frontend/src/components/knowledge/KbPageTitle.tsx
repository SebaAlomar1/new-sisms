import { BookOpen } from "lucide-react";
import { FadeIn } from "../motion/FadeIn";

type KbPageTitleProps = {
  title: string;
  lead?: string;
  centered?: boolean;
};

export function KbPageTitle({ title, lead, centered = true }: KbPageTitleProps) {
  return (
    <FadeIn className={centered ? "kb-visitor-hero-intro" : "space-y-2"}>
      <h1 className={`kb-page-title kb-page-title--icon${centered ? "" : " kb-page-title--start"}`}>
        <span className="kb-title-icon-wrap" aria-hidden>
          <BookOpen className="kb-title-icon" strokeWidth={1.75} />
        </span>
        <span>{title}</span>
      </h1>
      {lead ? (
        <p className={centered ? "kb-main-lead" : "kb-main-lead kb-main-lead--start"}>{lead}</p>
      ) : null}
    </FadeIn>
  );
}
