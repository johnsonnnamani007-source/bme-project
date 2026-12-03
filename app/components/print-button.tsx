"use client";

export default function PrintButton({ label }: { label: string }) {
  return (
    <button className="button button-ghost member-pass-print-controls" type="button" onClick={() => window.print()}>
      {label}
    </button>
  );
}
