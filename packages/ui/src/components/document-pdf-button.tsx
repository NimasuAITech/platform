"use client";

import * as React from "react";
import type { QkDocument } from "@nimasu/types";
import { renderDocumentHtml } from "../lib/document";
import { cn } from "../lib/utils";

export interface DocumentPdfButtonProps {
  doc: QkDocument;
  label?: string;
  className?: string;
}

/**
 * Opens the rendered document in a new window and triggers the browser's
 * print dialog (print-to-PDF). One button reused by quotation / PO / invoice /
 * dispatch note / e-way bill — they all produce a `QkDocument`.
 */
export function DocumentPdfButton({ doc, label = "Export PDF", className }: DocumentPdfButtonProps) {
  function handlePrint() {
    const html = renderDocumentHtml(doc);
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.open();
    w.document.write(html);
    w.document.close();
    // Give the new document a tick to lay out before invoking print.
    w.onload = () => {
      w.focus();
      w.print();
    };
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        className
      )}
    >
      {label}
    </button>
  );
}

