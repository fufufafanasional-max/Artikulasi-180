import React, { useState } from 'react';
import { X, Plus, Trash2, Variable } from 'lucide-react';

interface VariablesModalProps {
  variables: Record<string, string | number | boolean>;
  onUpdateVariables: (next: Record<string, string | number | boolean>) => void;
  onClose: () => void;
}

type VarKind = 'text' | 'number' | 'boolean';

export const VariablesModal: React.FC<VariablesModalProps> = ({
  variables,
  onUpdateVariables,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<VarKind>('text');
  const [defaultVal, setDefaultVal] = useState('');
  const [error, setError] = useState<string | null>(null);

  const entries = Object.entries(variables);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim().replace(/[^a-zA-Z0-9_]/g, '');
    if (!cleaned) {
      setError('Nama variabel hanya boleh huruf, angka, dan underscore (_).');
      return;
    }
    if (Object.prototype.hasOwnProperty.call(variables, cleaned)) {
      setError(`Variabel "${cleaned}" sudah ada.`);
      return;
    }

    let parsed: string | number | boolean = defaultVal;
    if (kind === 'number') {
      parsed = Number(defaultVal || 0);
      if (Number.isNaN(parsed)) parsed = 0;
    } else if (kind === 'boolean') {
      parsed = defaultVal.toLowerCase() === 'true';
    }

    onUpdateVariables({ ...variables, [cleaned]: parsed });
    setName('');
    setDefaultVal('');
    setError(null);
  };

  const handleEditValue = (key: string, currentVal: string | number | boolean, nextRaw: string) => {
    let nextVal: string | number | boolean = nextRaw;
    if (typeof currentVal === 'number') {
      const n = Number(nextRaw);
      nextVal = Number.isNaN(n) ? 0 : n;
    } else if (typeof currentVal === 'boolean') {
      nextVal = nextRaw === 'true';
    }
    onUpdateVariables({ ...variables, [key]: nextVal });
  };

  const handleDelete = (key: string) => {
    const copy = { ...variables };
    delete copy[key];
    onUpdateVariables(copy);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Project Variables Storyline 360"
      className="fixed inset-0 z-50 bg-slate-950/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl bg-[#F8FAFC] rounded-lg shadow-2xl border border-slate-300 overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-4 py-3 bg-[#1E242B] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Variable className="w-4 h-4 text-sky-400" />
            <h2 className="font-display font-bold text-sm">
              Manage Project Variables ({entries.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Project Variables"
            className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
          <div className="p-2.5 rounded bg-sky-50 border border-sky-200 text-sky-950">
            Tampilkan nilai variabel secara langsung di teks atau callout slide dengan format{' '}
            <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-sky-200">
              %namaVariabel%
            </code>{' '}
            (contoh: <code className="font-mono">%namaPeserta%</code> atau{' '}
            <code className="font-mono">%tingkatRisiko%</code>).
          </div>

          {/* Add Variable Form */}
          <form
            onSubmit={handleAdd}
            className="p-3 rounded-md bg-white border border-slate-200 space-y-2"
          >
            <div className="font-semibold text-slate-800">Tambah Variabel Baru</div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama (mis. skorModul)"
                className="px-2.5 py-1.5 rounded border border-slate-300 font-mono text-xs"
              />
              <select
                value={kind}
                onChange={(e) => {
                  const k = e.target.value as VarKind;
                  setKind(k);
                  setDefaultVal(k === 'number' ? '0' : k === 'boolean' ? 'false' : '');
                }}
                className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="boolean">True / False</option>
              </select>
              {kind === 'boolean' ? (
                <select
                  value={defaultVal || 'false'}
                  onChange={(e) => setDefaultVal(e.target.value)}
                  className="px-2.5 py-1.5 rounded border border-slate-300 bg-white text-xs"
                >
                  <option value="false">False</option>
                  <option value="true">True</option>
                </select>
              ) : (
                <input
                  type={kind === 'number' ? 'number' : 'text'}
                  value={defaultVal}
                  onChange={(e) => setDefaultVal(e.target.value)}
                  placeholder="Nilai awal"
                  className="px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                />
              )}
              <button
                type="submit"
                className="flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>
            {error && <p className="text-[11px] text-red-600">{error}</p>}
          </form>

          {/* Variables Table */}
          <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-[11px] text-slate-600">
                  <th className="py-2 px-3 font-semibold">Nama Variabel</th>
                  <th className="py-2 px-3 font-semibold">Tipe</th>
                  <th className="py-2 px-3 font-semibold">Nilai Default</th>
                  <th className="py-2 px-3 font-semibold">Referensi Teks</th>
                  <th className="py-2 px-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map(([key, val]) => {
                  const typeLabel =
                    typeof val === 'number'
                      ? 'Number'
                      : typeof val === 'boolean'
                      ? 'True/False'
                      : 'Text';
                  return (
                    <tr key={key} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-semibold text-slate-900">
                        {key}
                      </td>
                      <td className="py-2 px-3 text-slate-600">{typeLabel}</td>
                      <td className="py-2 px-3">
                        {typeof val === 'boolean' ? (
                          <select
                            value={String(val)}
                            onChange={(e) => handleEditValue(key, val, e.target.value)}
                            className="px-2 py-1 rounded border border-slate-300 bg-white text-xs"
                          >
                            <option value="true">True</option>
                            <option value="false">False</option>
                          </select>
                        ) : (
                          <input
                            type={typeof val === 'number' ? 'number' : 'text'}
                            value={String(val)}
                            onChange={(e) => handleEditValue(key, val, e.target.value)}
                            className="w-36 px-2 py-1 rounded border border-slate-300 text-xs"
                          />
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-[#0078B8]">
                        %{key}%
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(key)}
                          aria-label={`Hapus variabel ${key}`}
                          className="p-1 text-slate-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-white border-t border-slate-200 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#0078B8] hover:bg-[#0369A1] text-white text-xs font-semibold"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
