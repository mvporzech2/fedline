"use client";
import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n";
import type { BioData } from "@/lib/data";
import type { BioSettings } from "@/lib/settings";
import {
  CHAR_STATUSES,
  EMPTY_CHARACTER,
  GAMES,
  GAME_IDS,
  GAME_LIMITS,
  MAX_GAMES,
  cleanAddress,
  newGameEntry,
  type CharStatus,
  type GameEntry,
  type GameId,
  type GameStatus,
} from "@/lib/games";
import BioView from "@/components/bio/BioView";
import { Field, TextInput, Toggle } from "./controls";

const ease = [0.16, 1, 0.3, 1] as const;

export default function GamingTab({ bio, update }: { bio: BioData; update: (p: Partial<BioSettings>, immediate?: boolean) => void }) {
  const { t } = useI18n();
  const g = t.gaming;
  const games = bio.settings.games;
  const [open, setOpen] = useState<string | null>(games[0]?.id ?? null);
  const [picking, setPicking] = useState(games.length === 0);

  const set = (list: GameEntry[], immediate = false) => update({ games: list }, immediate);
  const patch = (id: string, p: Partial<GameEntry>) => set(games.map((e) => (e.id === id ? { ...e, ...p } : e)));
  const add = (id: GameId) => {
    const e = newGameEntry(id);
    set([...games, e], true);
    setOpen(e.id);
    setPicking(false);
  };
  const remove = (id: string) => {
    const next = games.filter((e) => e.id !== id);
    set(next, true);
    if (!next.length) setPicking(true);
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= games.length) return;
    const next = [...games];
    [next[i], next[j]] = [next[j], next[i]];
    set(next, true);
  };

  return (
    <div className="cz gm">
      <div className="cz-controls">
        <motion.div className="gm-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <p>{fmt(g.intro, { n: MAX_GAMES })}</p>
        </motion.div>

        <motion.ul className="gm-list" layout>
          <AnimatePresence initial={false}>
            {games.map((e, i) => (
              <motion.li
                key={e.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
                transition={{ duration: 0.4, ease }}
                className={`gm-entry ${open === e.id ? "is-open" : ""}`}
                style={{ "--game": GAMES[e.game].color } as CSSProperties}
              >
                <EntryHead
                  entry={e}
                  first={i === 0}
                  last={i === games.length - 1}
                  open={open === e.id}
                  onToggle={() => setOpen(open === e.id ? null : e.id)}
                  onUp={() => move(i, -1)}
                  onDown={() => move(i, 1)}
                  onRemove={() => remove(e.id)}
                />
                <AnimatePresence initial={false}>
                  {open === e.id && (
                    <motion.div className="gm-body-wrap" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
                      <EntryEditor entry={e} onChange={(p) => patch(e.id, p)} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {games.length < MAX_GAMES && (
          <div className="gm-add">
            <AnimatePresence mode="wait" initial={false}>
              {picking ? (
                <motion.div key="pick" className="gm-pick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease }}>
                  <div className="gm-pick-head">
                    <strong>{g.pickTitle}</strong>
                    {games.length > 0 && (
                      <button type="button" className="link-btn" onClick={() => setPicking(false)}>
                        {t.common.cancel}
                      </button>
                    )}
                  </div>
                  <div className="gm-tiles">
                    {GAME_IDS.map((id, i) => (
                      <motion.button
                        key={id}
                        type="button"
                        className="gm-tile"
                        style={{ "--game": GAMES[id].color } as CSSProperties}
                        onClick={() => add(id)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.03 * i, duration: 0.35, ease }}
                      >
                        <span className="gm-ico" aria-hidden>
                          <svg viewBox="0 0 24 24"><path d={GAMES[id].icon} /></svg>
                        </span>
                        <strong>{GAMES[id].name}</strong>
                        <small>{GAMES[id].character ? g.tileRp : g.tileServer}</small>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.button key="btn" type="button" className="gm-add-btn" onClick={() => setPicking(true)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <svg viewBox="0 0 24 24" aria-hidden><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z" /></svg>
                  {fmt(g.addAnother, { n: games.length, max: MAX_GAMES })}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="cz-preview">
        <div className="cz-preview-head">
          <strong>{t.panel.customize.preview}</strong>
          <small>{t.panel.customize.previewNote}</small>
        </div>
        <div className="cz-frame">
          <BioView data={bio} mode="preview" />
        </div>
      </div>
    </div>
  );
}

function EntryHead({
  entry,
  first,
  last,
  open,
  onToggle,
  onUp,
  onDown,
  onRemove,
}: {
  entry: GameEntry;
  first: boolean;
  last: boolean;
  open: boolean;
  onToggle: () => void;
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  const g = t.gaming;
  const def = GAMES[entry.game];
  const [armed, setArmed] = useState(false);
  const sub = entry.name || cleanAddress(entry.address) || g.noAddress;
  return (
    <div className="gm-head">
      <button type="button" className="gm-head-main" onClick={onToggle} aria-expanded={open}>
        <span className="gm-ico" aria-hidden>
          <svg viewBox="0 0 24 24"><path d={def.icon} /></svg>
        </span>
        <span className="gm-head-id">
          <strong>{def.name}</strong>
          <small className={entry.address ? "" : "is-empty"}>{sub}</small>
        </span>
        <svg className="gm-chev" viewBox="0 0 24 24" aria-hidden><path d="m7 10 5 5 5-5H7Z" /></svg>
      </button>
      <div className="gm-head-act">
        <button type="button" onClick={onUp} disabled={first} aria-label={g.moveUp} title={g.moveUp}>
          <svg viewBox="0 0 24 24"><path d="m12 8-6 6 1.4 1.4 4.6-4.6 4.6 4.6L18 14l-6-6Z" /></svg>
        </button>
        <button type="button" onClick={onDown} disabled={last} aria-label={g.moveDown} title={g.moveDown}>
          <svg viewBox="0 0 24 24"><path d="m12 16 6-6-1.4-1.4-4.6 4.6-4.6-4.6L6 10l6 6Z" /></svg>
        </button>
        <button
          type="button"
          className={`gm-del ${armed ? "is-armed" : ""}`}
          onClick={() => {
            if (armed) onRemove();
            else {
              setArmed(true);
              setTimeout(() => setArmed(false), 3000);
            }
          }}
          aria-label={g.remove}
          title={armed ? g.removeConfirm : g.remove}
        >
          {armed ? <span>{g.removeConfirm}</span> : <svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Z" /></svg>}
        </button>
      </div>
    </div>
  );
}

function EntryEditor({ entry, onChange }: { entry: GameEntry; onChange: (p: Partial<GameEntry>) => void }) {
  const { t, locale } = useI18n();
  const g = t.gaming;
  const def = GAMES[entry.game];
  const [test, setTest] = useState<GameStatus | "loading" | null>(null);
  const ch = entry.character ?? EMPTY_CHARACTER;
  const setCh = (p: Partial<typeof ch>) => onChange({ character: { ...ch, ...p } });

  const check = async () => {
    if (!entry.address.trim()) return;
    setTest("loading");
    try {
      const r = await fetch("/api/game-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game: entry.game, address: entry.address }) });
      setTest((await r.json()) as GameStatus);
    } catch {
      setTest({ ok: true, online: false });
    }
  };

  const hint = def.query === "cfx" ? g.hintCfx : def.query === "minecraft" ? g.hintMinecraft : fmt(g.hintSource, { port: def.defaultPort });

  return (
    <div className="gm-body">
      <Field label={g.address} hint={hint}>
        <div className="gm-addr">
          <div className="text-input">
            <input
              value={entry.address}
              maxLength={GAME_LIMITS.address}
              placeholder={def.placeholder}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => {
                setTest(null);
                onChange({ address: e.target.value });
              }}
            />
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={check} disabled={!entry.address.trim() || test === "loading"}>
            {test === "loading" ? g.checking : g.test}
          </button>
        </div>
        <AnimatePresence mode="wait">
          {test && test !== "loading" && (
            <motion.div
              key={JSON.stringify(test)}
              className={`gm-test ${test.ok && test.online ? "ok" : "bad"}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
            >
              <i />
              {test.ok
                ? test.online
                  ? fmt(g.testOnline, { players: test.players.toLocaleString(locale), max: test.max ? ` / ${test.max.toLocaleString(locale)}` : "" }) + (test.hostname ? `: ${test.hostname}` : "")
                  : g.testOffline
                : g.testErrors[test.reason]}
            </motion.div>
          )}
        </AnimatePresence>
      </Field>

      <Field label={g.serverName} hint={g.serverNameHint}>
        <TextInput value={entry.name} onChange={(v) => onChange({ name: v })} max={GAME_LIMITS.name} placeholder={g.serverNamePh} />
      </Field>

      <Toggle label={g.showPlayers} hint={g.showPlayersHint} checked={entry.showPlayers} onChange={(v) => onChange({ showPlayers: v })} />

      {def.character && (
        <div className="gm-char">
          <div className="gm-char-head">
            <strong>{g.characterTitle}</strong>
            <small>{g.characterHint}</small>
          </div>
          <div className="gm-char-grid">
            <Field label={g.charName}>
              <TextInput value={ch.name} onChange={(v) => setCh({ name: v })} max={GAME_LIMITS.charName} placeholder={g.charNamePh} />
            </Field>
            <Field label={g.faction}>
              <TextInput value={ch.faction} onChange={(v) => setCh({ faction: v })} max={GAME_LIMITS.faction} placeholder={g.factionPh} />
            </Field>
            <Field label={g.rank}>
              <TextInput value={ch.rank} onChange={(v) => setCh({ rank: v })} max={GAME_LIMITS.rank} placeholder={g.rankPh} />
            </Field>
          </div>
          <Field label={g.status}>
            <div className="gm-statuses" role="radiogroup" aria-label={g.status}>
              {CHAR_STATUSES.map((st) => (
                <button key={st || "none"} type="button" role="radio" aria-checked={ch.status === st} className={`gc-st st-${st || "none"} ${ch.status === st ? "on" : ""}`} onClick={() => setCh({ status: st as CharStatus })}>
                  {st ? g.statuses[st] : g.statusNone}
                </button>
              ))}
            </div>
          </Field>
          <Field label={g.story}>
            <TextInput value={ch.story} onChange={(v) => setCh({ story: v })} max={GAME_LIMITS.story} placeholder={g.storyPh} multiline />
          </Field>
        </div>
      )}
    </div>
  );
}
