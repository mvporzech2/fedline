"use client";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n/client";

export const CROWN = "M5 16 3 5l5.5 4L12 3l3.5 6L21 5l-2 11H5Zm0 2h14v3H5v-3Z";

export function PremiumChip() {
  const { t } = useI18n();
  return (
    <span className="prem-chip">
      <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
      {t.panel.premium.chip}
    </span>
  );
}

/** Groups premium-only controls. Without Premium they still work in the live preview. */
export default function PremiumGate({ premium, title, onUpgrade, children }: { premium: boolean; title: string; onUpgrade: () => void; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className={`prem-gate ${premium ? "owned" : ""}`}>
      <div className="prem-gate-head">
        <h3>{title}</h3>
        <PremiumChip />
      </div>
      {!premium && (
        <div className="prem-gate-note">
          <p>{t.panel.premium.tryNote}</p>
          <button type="button" className="btn btn-sm prem-btn" onClick={onUpgrade}>
            {t.panel.premium.unlock}
          </button>
        </div>
      )}
      <div className="prem-gate-body">{children}</div>
    </div>
  );
}
