import type { Translate } from "@evinvest/i18n";

import { IdentityDrawing } from "./identity-drawing";
import { StepFigure } from "./step-figure";

export function IdentityStep({ t }: { t: Translate }) {
  return (
    <li>
      <StepFigure
        kind="identity"
        label={t(
          "home.how.id.label",
          "Drawing of an identity card and a key. Use the arrow keys to explore its parts."
        )}
        rest={t(
          "home.how.id.rest",
          "Use email, a passkey, Google or GitHub, then confirm who you are."
        )}
        words={{
          key: t(
            "home.how.id.key",
            "Sign-in key: a passkey stays on your device. No password to type."
          ),
          check: t(
            "home.how.id.check",
            "Identity check: the fund must know who its investors are."
          ),
          ready: t(
            "home.how.id.ready",
            "Ready: after the check, you can add funds and buy units."
          ),
        }}
      >
        <IdentityDrawing />
      </StepFigure>
      <h3>{t("home.how.id.title", "Sign in and confirm who you are")}</h3>
    </li>
  );
}
