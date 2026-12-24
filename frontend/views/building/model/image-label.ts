import type { Translate } from "@evinvest/i18n";

import type { BuildingImage } from "@/entities/building";

/** What a picture is. A render or a generated image is never called a photo. */
export function imageLabel(
  { kind, medium }: Pick<BuildingImage, "kind" | "medium">,
  t: Translate
): string {
  if (medium === "ai") return t("building.label.ai", "AI-generated image");
  if (medium === "drawing")
    return kind === "plan"
      ? t("building.label.plan", "Floor plan")
      : t("building.label.drawing", "Drawing");
  if (medium === "render")
    return kind === "interior"
      ? t("building.label.interiorRender", "Interior render")
      : t("building.label.render", "Developer’s render");
  return t("building.label.photo", "Photo");
}

export const missingPicture = (t: Translate) =>
  t("building.picture.missing", "This picture is not available yet.");
