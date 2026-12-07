import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { ArrowLeft, ChartLine, ChevronLeft, ChevronRight, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminLineChart from "@/components/AdminLineChart";
import AdminBestTimes from "@/components/AdminBestTimes";
import AdminAdDiagnostics from "@/components/AdminAdDiagnostics";
import AdminSuspects from "@/components/AdminSuspects";
import { adminVisibleDays } from "@/lib/admin-period";
import { adminAuthHeaders, captureAdminHubToken, clearAdminHubToken } from '@/lib/admin-hub-session';
import {
  adminRecordIndexes,
  adminOnlineOutcomes,
  adminForfeitShare,
  adminReturningShare,
  adminRollingMean,
  adminValueIncomplete,
  buildRibbon,
  type AdminColumnKey,
  type AdminDayRow as DayRow,
  type StarPoint,
} from "@/lib/admin-records";

const ADMIN_KEY_STORAGE = "lovable.admin.key";

const COLUMNS: { key: AdminColumnKey; label: string }[] = [
  { key: "devices", label: "Aktiva enheter" },
  { key: "played", label: "Enheter som spelade" },
  { key: "returning_played", label: "Spelade även igår (antal / andel)" },
  { key: "new_players", label: "Nya spelare (första registrerade spel)" },
  { key: "referral_new_players", label: "Varav via inbjudan" },
  { key: "ios", label: "iPhone / Android" },
  { key: "avg_app_age_days", label: "Medelappålder (dagar)" },
  { key: "total", label: "Färdiga matcher totalt" },
  { key: "cpu_finished", label: "Mot datorn" },
  { key: "online_finished", label: "Online (inkl. Snabbspel)" },
  { key: "forfeits", label: "Avhopp online" },
  { key: "issues", label: "Problemhändelser (senaste versionen)" },
  { key: "post_match_shown", label: "Matchannonser visade / tillfällen" },
];

/** Columns where the highest number is a bad day rather than an achievement. */
const WORST_COLUMNS: AdminColumnKey[] = ["forfeits", "issues"];

function fmtDay(d: string) {
  const dt = new Date(d + "T12:00:00");
  return dt.toLocaleDateString("sv-SE", { day: "numeric", month: "short" });
}

export default function AdminPage({ diagram = false }: { diagram?: boolean }) {
  const [hubToken, setHubToken] = useState<string | null>(captureAdminHubToken);
  const [adminKey, setAdminKey] = useState<string>(() => {
    try { return localStorage.getItem(ADMIN_KEY_STORAGE) ?? ""; } catch { return ""; }
  });
  const [rows, setRows] = useState<DayRow[] | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(hubToken !== null || Boolean(adminKey));
  const loadGeneration = useRef(0);
  const [collapsedColumns, setCollapsedColumns] = useState<AdminColumnKey[]>([]);
  const records = useMemo(() => adminRecordIndexes(rows ?? [], COLUMNS.map((c) => c.key)), [rows]);
  const means = useMemo(() => Object.fromEntries((rows ?? []).map((row) => [row.day,
    Object.fromEntries([...COLUMNS.map((column) => column.key), "android" as const, "issue_devices" as const, "post_match_opportunities" as const].map((key) =>
      [key, adminRollingMean(rows ?? [], row.day, key)])),
  ])), [rows]);
  const meanText = (day: string, key: AdminColumnKey) => {
    const value = means[day]?.[key];
    return value == null ? "—" : value.toLocaleString("sv-SE", { maximumFractionDigits: 1 });
  };
  const wrapRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ gold: StarPoint[]; red: StarPoint[]; w: number; h: number }>({
    gold: [],
    red: [],
    w: 0,
    h: 0,
  });

  // Connect stars in table-column order, always left to right.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const table = wrap.querySelector("table");
    if (!table) return;
    const order = COLUMNS.map((c) => c.key);
    const measure = () => {
      const box = wrap.getBoundingClientRect();
      const stars = Array.from(wrap.querySelectorAll<HTMLElement>("[data-star]")).map((el) => {
        const b = el.getBoundingClientRect();
        const row = el.closest("tr");
        const rb = row ? row.getBoundingClientRect() : b;
        return {
          key: el.dataset.star as AdminColumnKey,
          day: el.dataset.day ?? "",
          x: b.left - box.left - wrap.clientLeft + wrap.scrollLeft + b.width / 2,
          y: b.top - box.top - wrap.clientTop + wrap.scrollTop + b.height / 2,
          lane: rb.top - box.top - wrap.clientTop + wrap.scrollTop + 3,
        };
      });
      const byColumn = (a: StarPoint, b: StarPoint) => order.indexOf(a.key) - order.indexOf(b.key);
      setLines({
        gold: stars.filter((s) => !WORST_COLUMNS.includes(s.key)).sort(byColumn),
        red: stars.filter((s) => WORST_COLUMNS.includes(s.key)).sort(byColumn),
        w: table.offsetWidth,
        h: table.offsetHeight,
      });
    };
    measure();
    const raf = requestAnimationFrame(measure);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(table);
    let active = true;
    void document.fonts?.ready.then(() => { if (active) measure(); });
    window.addEventListener("resize", measure);
    return () => {
      active = false;
      observer?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [rows, diagram, collapsedColumns]);

  useEffect(() => {
    const els = [document.documentElement, document.body, document.getElementById("root")];
    els.forEach((el) => el?.classList.add("admin-route"));
    return () => els.forEach((el) => el?.classList.remove("admin-route"));
  }, []);

  const load = async (key: string) => {
    const generation = ++loadGeneration.current;
    setLoading(true);
    setError(null);
    try {
      const headers = adminAuthHeaders(key, hubToken);
      if (!authenticated) {
        const validation = await supabase.functions.invoke("admin-analytics", {
          headers, body: { view: "auth" },
        });
        if (generation !== loadGeneration.current) return;
        if (validation.error) throw validation.error;
        if (validation.data?.authenticated !== true) throw new Error(validation.data?.error ?? "Admin validation failed");
        setAuthenticated(true);
        if (hubToken === null) {
          try { localStorage.setItem(ADMIN_KEY_STORAGE, key); } catch { /* ignore */ }
        }
      }
      // Show the last saved figures immediately; fresh figures replace them below.
      void supabase.functions.invoke("admin-analytics", { headers, body: { view: "cached" } }).then(({ data: c }) => {
        if (generation !== loadGeneration.current || !Array.isArray(c?.days)) return;
        setRows((current) => current ?? adminVisibleDays(c.days as DayRow[]));
      }).catch(() => { /* live figures follow */ });
      const { data, error } = await supabase.functions.invoke("admin-analytics", { headers });
      if (generation !== loadGeneration.current) return;
      if (error) throw error;
      if (!data || "error" in data || !Array.isArray(data.days)) throw new Error(data?.error ?? "Statistics unavailable");
      setRows(adminVisibleDays((data as { days: DayRow[] }).days));
    } catch (e) {
      if (generation !== loadGeneration.current) return;
      const failure = e as { context?: { status?: number }; message?: string } | null;
      const unauthorized = failure?.context?.status === 401 || failure?.message === "Unauthorized";
      if (unauthorized) {
        setAuthenticated(false);
        setRows(null);
        if (hubToken !== null) { clearAdminHubToken(); setHubToken(null); }
        else {
          try { localStorage.removeItem(ADMIN_KEY_STORAGE); } catch { /* ignore */ }
          setAdminKey("");
        }
      }
      setError(unauthorized
        ? hubToken !== null ? "Hub-inloggningen är ogiltig eller har gått ut. Öppna admin igen från MrB. Admin."
          : "Lösenordet godkändes inte. Skriv ditt aktuella adminlösenord igen."
        : "Admin kunde inte öppnas just nu. Försök igen.");
    } finally {
      if (generation === loadGeneration.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (hubToken !== null || adminKey) void load(adminKey);
    return () => { loadGeneration.current++; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!authenticated) {
    if (loading) {
      return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6" role="status">
          <RefreshCw className="mr-2 h-5 w-5 motion-safe:animate-spin" />
          Öppnar admin…
        </div>
      );
    }
    if (hubToken !== null) {
      return <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center gap-3 p-6">
        <p role="alert">{error}</p>
        <Button variant="outline" onClick={() => void load(adminKey)}><RefreshCw />Försök igen</Button>
      </div>;
    }
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <form
          className="w-full max-w-sm space-y-3"
          onSubmit={(e) => { e.preventDefault(); void load(adminKey); }}
        >
          <h1 className="text-xl font-semibold">Admin</h1>
          <input
            name="admin-password"
            autoComplete="current-password"
            aria-label="Adminnyckel"
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="Adminnyckel"
            className="w-full rounded-md border border-border bg-card px-3 py-2"
          />
          <Button
            type="submit"
            disabled={loading || !adminKey}
            className="w-full"
          >
            {loading ? "Laddar…" : "Logga in"}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </form>
      </div>
    );
  }

  const visibleRows = rows ?? [];
  const sum = (k: keyof DayRow): number | string => visibleRows.some((r) => adminValueIncomplete(r, k)) ? "—" : k === "total" ? visibleRows.reduce((a,r) => a + r.cpu_finished + r.online_finished, 0) : visibleRows.reduce((a, r) => a + Number(r[k] ?? 0), 0);

  return (
    <div className="min-h-screen max-h-screen overflow-y-auto overscroll-contain bg-background text-foreground p-4 md:p-8">
      <div className="flex items-center justify-between mb-4 gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-semibold">{diagram ? "Linjediagram – 1 november och hit" : "1 november och hit, per dag"}</h1>
          <p className="text-sm text-muted-foreground">
            Svensk tid, bara appen (iPhone/Android). Dagens rad är inte komplett. Parentes: dagsmedel för 30 dagar till och med radens datum; — när ett helt underlag saknas.
          </p>
        </div>
        <div className="flex gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={diagram ? "/admin" : "/admin/diagram"}>
            {diagram ? <ArrowLeft /> : <ChartLine />}{diagram ? "Till tabellen" : "Diagram"}
          </Link>
        </Button>
        <Button variant="outline" size="sm"
          onClick={() => void load(adminKey)}
          disabled={loading}
        >
          <RefreshCw />
          {loading ? "Uppdaterar…" : "Uppdatera"}
        </Button>
        <Button variant="outline" size="sm"
          onClick={() => {
            loadGeneration.current++;
            clearAdminHubToken();
            setHubToken(null);
            try { localStorage.removeItem(ADMIN_KEY_STORAGE); } catch { /* ignore */ }
            setAdminKey("");
            setRows(null);
            setAuthenticated(false);
            setLoading(false);
            setError(null);
          }}
        >
          <LogOut />Logga ut
        </Button>
        </div>
      </div>
      {error && <p className="text-sm text-destructive mb-2">{error}</p>}
      {visibleRows.some((r) => r.incomplete_columns?.length) && <p className="text-sm text-muted-foreground mb-3">† Ofullständigt underlag efter matchstädningen den 6 november. Äldre onlinematcher är delvis återställda; dagfördelningen kan avvika. Medel, summor och rekord visas inte där fullständig historik saknas. Appåldern kan även påverkas framåt.</p>}
      <AdminAdDiagnostics adminKey={adminKey} hubToken={hubToken} />
      <AdminSuspects headers={adminAuthHeaders(adminKey, hubToken)} />
      {rows === null ? (
        <div className="py-12 flex items-center justify-center gap-2 text-muted-foreground" role="status">
          {loading ? <><RefreshCw className="h-5 w-5 motion-safe:animate-spin" />Hämtar statistik…</> : <Button variant="outline" onClick={() => void load(adminKey)}><RefreshCw />Försök igen</Button>}
        </div>
      ) : diagram ? (
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          <AdminBestTimes adminKey={adminKey} hubToken={hubToken} />
          <div className="flex-1 min-w-0 w-full">
            <AdminLineChart rows={visibleRows} />
          </div>
        </div>
      ) : <>
      <div ref={wrapRef} className="relative overflow-x-auto rounded-lg border border-border">
        <svg
          className="pointer-events-none absolute left-0 top-0 z-0"
          width={lines.w}
          height={lines.h}
          aria-hidden="true"
        >
          <path
            d={buildRibbon(lines.gold)}
            fill="none"
            strokeWidth={1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={1}
            style={{ stroke: "hsl(var(--primary))" }}
          />
          <path
            d={buildRibbon(lines.red)}
            fill="none"
            strokeWidth={1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={1}
            style={{ stroke: "hsl(var(--destructive))" }}
          />
          {lines.gold.map((p, i) => (
            <circle key={`g${i}`} cx={p.x} cy={p.y} r={2.5} style={{ fill: "hsl(var(--primary))" }} />
          ))}
          {lines.red.map((p, i) => (
            <circle key={`r${i}`} cx={p.x} cy={p.y} r={2.5} style={{ fill: "hsl(var(--destructive))" }} />
          ))}
        </svg>
        <table className="relative z-10 w-full text-sm">
          <thead className="bg-card">
            <tr>
              <th className="text-left px-2 py-1.5 font-medium align-bottom">Datum</th>
              {COLUMNS.map((c) => (
                <th key={c.key} className={`${collapsedColumns.includes(c.key) ? "px-1" : "px-2"} py-1.5 font-medium align-bottom leading-tight max-w-[7.5rem]`}>
                  <span className="flex items-end justify-end gap-0.5 text-right">
                    {collapsedColumns.includes(c.key) ? (c.key === "devices" ? "Aktiva" : "iOS/Android") : c.label}
                    {(c.key === "devices" || c.key === "ios") && <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 shrink-0 self-center"
                      aria-label={`${collapsedColumns.includes(c.key) ? "Fäll ut" : "Minimera"} ${c.label}`}
                      aria-expanded={!collapsedColumns.includes(c.key)}
                      title={`${collapsedColumns.includes(c.key) ? "Fäll ut" : "Minimera"} ${c.label}`}
                      onClick={() => setCollapsedColumns((keys) => keys.includes(c.key) ? keys.filter((key) => key !== c.key) : [...keys, c.key])}
                    >
                      {collapsedColumns.includes(c.key) ? <ChevronRight /> : <ChevronLeft />}
                    </Button>}
                    {!collapsedColumns.includes(c.key) && <span className="w-0" aria-hidden="true" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((r, i) => (
              <tr key={r.day} className="border-t border-border">
                <td className="px-2 py-1 whitespace-nowrap">{fmtDay(r.day)}</td>
                {COLUMNS.map((c) => (
                  <td key={c.key} className={`${collapsedColumns.includes(c.key) ? "px-1" : "px-2"} py-1 whitespace-nowrap`}>
                    {!collapsedColumns.includes(c.key) &&
                    <span className="flex items-baseline justify-end gap-1 tabular-nums">
                      <span className="text-right">
                        {c.key === "ios" ? <>{r.ios}{adminValueIncomplete(r,"ios") ? "†" : ""} <span className="text-muted-foreground">({meanText(r.day, "ios")})</span> / {r.android}{adminValueIncomplete(r,"android") ? "†" : ""} <span className="text-muted-foreground">({meanText(r.day, "android")})</span></> : <>
                          {c.key === "avg_app_age_days" ? r[c.key] == null ? "—" : Number(r[c.key]).toLocaleString("sv-SE", { maximumFractionDigits: 0 }) : c.key === "total" ? Number(r.cpu_finished ?? 0) + Number(r.online_finished ?? 0) : r[c.key] ?? "—"}
                          {adminValueIncomplete(r,c.key) ? "†" : ""}
                          {" "}<span className="text-muted-foreground">({meanText(r.day, c.key)})</span>
                          {c.key === "issues" && <><br /><span className="text-muted-foreground">{r.issue_devices ?? "—"} enheter ({meanText(r.day, "issue_devices")})</span></>}
                          {c.key === "returning_played" && <><br /><span className="text-muted-foreground">{adminReturningShare(r) == null ? "—" : `${adminReturningShare(r)?.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} %`} av {r.played}</span></>}
                          {c.key === "post_match_shown" && <> / {r.post_match_opportunities ?? "—"} <span className="text-muted-foreground">({meanText(r.day, "post_match_opportunities")})</span></>}
                          {c.key === "forfeits" && <><br /><span className="text-muted-foreground">av {adminOnlineOutcomes(r)} · {adminForfeitShare(r) == null ? "—" : `${adminForfeitShare(r)?.toLocaleString("sv-SE", { maximumFractionDigits: 1 })} %`}</span></>}
                        </>}
                      </span>
                      <span className="w-7 h-5 flex items-center justify-center" aria-hidden="true">
                        {records[c.key] === i && (
                          <span
                            data-star={c.key}
                            data-day={r.day}
                            title={WORST_COLUMNS.includes(c.key) ? "Flest sedan 1 november" : "Rekord sedan 1 november"}
                            className={`inline-block leading-none text-xl scale-150 ${WORST_COLUMNS.includes(c.key) ? "text-destructive" : "text-primary"}`}
                          >
                            ★
                          </span>
                        )}
                      </span>
                    </span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-card font-medium">
            <tr className="border-t border-border">
              <td className="px-3 py-2">Summa</td>
              {COLUMNS.map((c) => (
                <td key={c.key} className={`${collapsedColumns.includes(c.key) ? "px-1" : "px-2"} py-1.5 whitespace-nowrap`}>
                  {!collapsedColumns.includes(c.key) &&
                  <span className="flex items-baseline justify-end gap-1 tabular-nums">
                    <span className="text-right">
                      {c.key === "devices" || c.key === "ios" || c.key === "played" || c.key === "returning_played" || c.key === "avg_app_age_days" ? "—" : c.key === "post_match_shown" ? `${sum(c.key)} / ${sum("post_match_opportunities")}` : c.key === "forfeits" ? `${sum(c.key)} av ${visibleRows.reduce((n, r) => n + adminOnlineOutcomes(r), 0)}` : sum(c.key)}
                    </span>
                    <span className="w-0" aria-hidden="true" />
                  </span>}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-xs text-muted-foreground mt-3">
        Appålder: dagar sedan första registrerade appaktiviteten för dagens unika aktiva enhets-ID:n, inte verifierad nedladdningsdag. Ominstallation kan ge ett nytt ID.
      </p>
      <p className="text-xs text-muted-foreground mt-3">
        Nya spelare: första registrerade spel per appenhet i tillgänglig historik, inte verifierade nya personer. Matchannonser: bekräftad visning / första registrerade utgången från ett färdigt matchresultat per enhet och match; inte alla färdiga matcher eller AdMobs exponeringar. Saknade telefonloggar kan ge lägre antal. Avhoppsandel: avhopp / (färdigspelade onlinematcher + avhopp), inte pågående matcher. Problemens enheter använder samma två senaste versioner som händelserna och summeras inte mellan dagar.
      </p>
      <p className="text-xs text-muted-foreground mt-3">
        ★ = högsta värdet i kolumnen sedan 1 november. För Avhopp online och Problemhändelser är röd stjärna den sämsta dagen.
        Linjerna binder samman stjärnorna kolumn för kolumn från vänster till höger: guldlinje för rekord, röd linje för avhopp och problem.
        Snabbspel mot datorn räknar alla startade, även ej färdiga. Enhetssummor visas inte eftersom samma enhet spelar flera dagar.
      </p>
      </>}
    </div>
  );
}
