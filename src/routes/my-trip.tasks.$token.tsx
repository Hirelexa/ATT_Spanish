import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Lock, Upload, FileText } from "lucide-react";
import { PageFrame } from "@/components/site/PageFrame";
import { privateHead } from "@/lib/seo";
import { getSiteLang, t, tf } from "@/lib/i18n";
import {
  fetchParticipantTasks,
  saveParticipantTaskAnswer,
  uploadParticipantTaskFile,
  type ParticipantTask,
  type ParticipantTaskAnswer,
  type ParticipantTaskStage,
  type ParticipantTasksPage,
} from "@/lib/api";
import { friendlyError } from "@/lib/friendlyError";

/**
 * "My trip tasks" (client feedback 02/11 #4): the private page participants
 * reach from the email sent when each stage unlocks. The token in the URL is
 * the booking's private link; nothing here is indexed. Answers save straight
 * to the booking and appear in Admin → Manage trip → Participant tasks.
 */
export const Route = createFileRoute("/my-trip/tasks/$token")({
  head: () => privateHead(t("tasks.title")),
  component: MyTripTasks,
});

const STAGE_ORDER = ["registration", "post_deposit", "health_medical", "pre_departure"] as const;

/** Stage as returned by the API, with the mandatory-task gating per traveller
 *  (platform tests 25/11 §3.2): a later stage opens for a traveller only once
 *  their required tasks of the earlier stages are done. */
type GatedStage = ParticipantTaskStage & {
  milestone?: boolean;
  blockedBy?: string | null;
  participants?: Record<string, { unlocked: boolean; blockedBy?: string | null; missing?: string[] }>;
};

const LOCAL_TEXT: Record<"en" | "es" | "fr", Record<string, string>> = {
  en: {
    blocked: "Complete the required tasks of “{stage}” first",
    waiting: "Waiting for required tasks",
    datePlaceholder: "DD/MM/YYYY",
    dateInvalid: "Please enter a date as DD/MM/YYYY",
  },
  es: {
    blocked: "Completa primero las tareas obligatorias de «{stage}»",
    waiting: "Faltan tareas obligatorias",
    datePlaceholder: "DD/MM/AAAA",
    dateInvalid: "Introduce la fecha con el formato DD/MM/AAAA",
  },
  fr: {
    blocked: "Terminez d’abord les tâches obligatoires de « {stage} »",
    waiting: "Tâches obligatoires en attente",
    datePlaceholder: "JJ/MM/AAAA",
    dateInvalid: "Saisissez la date au format JJ/MM/AAAA",
  },
};

function lt(key: string, vars: Record<string, string> = {}): string {
  const text = LOCAL_TEXT[getSiteLang()]?.[key] ?? LOCAL_TEXT.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? vars[name] : m));
}

/** "YYYY-MM-DD" → "DD/MM/YYYY" (client request: day-first dates everywhere). */
function formatDate(iso?: string | null): string {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(iso);
}

/** Day-first text ("25/12/2026", "25-12-26", "25122026") → "YYYY-MM-DD" or null. */
function parseDMY(text: string): string | null {
  const v = text.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
  const m = v.match(/^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](\d{2}|\d{4})$/) || v.match(/^(\d{2})(\d{2})(\d{4})$/);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  let y = Number(m[3]);
  if (y < 100) y += 2000;
  if (mo < 1 || mo > 12 || d < 1 || d > new Date(Date.UTC(y, mo, 0)).getUTCDate()) return null;
  return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Is the stage open for this traveller (milestone reached + earlier required tasks done)? */
function stageOpenFor(stage: GatedStage, traveller: string): boolean {
  const mine = stage.participants?.[traveller];
  return mine ? Boolean(mine.unlocked) : Boolean(stage.unlocked);
}

function stageLabel(key?: string | null): string {
  return key ? t(`tasks.stage.${key}`) : "";
}

