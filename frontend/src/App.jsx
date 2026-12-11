import { useEffect, useState } from "react";
import { Activity, Cpu, Database, Play, Layers } from "lucide-react";

const NAV_ITEMS = [
  { name: "Dashboard", icon: Activity, active: true },
  { name: "Algorithm Explorer", icon: Cpu, active: false },
  { name: "Interactive Playground", icon: Play, active: false },
  { name: "Dataset Explorer", icon: Database, active: false },
  { name: "Model Comparison", icon: Layers, active: false },
];

export default function App() {
  const [apiStatus, setApiStatus] = useState({ state: "checking", data: null });

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/health")
      .then((res) => res.json())
      .then((data) => setApiStatus({ state: "online", data }))
      .catch(() => setApiStatus({ state: "offline", data: null }));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/60 p-5 flex flex-col">
        <div className="mb-8">
          <h1 className="text-xl font-bold tracking-tight text-sky-400">
            ML Studio
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Interactive ML Visualizer
          </p>
        </div>

        <nav className="space-y-1 flex-1">
          {NAV_ITEMS.map(({ name, icon: Icon, active }) => (
            <button
              key={name}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active
                  ? "bg-sky-500/15 text-sky-400 border border-sky-500/30"
                  : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {name}
            </button>
          ))}
        </nav>

        {/* Backend Status Indicator */}
        <div className="pt-4 border-t border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                apiStatus.state === "online"
                  ? "bg-emerald-400"
                  : apiStatus.state === "checking"
                  ? "bg-amber-400 animate-pulse"
                  : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300 font-medium">
              Backend:{" "}
              {apiStatus.state === "online"
                ? "Connected"
                : apiStatus.state === "checking"
                ? "Connecting..."
                : "Offline"}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <header className="mb-8">
          <h2 className="text-2xl font-semibold">Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">
            Phase 1 complete — React frontend and FastAPI engine are wired up.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              API Engine
            </p>
            <p className="text-lg font-semibold mt-2 text-sky-400">
              {apiStatus.data?.service ?? "Waiting for FastAPI..."}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Version: {apiStatus.data?.version ?? "—"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Datasets Loaded
            </p>
            <p className="text-lg font-semibold mt-2">0</p>
            <p className="text-xs text-slate-500 mt-1">Coming in Phase 2</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Algorithms Registered
            </p>
            <p className="text-lg font-semibold mt-2">0</p>
            <p className="text-xs text-slate-500 mt-1">Coming in Phase 4</p>
          </div>
        </div>
      </main>
    </div>
  );
}