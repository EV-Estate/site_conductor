import type { Translate } from "@evinvest/i18n";

import { BookCover } from "./book-cover";

const Lines = () => <span className="lines" />;

/** The drawn pages; the titles are the whitepaper's own chapters. */
export function BookLeaves({ t }: { t: Translate }) {
  const chapters = [
    t("home.whitepaper.book.thesis", "Thesis and approach"),
    t("home.whitepaper.book.factors", "Predictive factors"),
    t("home.whitepaper.book.test", "The empirical test"),
    t("home.whitepaper.book.validated", "From candidates to validated factors"),
    t("home.whitepaper.book.composite", "Composite construction and scope"),
    t("home.whitepaper.book.field", "The candidate field"),
    t("home.whitepaper.book.verdict", "The verdict"),
    t(
      "home.whitepaper.book.contrarian",
      "Contrarian validation and conclusion"
    ),
    t("home.whitepaper.book.portfolio", "Portfolio construction"),
  ];
  // What each turned leaf shows on its back, from the inside out.
  const backs = [
    {
      title: chapters[6],
      note: t("home.whitepaper.book.gate", "Vietnam clears every gate"),
    },
    {
      title: chapters[8],
      note: t("home.whitepaper.book.against", "Quy Nhon against Da Nang-then"),
    },
    { title: chapters[0] },
  ];
  return (
    <>
      <span className="shade" />
      <span className="block3" />
      <span className="edge e-front" />
      <span className="edge e-side" />
      <span className="leaf">
        <span className="face">
          <b>{t("home.whitepaper.book.contents", "Contents")}</b>
          <span className="toc">
            {chapters.map((chapter, i) => (
              <span key={chapter}>
                <i>{i + 1}</i>
                {chapter}
              </span>
            ))}
          </span>
        </span>
      </span>
      {backs.map((back, i) => (
        <span key={back.title} className="leaf" data-leaf={i}>
          <span className="face">
            <Lines />
          </span>
          <span className="face back">
            <b>{back.title}</b>
            {back.note && <em>{back.note}</em>}
            <Lines />
          </span>
        </span>
      ))}
      <BookCover t={t} />
    </>
  );
}