function MyTripTasks() {
  const { token } = Route.useParams();
  const [data, setData] = useState<ParticipantTasksPage | null>(null);
  const [failed, setFailed] = useState(false);
  const [traveller, setTraveller] = useState<string>("");

  useEffect(() => {
    let alive = true;
    fetchParticipantTasks(token)
      .then((page) => {
        if (!alive) return;
        setData(page);
        setTraveller(page.participants[0]?.key ?? "booking");
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [token]);

  const answers = useMemo(() => {
    const map = new Map<string, ParticipantTaskAnswer>();
    for (const r of data?.responses ?? []) map.set(`${r.taskId}:${r.participantKey}`, r);
    return map;
  }, [data]);

  const onSaved = (answer: ParticipantTaskAnswer) =>
    setData((prev) =>
      prev
        ? {
            ...prev,
            responses: [
              ...prev.responses.filter(
                (r) => !(r.taskId === answer.taskId && r.participantKey === answer.participantKey),
              ),
              answer,
            ],
          }
        : prev,
    );

  if (failed) {
    return (
      <PageFrame>
        <div className="px-6 md:px-10 py-16 max-w-2xl">
          <h1 className="text-2xl md:text-4xl font-bold uppercase">{t("tasks.title")}</h1>
          <p className="mt-4 text-base">{t("tasks.invalid")}</p>
          <Link to="/contact" hash="form" className="btn-coral btn-coral-hover mt-6 inline-flex">
            {t("nav.contact")} <span aria-hidden>→</span>
          </Link>
        </div>
      </PageFrame>
    );
  }

  if (!data) {
    return (
      <PageFrame>
        <div
          className="px-6 md:px-10 py-16 text-sm uppercase tracking-[0.2em] font-bold"
          role="status"
        >
          …
        </div>
      </PageFrame>
    );
  }

  const stages = data.stages as GatedStage[];
  const openTasks = stages.filter((s) => stageOpenFor(s, traveller)).flatMap((s) => s.tasks);
  const done = openTasks.filter((task) => answers.get(`${task.id}:${traveller}`)?.completed).length;

  return (
    <PageFrame>
      <header className="px-6 md:px-10 py-8 md:py-10 border-b border-[var(--ink)] bg-[var(--paper)]">
        <div className="text-xs md:text-sm font-extrabold uppercase tracking-[0.16em] text-[var(--coral-ink)]">
          {t("tasks.title")}
        </div>
        <h1 className="mt-2 text-2xl md:text-4xl font-bold uppercase leading-[1.05] tracking-tight max-w-4xl">
          {data.trip.title}
        </h1>
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs md:text-sm uppercase tracking-[0.12em]">
          <div className="flex gap-2">
            <dt className="font-medium">{t("tasks.booking")}:</dt>
            <dd className="font-extrabold">{data.booking.ref}</dd>
          </div>
          {data.trip.departureDate && (
            <div className="flex gap-2">
              <dt className="font-medium">{t("tasks.departure")}:</dt>
              <dd className="font-extrabold">{formatDate(data.trip.departureDate)}</dd>
            </div>
          )}
        </dl>
        <p className="mt-4 max-w-3xl text-sm md:text-base leading-relaxed">{t("tasks.intro")}</p>
        {data.booking.cancelled && (
          <p className="mt-4 font-bold text-red-700" role="alert">
            {t("tasks.cancelled")}
          </p>
        )}
      </header>

      {data.participants.length > 1 && (
        <div
          role="tablist"
          aria-label={t("tasks.traveller")}
          className="px-6 md:px-10 py-4 border-b border-[var(--ink)] flex flex-wrap gap-2 bg-[var(--paleblue)]/40"
        >
          {data.participants.map((p) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={traveller === p.key}
              onClick={() => setTraveller(p.key)}
              className={`px-4 py-2 border border-[var(--ink)] text-xs md:text-sm font-bold uppercase tracking-[0.12em] ${
                traveller === p.key ? "bg-[var(--ink)] text-[var(--paper)]" : "bg-[var(--paper)]"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      <div className="px-6 md:px-10 py-6 border-b border-[var(--ink)] text-xs md:text-sm font-bold uppercase tracking-[0.14em]">
        {tf("tasks.progress", { done, total: openTasks.length })}
      </div>

      {data.stages.length === 0 ? (
        <p className="px-6 md:px-10 py-10">{t("tasks.none")}</p>
      ) : (
        <ol className="divide-y divide-[var(--ink)]">
          {[...stages]
            .sort((a, b) => STAGE_ORDER.indexOf(a.key) - STAGE_ORDER.indexOf(b.key))
            .map((stage) => {
              const open = stageOpenFor(stage, traveller);
              const mine = stage.participants?.[traveller];
              const blockedBy = !open && stage.milestone !== false && mine?.blockedBy ? mine.blockedBy : null;
              return (
                <li key={stage.key} className="px-6 md:px-10 py-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-lg md:text-2xl font-bold uppercase tracking-tight">
                      {t(`tasks.stage.${stage.key}`)}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-mono font-bold uppercase tracking-[0.14em] ${
                        open
                          ? "bg-[var(--coral)] text-[var(--ink)]"
                          : "bg-[var(--ink)]/10 text-[var(--ink)]/70"
                      }`}
                    >
                      {open ? null : <Lock className="w-3 h-3" aria-hidden />}
                      {open ? t("tasks.open") : blockedBy ? lt("waiting") : t("tasks.locked")}
                    </span>
                    <span className="text-xs md:text-sm text-[var(--ink)]/70">
                      {t(`tasks.rule.${stage.key}`)}
                    </span>
                  </div>
                  {blockedBy && (
                    <p
                      className="mt-3 text-sm font-bold text-[var(--coral-ink)]"
                      role="status"
                      data-testid={`stage-blocked-${stage.key}`}
                    >
                      {lt("blocked", { stage: stageLabel(blockedBy) })}
                      {mine?.missing?.length ? `: ${mine.missing.join(", ")}` : ""}
                    </p>
                  )}
                  <div className="mt-5 grid gap-4 max-w-3xl">
                    {stage.tasks.map((task) => (
                      <TaskField
                        key={`${task.id}:${traveller}`}
                        token={token}
                        task={task}
                        participantKey={traveller}
                        answer={answers.get(`${task.id}:${traveller}`)}
                        disabled={!open || data.booking.cancelled}
                        onSaved={onSaved}
                      />
                    ))}
                  </div>
                </li>
              );
            })}
        </ol>
      )}
    </PageFrame>
  );
}

const inputClass =
  "w-full border border-[var(--ink)] bg-[var(--paper)] px-3 py-2.5 text-[15px] focus:outline-none focus:bg-[var(--paleblue)] disabled:opacity-60";

function TaskField({
  token,
  task,
  participantKey,
  answer,
  disabled,
  onSaved,
}: {
  token: string;
  task: ParticipantTask;
  participantKey: string;
  answer?: ParticipantTaskAnswer;
  disabled: boolean;
  onSaved: (a: ParticipantTaskAnswer) => void;
}) {
  const [value, setValue] = useState(
    task.task_type === "date" ? formatDate(answer?.text ?? "") : (answer?.text ?? ""),
  );
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const id = `task-${task.id}-${participantKey}`;

  async function save(payload: { text?: string; fileName?: string; completed?: boolean }) {
    setState("saving");
    setError("");
    try {
      const saved = await saveParticipantTaskAnswer(token, {
        taskId: task.id,
        participantKey,
        ...payload,
      });
      onSaved(saved);
      setState("saved");
    } catch (e) {
      setError(friendlyError(e, t("tasks.error")));
      setState("error");
    }
  }

  async function upload(file: File) {
    setState("saving");
    setError("");
    try {
      const up = await uploadParticipantTaskFile(token, file);
      await save({ fileName: up.fileName, completed: true });
    } catch (e) {
      setError(friendlyError(e, t("tasks.error")));
      setState("error");
    }
  }

  const status =
    state === "saving"
      ? t("tasks.saving")
      : answer?.completed
        ? t("tasks.done")
        : state === "saved"
          ? t("tasks.saved")
          : "";

  return (
    <div
      className={`border border-[var(--ink)] p-4 md:p-5 bg-[var(--paper)] ${disabled ? "opacity-70" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <label
          htmlFor={id}
          className="font-extrabold uppercase tracking-[0.06em] text-sm md:text-base"
        >
          {task.title}
          {task.is_mandatory && (
            <span className="ml-2 text-[11px] font-mono text-[var(--coral-ink)]">
              ({t("tasks.required")})
            </span>
          )}
        </label>
        {status && (
          <span
            className="shrink-0 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.12em]"
            aria-live="polite"
          >
            {answer?.completed && <CheckCircle2 className="w-4 h-4 text-green-700" aria-hidden />}
            {status}
          </span>
        )}
      </div>
      {task.description && (
        <p className="mt-1 text-sm text-[var(--ink)]/80 leading-relaxed">{task.description}</p>
      )}
      <div className="mt-3">
        {task.task_type === "textarea" ? (
          <textarea
            id={id}
            rows={4}
            value={value}
            disabled={disabled}
            onChange={(e) => setValue(e.target.value)}
            onBlur={() => value !== (answer?.text ?? "") && save({ text: value })}
            className={inputClass}
          />
        ) : task.task_type === "select" ? (
          <select
            id={id}
            value={value}
            disabled={disabled}
            onChange={(e) => {
              setValue(e.target.value);
              save({ text: e.target.value });
            }}
            className={inputClass}
          >
            <option value="">{t("tasks.choose")}</option>
            {task.options.map((o, i) => (
              <option key={o} value={o}>
                {task.optionLabels?.[i] ?? o}
              </option>
            ))}
          </select>
        ) : task.task_type === "checkbox" ? (
          <label className="inline-flex items-center gap-2 font-bold text-sm uppercase tracking-[0.08em]">
            <input
              id={id}
              type="checkbox"
              checked={Boolean(answer?.completed)}
              disabled={disabled}
              onChange={(e) =>
                save({ text: e.target.checked ? "yes" : "", completed: e.target.checked })
              }
              className="h-5 w-5 accent-[var(--coral)]"
            />
            {t("tasks.confirm")}
          </label>
        ) : task.task_type === "file" ? (
          <div className="flex flex-wrap items-center gap-3">
            <label
              className={`inline-flex items-center gap-2 border border-[var(--ink)] px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.14em] ${
                disabled ? "" : "cursor-pointer hover:bg-[var(--coral)]"
              }`}
            >
              <Upload className="w-4 h-4" aria-hidden />
              {answer?.fileUrl ? t("tasks.replace") : t("tasks.upload")}
              <input
                id={id}
                type="file"
                className="sr-only"
                disabled={disabled}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f);
                  e.target.value = "";
                }}
              />
            </label>
            {answer?.fileUrl && (
              <a
                href={answer.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold underline underline-offset-4"
              >
                <FileText className="w-4 h-4" aria-hidden />
                {t("tasks.viewFile")}
              </a>
            )}
          </div>
        ) : task.task_type === "date" ? (
          <div className="flex gap-2">
            <input
              id={id}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={lt("datePlaceholder")}
              value={value}
              disabled={disabled}
              onChange={(e) => {
                let raw = e.target.value.replace(/[^\d/.-]/g, "");
                // Add the slashes while typing digits: "020" → "02/0", "02/031" → "02/03/1".
                if (/^\d{3,8}$/.test(raw) || /^\d{2}\/\d{3,6}$/.test(raw)) {
                  const d = raw.replace(/\D/g, "");
                  raw =
                    d.length <= 4
                      ? `${d.slice(0, 2)}/${d.slice(2)}`
                      : `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4, 8)}`;
                }
                setValue(raw);
              }}
              onBlur={() => {
                if (!value.trim()) {
                  if (answer?.text) save({ text: "" });
                  return;
                }
                const iso = parseDMY(value);
                if (!iso) {
                  setError(lt("dateInvalid"));
                  setState("error");
                  return;
                }
                setValue(formatDate(iso));
                if (iso !== (answer?.text ?? "")) save({ text: iso });
              }}
              className={inputClass}
            />
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              id={id}
              type="text"
              value={value}
              disabled={disabled}
              onChange={(e) => setValue(e.target.value)}
              onBlur={() => value !== (answer?.text ?? "") && save({ text: value })}
              onKeyDown={(e) => {
                if (e.key === "Enter") save({ text: value });
              }}
              className={inputClass}
            />
          </div>
        )}
      </div>
      {state === "error" && (
        <p className="mt-2 text-sm font-bold text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
