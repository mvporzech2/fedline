"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/lib/i18n/client";
import { cleanSlugInput, useSlugCheck } from "@/components/ui/useSlugCheck";
import SlugStatus from "@/components/ui/SlugStatus";

export default function ClaimForm({ id }: { id: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [v, setV] = useState("");
  const state = useSlugCheck(v);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(v && state === "available" ? `/panel?claim=${encodeURIComponent(v)}` : "/panel");
  };
  return (
    <form className="claim" onSubmit={submit}>
      <label htmlFor={id} className="sr-only">fedline.pl/</label>
      <div className="claim-row">
        <div className="slug-field">
          <span className="prefix">fedline.pl/</span>
          <input
            id={id}
            value={v}
            onChange={(e) => setV(cleanSlugInput(e.target.value))}
            placeholder={t.landing.claimPlaceholder}
            autoComplete="off"
            spellCheck={false}
            maxLength={10}
          />
          <span className="slug-count">{v.length}/10</span>
        </div>
        <button className="btn claim-btn" type="submit">
          {t.landing.claim}
        </button>
      </div>
      <SlugStatus state={state} />
    </form>
  );
}
