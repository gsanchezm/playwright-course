// Zona de texto pedagógico. Es DOM, no canvas: el texto se lee con un lector
// de pantalla, se traduce, se selecciona y se mide; el canvas solo dibuja el
// mundo del juego. No importa Phaser.
//
// Muestra tres cosas:
//   - el marcador provisional (vida y escamas), hasta que llegue el HUD;
//   - la afirmación del último bug iluminado y, pasada la pausa de lectura, su
//     veredicto con una explicación de una línea. Se queda ahí hasta la
//     siguiente revelación. Mientras dura la pausa, una línea dice cómo
//     adelantar el veredicto;
//   - con el veredicto, un enlace a la lección donde se profundiza.
//
// No sabe qué es un bug: escucha eventos del bus (engine/events.ts) y pinta lo
// que dicen. Esos eventos llegan de tarde en tarde (al iluminar un bug, al
// perder una vida), así que aquí sí se usa el estado de React; lo que cambia en
// cada cuadro va por el puente de estado, sin renderizar.
import { useEffect, useState } from "react";
import { findClaim } from "@/koatl/content";
import type { Claim, Verdict } from "@/koatl/content/claims";
import type { EventBus, KoatlEvents } from "@/koatl/engine/events";
import { keyCapFor } from "@/koatl/engine/input";
import { t, tParams, type MessageKey } from "@/koatl/i18n";
import {
  EMPTY_SCOREBOARD,
  SCOREBOARD_EVENTS,
  SCOREBOARD_UPDATES,
  type Scoreboard,
  type ScoreboardEvent,
} from "./scoreboard";

type TextZoneProps = {
  /** El bus del juego: de aquí salen las revelaciones y el marcador. */
  readonly events: Pick<EventBus<KoatlEvents>, "on">;
  /** Se llama al abrir la lección: la página devuelve el foco al escenario. */
  readonly onLessonOpened: () => void;
};

/** Una afirmación a la vista, con o sin su veredicto todavía. */
type Shown = {
  readonly claim: Claim;
  readonly verdictShown: boolean;
};

// El veredicto se dice con una palabra, no solo con un color.
const VERDICT_LABELS: Readonly<Record<Verdict, MessageKey>> = {
  true: "play.verdict.true",
  myth: "play.verdict.myth",
};

/** Lo que hay que pintar para una revelación; nada si aún no hubo ninguna. */
function shownOf(revelation: KoatlEvents["revelation"] | undefined): Shown | undefined {
  const claim = revelation && findClaim(revelation.claimId);
  if (!revelation || !claim) return undefined;
  return { claim, verdictShown: revelation.verdictShown };
}

/** Una pista tiene dos frases: una para quien juega con teclado y otra para el pad. */
type HintKeys = {
  readonly keyboard: MessageKey;
  readonly touch: MessageKey;
};

// Las pistas de la zona de texto, por momento:
//   start  al entrar, antes de iluminar a nadie: cómo se revela una afirmación;
//   pause  durante la pausa de lectura: iluminar al bug otra vez adelanta el
//          veredicto, para quien ya leyó y no quiere esperar.
const HINTS = {
  start: { keyboard: "play.hint.keyboard", touch: "play.hint.touch" },
  pause: { keyboard: "play.hint.pause.keyboard", touch: "play.hint.pause.touch" },
} as const satisfies Record<string, HintKeys>;

/**
 * Una pista. Nombra el control con el que se ataca, que no es el mismo con
 * teclado que con pad táctil: se renderizan las dos frases y una media query
 * de cartridge.css deja ver una, igual que decide si se pinta el pad. La tecla
 * sale de la tabla de teclas y el nombre del botón, del propio botón.
 */
function Hint({ moment }: { readonly moment: keyof typeof HINTS }) {
  const keys = HINTS[moment];

  return (
    <p className="k-text__hint">
      <span className="k-text__hint-keys">
        {tParams(keys.keyboard, { key: keyCapFor("attack") })}
      </span>
      <span className="k-text__hint-touch">
        {tParams(keys.touch, { button: t("pad.attack") })}
      </span>
    </p>
  );
}

function ScoreLine({ health, scales }: Scoreboard) {
  return (
    <p className="k-text__score" data-testid="koatl-scoreboard">
      {health &&
        tParams("play.scoreboard", {
          hp: health.hp,
          max: health.maxHp,
          scales,
        })}
    </p>
  );
}

function VerdictLine({ claim }: { readonly claim: Claim }) {
  return (
    <p className="k-text__verdict" data-verdict={claim.verdict}>
      <strong className="k-text__label">
        {t(VERDICT_LABELS[claim.verdict])}
      </strong>{" "}
      <span className="k-text__explanation">{t(claim.explanationKey)}</span>
    </p>
  );
}

/**
 * La afirmación y, debajo, lo que toque: mientras dura la pausa de lectura, la
 * pista de cómo adelantar el veredicto; después, el veredicto. Ocupan el mismo
 * sitio, y la pista es siempre más corta que la explicación: no pide más alto.
 */
function Revelation({ claim, verdictShown }: Shown) {
  return (
    <>
      <p className="k-text__claim">{t(claim.textKey)}</p>
      {verdictShown ? <VerdictLine claim={claim} /> : <Hint moment="pause" />}
    </>
  );
}

/**
 * "Profundizar": abre la lección en otra pestaña, para que nadie pierda la
 * partida por un clic. `rel="noopener"` evita que esa pestaña reciba una
 * referencia a esta. El texto oculto avisa a quien usa lector de pantalla.
 */
function LessonLink({
  claim,
  onOpened,
}: {
  readonly claim: Claim;
  readonly onOpened: () => void;
}) {
  return (
    <a
      className="k-text__more"
      href={claim.lessonPath}
      target="_blank"
      rel="noopener"
      onClick={onOpened}
    >
      {t("play.deepen")}
      <span className="sr-only"> ({t("play.deepen.newTab")})</span>
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

export function TextZone({ events, onLessonOpened }: TextZoneProps) {
  const [revelation, setRevelation] = useState<KoatlEvents["revelation"]>();
  const [board, setBoard] = useState(EMPTY_SCOREBOARD);

  useEffect(() => {
    // Cada evento del marcador tiene su función pura en SCOREBOARD_UPDATES:
    // entra el marcador de antes y lo que trae el evento, sale el nuevo.
    const follow = <Type extends ScoreboardEvent>(type: Type) =>
      events.on(type, (payload) =>
        setBoard((current) => SCOREBOARD_UPDATES[type](current, payload)),
      );
    const subscriptions = [
      events.on("revelation", setRevelation),
      ...SCOREBOARD_EVENTS.map(follow),
    ];
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [events]);

  const shown = shownOf(revelation);

  return (
    <section
      className="k-play__text"
      data-testid="koatl-text-zone"
      aria-label={t("play.textZone.label")}
    >
      <ScoreLine {...board} />
      {/*
        Región viva: un lector de pantalla anuncia lo que aparezca aquí (la
        afirmación y, después, su veredicto) sin quitarle el foco al juego.
        "polite" espera a que termine lo que estuviera diciendo. El marcador y
        el enlace quedan fuera: anunciarlos en cada cambio sería ruido.
      */}
      <div className="k-text__live" aria-live="polite">
        {shown ? <Revelation {...shown} /> : <Hint moment="start" />}
      </div>
      {shown?.verdictShown && (
        <LessonLink claim={shown.claim} onOpened={onLessonOpened} />
      )}
    </section>
  );
}
