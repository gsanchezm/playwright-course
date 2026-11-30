import { Link } from "react-router-dom";
import { t } from "@/koatl/i18n";
import type { ContinueTarget } from "../shelf";
import { AchievementShowcase } from "./AchievementShowcase";

type HubIntroProps = {
  /** Sin destino (nada que empezar ni continuar) no se pinta el botón. */
  readonly continueTarget: ContinueTarget | undefined;
};

/** Bloque de introducción: título, explicación, botón principal y logros. */
export function HubIntro({ continueTarget }: HubIntroProps) {
  return (
    <section className="k-section k-intro k-scales-bg">
      <div className="k-intro__copy">
        <h1 className="k-title k-intro__title">{t("hub.intro.title")}</h1>
        <p className="k-intro__body">{t("hub.intro.body")}</p>
        {continueTarget && (
          <div className="k-intro__actions">
            <Link
              to={`/koatl/${continueTarget.cartridgeId}`}
              className="k-btn k-btn--primary"
            >
              {t(continueTarget.labelKey)}
            </Link>
          </div>
        )}
      </div>
      <AchievementShowcase />
    </section>
  );
}
