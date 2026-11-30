import { t, tParams } from "@/koatl/i18n";
import { LOGO_IMAGE } from "../images";
import { completionRatio, type ShelfSummary } from "../shelf";
import { ProgressRing } from "./ProgressRing";

type HubHeaderProps = {
  readonly summary: ShelfSummary;
};

/** Cabecera: logotipo y anillo de progreso total. */
export function HubHeader({ summary }: HubHeaderProps) {
  const ratio = completionRatio(summary);

  return (
    <header className="k-topbar">
      <img
        className="k-topbar__logo"
        src={LOGO_IMAGE.src}
        srcSet={LOGO_IMAGE.srcSet}
        width={LOGO_IMAGE.width}
        height={LOGO_IMAGE.height}
        alt={t("hub.logoAlt")}
      />
      <ProgressRing
        value={ratio}
        label={tParams("hub.ring.label", {
          percent: Math.round(ratio * 100),
          done: summary.done,
          total: summary.total,
        })}
      />
    </header>
  );
}
