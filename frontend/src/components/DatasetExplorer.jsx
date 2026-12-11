import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";

const API_BASE = "http://127.0.0.1:8000/api/datasets";

export default function DatasetExplorer({ dataset, onDatasetLoaded }) {
  const [builtins, setBuiltins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetch(`${API_BASE}/builtin`)
      .then((res) => res.json())
      .then((data) => setBuiltins(data.datasets ?? []))
      .catch(() => setError("Could not fetch built-in dataset catalog."));
  }, []);

  async function loadBuiltin(id) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/builtin/${id}`);
      if (!res.ok) throw new Error("Failed to load dataset.");
      const data = await res.json();
      onDatasetLoaded(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed.");
      onDatasetLoaded(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-8">
      {/* Selector & Upload Bar */}
      <div className="border border-neutral-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-neutral-500">
              Data Source
            </p>
            <p className="text-sm text-neutral-300 mt-1">
              Select a built-in dataset or upload a local CSV file.
            </p>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              className="inline-flex items-center gap-2 bg-white text-black px-4 py-2 text-xs font-mono uppercase tracking-wider font-medium hover:bg-neutral-200 disabled:opacity-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload CSV
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-neutral-800">
          {builtins.map((item) => {
            const isSelected = dataset?.name === item.name;
            return (
              <button
                key={item.id}
                onClick={() => loadBuiltin(item.id)}
                disabled={loading}
                className={`px-3 py-1.5 text-xs font-mono border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-white text-black border-white"
                    : "border-neutral-800 text-neutral-300 hover:border-neutral-500 hover:text-white"
                }`}
              >
                {item.name}
                <span className="ml-2 text-neutral-500">[{item.task}]</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="text-xs font-mono text-white border border-neutral-600 px-3 py-2">
            ERROR: {error}
          </p>
        )}
      </div>

      {/* Empty State */}
      {!dataset && !loading && (
        <div className="border border-neutral-800 p-12 text-center font-mono text-xs text-neutral-500">
          NO DATASET LOADED — SELECT A BUILT-IN DATASET OR UPLOAD A CSV ABOVE.
        </div>
      )}

      {loading && (
        <div className="border border-neutral-800 p-12 text-center font-mono text-xs text-neutral-400">
          LOADING DATASET...
        </div>
      )}

      {/* Loaded Dataset Profile */}
      {dataset && !loading && (
        <>
          {/* Summary Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 border border-neutral-800 divide-y md:divide-y-0 md:divide-x divide-neutral-800">
            <div className="p-5">
              <p className="text-xs font-mono uppercase text-neutral-500">Active Dataset</p>
              <p className="text-base font-medium mt-2 truncate">{dataset.name}</p>
            </div>
            <div className="p-5">
              <p className="text-xs font-mono uppercase text-neutral-500">Shape</p>
              <p className="text-2xl font-mono mt-1 tabular-nums">
                {dataset.rows} × {dataset.cols}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-mono uppercase text-neutral-500">Missing Cells</p>
              <p className="text-2xl font-mono mt-1 tabular-nums">
                {dataset.total_missing}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-mono uppercase text-neutral-500">Columns (Num / Cat)</p>
              <p className="text-2xl font-mono mt-1 tabular-nums">
                {dataset.numerical_cols} / {dataset.categorical_cols}
              </p>
            </div>
          </div>

          {/* Column Schema Table */}
          <div className="border border-neutral-800">
            <div className="px-5 py-3 border-b border-neutral-800 text-xs font-mono uppercase tracking-wider text-neutral-400">
              Column Schema & Statistics
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-neutral-800 text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-normal">COLUMN</th>
                    <th className="px-5 py-3 font-normal">TYPE</th>
                    <th className="px-5 py-3 font-normal">DTYPE</th>
                    <th className="px-5 py-3 font-normal text-right">MISSING</th>
                    <th className="px-5 py-3 font-normal text-right">UNIQUE</th>
                    <th className="px-5 py-3 font-normal text-right">MEAN</th>
                    <th className="px-5 py-3 font-normal text-right">STD</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-900">
                  {dataset.columns.map((col) => (
                    <tr key={col.name} className="hover:bg-neutral-950">
                      <td className="px-5 py-2.5 text-white">{col.name}</td>
                      <td className="px-5 py-2.5">
                        <span className="border border-neutral-700 px-1.5 py-0.5 text-[10px]">
                          {col.kind}
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-neutral-400">{col.dtype}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{col.missing}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums">{col.unique}</td>
                      <td className="px-5 py-2.5 text-right tabular-nums text-neutral-300">
                        {col.mean ?? "—"}
                      </td>
                      <td className="px-5 py-2.5 text-right tabular-nums text-neutral-300">
                        {col.std ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Data Preview Table */}
          <div className="border border-neutral-800">
            <div className="px-5 py-3 border-b border-neutral-800 text-xs font-mono uppercase tracking-wider text-neutral-400">
              Data Preview (First 20 Rows)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-neutral-800 text-neutral-500">
                  <tr>
                    <th className="px-4 py-3 font-normal">#</th>
                    {dataset.columns.map((col) => (
                      <th key={col.name} className="px-4 py-3 font-normal whitespace-nowrap">
                        {col.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-900">
                  {dataset.preview.map((row, idx) => (
                    <tr key={idx} className="hover:bg-neutral-950">
                      <td className="px-4 py-2 text-neutral-600 tabular-nums">{idx + 1}</td>
                      {dataset.columns.map((col) => (
                        <td
                          key={col.name}
                          className="px-4 py-2 whitespace-nowrap tabular-nums text-neutral-200"
                        >
                          {row[col.name] === null ? (
                            <span className="text-neutral-600">NULL</span>
                          ) : (
                            String(row[col.name])
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}