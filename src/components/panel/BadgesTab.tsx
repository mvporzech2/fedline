"use client";
import { motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { BadgeId } from "@/lib/badges";
import BadgeIcon from "@/components/bio/BadgeIcon";

const ease = [0.16, 1, 0.3, 1] as const;

export default function BadgesTab({ earned, all, hidden, onToggle }: { earned: BadgeId[]; all: BadgeId[]; hidden: string[]; onToggle: (id: BadgeId) => void }) {
  const { t } = useI18n();
  const locked = all.filter((b) => !earned.includes(b));
  return (
    <div className="bd">
      <p className="an-sub">{t.panel.badges.sub}</p>
      <h3 className="bd-h">{t.panel.badges.earned}</h3>
      <div className="bd-grid">
        {earned.map((b, i) => {
          const on = !hidden.includes(b);
          return (
            <motion.button
              type="button"
              key={b}
              className={`bd-card ${on ? "on" : "off"}`}
              onClick={() => onToggle(b)}
              aria-pressed={on}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.05, duration: 0.5, ease }}
              whileTap={{ scale: 0.97 }}
            >
              <span className="bd-ico">
                <BadgeIcon id={b} size={26} />
              </span>
              <strong>{t.panel.badges.names[b]}</strong>
              <small>{t.panel.badges.how[b]}</small>
              <em>{on ? t.panel.badges.shown : t.panel.badges.hidden}</em>
            </motion.button>
          );
        })}
        {earned.length === 0 && <p className="muted">—</p>}
      </div>
      {locked.length > 0 && (
        <>
          <h3 className="bd-h">{t.panel.badges.locked}</h3>
          <div className="bd-grid">
            {locked.map((b, i) => (
              <motion.div key={b} className="bd-card locked" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.04, duration: 0.5, ease }}>
                <span className="bd-ico">
                  <BadgeIcon id={b} size={26} />
                </span>
                <strong>{t.panel.badges.names[b]}</strong>
                <small>{t.panel.badges.how[b]}</small>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
