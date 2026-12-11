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
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <aside className="w-60 border-r border-neutral-800 bg-black flex flex-col">
        <div className="p-5 border-b border-neutral-800">
          <h1 className="text-base font-semibold tracking-tight uppercase">
            ML Studio
          </h1>
          <p className="text-xs font-mono text-neutral-500 mt-0.5">
            v0.1.0 // local
          </p>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {NAV_ITEMS.map(({ name, icon: Icon, active }) => (
            <button
              key={name}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-white text-black font-medium"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-900"
              }`}
            >
              <Icon className="w-4 h-4 stroke-[1.75]" />
              {name}
            </button>
          ))}
        </nav>

        {/* Backend Status */}
        <div className="p-4 border-t border-neutral-800 font-mono text-xs flex items-center justify-between">
          <span className="text-neutral-500">ENGINE</span>
          <span className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus.state === "online"
                  ? "bg-white"
                  : apiStatus.state === "checking"
                  ? "border border-neutral-400 animate-pulse"
                  : "border border-neutral-700"
              }`}
            />
            <span
              className={
                apiStatus.state === "online"
                  ? "text-white"
                  : "text-neutral-500"
              }
            >
              {apiStatus.state.toUpperCase()}
            </span>
          </span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <header className="px-8 py-6 border-b border-neutral-800">
          <h2 className="text-xl font-semibold tracking-tight">Dashboard</h2>
          <p className="text-neutral-400 text-sm mt-1">
            System overview and execution engine status.
          </p>
        </header>

        <section className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 border border-neutral-800 divide-y md:divide-y-0 md:divide-x divide-neutral-800">
            <div className="p-6">
              <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                API Engine
              </p>
              <p className="text-base font-medium mt-3">
                {apiStatus.data?.service ?? "Waiting for FastAPI..."}
              </p>
              <p className="text-xs font-mono text-neutral-500 mt-1">
                VER {apiStatus.data?.version ?? "—"}
              </p>
            </div>

            <div className="p-6">
              <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                Datasets Loaded
              </p>
              <p className="text-3xl font-mono font-semibold mt-2 tabular-nums">
                0
              </p>
              <p className="text-xs text-neutral-500 mt-1">Phase 2</p>
            </div>

            <div className="p-6">
              <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                Algorithms Registered
              </p>
              <p className="text-3xl font-mono font-semibold mt-2 tabular-nums">
                0
              </p>
              <p className="text-xs text-neutral-500 mt-1">Phase 4</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}