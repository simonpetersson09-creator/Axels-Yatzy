import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

type Suspect = {
  device_id: string; name: string | null; matches: number; max_day: number;
  longest_hours: number; rhythm_cv: number | null; night_days: number; solo: number;
  signals: string[]; last_at: string; decision: string | null;
};

const SIGNAL_LABELS: Record<string, string> = {
  many_per_day: "Väldigt många matcher per dag",
  long_sessions: "Spelar timmar i sträck",
  even_rhythm: "Ovanligt jämnt tempo",
  night_play: "Spelar mitt i natten",
  solo_matches: "Ensammatcher",
};

export default function AdminSuspects({ headers }: { headers: Record<string, string> }) {
  const [rows, setRows] = useState<Suspect[] | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data, error: e } = await supabase.functions.invoke("admin-analytics", { headers, body: { view: "suspects" } });
    if (e || !Array.isArray(data?.suspects)) { setError(true); return; }
    setError(false);
    setRows(data.suspects as Suspect[]);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, []);

  const review = async (deviceId: string, decision: "excluded" | "normal") => {
    setBusy(deviceId);
    const { error: e } = await supabase.functions.invoke("admin-analytics", { headers, body: { view: "review-suspect", deviceId, decision } });
    setBusy(null);
    if (e) { setError(true); return; }
    await load();
  };

  const pending = rows?.filter((r) => r.decision === null).length ?? 0;
  return (
    <>
    {pending > 0 && (
      <button
        type="button"
        role="alert"
        onClick={() => document.getElementById("admin-suspects")?.scrollIntoView({ behavior: "smooth" })}
        className="fixed top-3 left-1/2 z-50 -translate-x-1/2 rounded-full bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground shadow-lg"
      >
        {pending === 1 ? "1 ny spelare" : `${pending} nya spelare`} på listan över misstänkt automatiskt spel – visa
      </button>
    )}
    <section id="admin-suspects" className="mt-6 rounded-md border border-border bg-card p-3">
      <h2 className="font-semibold">Misstänkt automatiskt spel (senaste 14 dagarna)</h2>
      <p className="text-xs text-muted-foreground mb-2">Visar appenheter med minst två tecken. Ingen tas bort automatiskt.</p>
      {error && <p className="text-sm text-destructive">Listan kunde inte hämtas.</p>}
      {rows === null && !error && <p className="text-sm">Laddar…</p>}
      {rows?.length === 0 && <p className="text-sm">Inga misstänkta spelare just nu.</p>}
      <ul className="space-y-2">
        {rows?.map((r) => (
          <li key={r.device_id} className="rounded border border-border p-2 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium">{r.decision === null && <span className="mr-1 rounded bg-destructive px-1.5 text-xs text-destructive-foreground">Ny</span>}{r.name ?? "Okänt namn"} · {r.matches} matcher</span>
              {r.decision === "excluded" ? <span className="text-xs text-muted-foreground">Borttagen från topplistan</span> : (
                <span className="flex gap-2">
                  <Button size="sm" variant="destructive" disabled={busy === r.device_id} onClick={() => void review(r.device_id, "excluded")}>Ta bort från topplistan</Button>
                  <Button size="sm" variant="outline" disabled={busy === r.device_id} onClick={() => void review(r.device_id, "normal")}>Ser normal ut</Button>
                </span>
              )}
            </div>
            <p className="text-xs mt-1">{r.signals.map((s) => SIGNAL_LABELS[s] ?? s).join(" · ")}</p>
            <p className="text-xs text-muted-foreground">
              Max {r.max_day}/dag · längsta pass {r.longest_hours} h · nattdagar {r.night_days} · ensam {r.solo}
              {r.rhythm_cv !== null && ` · tempovariation ${Math.round(r.rhythm_cv * 100)} %`}
            </p>
          </li>
        ))}
      </ul>
    </section>
    </>
  );
}
