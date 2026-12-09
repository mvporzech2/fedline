"use client";
import { useState } from "react";
import { useI18n } from "@/lib/i18n/client";

export default function CopyEmail({ email }: { email: string }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={() => {
        navigator.clipboard.writeText(email).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? t.pages.support.copied : t.pages.support.copy}
    </button>
  );
}
