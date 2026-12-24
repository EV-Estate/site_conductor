import type { Translate } from "@evinvest/i18n";
import { FooterCell } from "./footer-cell";

export function FooterOffices({ t }: { t: Translate }) {
  return (
    <>
      <FooterCell
        label={t("footer.office.hq.name", "Quy Nhon Head Office")}
        className="col-span-full md:col-span-1"
      >
        {t(
          "footer.office.hq.address",
          "102 An Duong Vuong St, Nguyen Van Cu Ward, Quy Nhon City, Vietnam"
        )}
      </FooterCell>
      <FooterCell
        label={t("footer.office.hcmc.name", "Ho Chi Minh Representative")}
        className="col-span-full md:col-span-3"
      >
        {t(
          "footer.office.hcmc.address",
          "Deutsches Haus, 33 Le Duan Blvd, District 1, Ho Chi Minh City, Vietnam"
        )}
      </FooterCell>
    </>
  );
}
