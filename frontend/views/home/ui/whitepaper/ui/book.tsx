"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { mountBook } from "../model/book";

type Props = { label: string; pages: string; children: ReactNode };

export function Book({ label, pages, children }: Props) {
  const book = useRef<HTMLButtonElement>(null);
  const tilt = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (book.current && tilt.current)
      return mountBook(book.current, tilt.current);
  }, []);
  return (
    <button
      ref={book}
      className="book"
      type="button"
      aria-expanded="false"
      aria-label={label}
    >
      <span ref={tilt} className="tilt">
        {children}
      </span>
      {/* The dimension line under the book, as on a drawing. */}
      <span className="dim">
        <i />
        <span>{pages}</span>
        <i />
      </span>
    </button>
  );
}
