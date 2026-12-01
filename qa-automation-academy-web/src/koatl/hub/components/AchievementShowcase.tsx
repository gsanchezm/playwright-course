import { t } from "@/koatl/i18n";

// Vitrina de logros en estado vacío: tres gemas bloqueadas. Los logros reales
// llegan con la fase de progreso.
const EMPTY_SLOTS = ["slot-1", "slot-2", "slot-3"] as const;

function LockedBadge() {
  return (
    <li className="k-badge k-badge--locked">
      <div className="k-badge__gem">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </div>
      <span className="k-badge__name" aria-hidden="true">
        {t("hub.achievements.lockedName")}
      </span>
      <span className="sr-only">{t("hub.achievements.lockedLabel")}</span>
    </li>
  );
}

export function AchievementShowcase() {
  return (
    <ul className="k-badges" aria-label={t("hub.achievements.title")}>
      {EMPTY_SLOTS.map((slot) => (
        <LockedBadge key={slot} />
      ))}
    </ul>
  );
}
