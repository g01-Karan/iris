import React from 'react';
import { Database, Download, Trash2, Calendar, Ruler } from 'lucide-react';

export default function HistoryPanel({ history, onDownloadCsv, onClearHistory }) {
  return (
    <div className="rounded-3xl p-6 md:p-8 glass-card w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-2.5 font-['Outfit']">
            <Database className="w-5 h-5 text-indigo-400" />
            Prediction History
          </h2>
          <p className="text-xs text-slate-400 font-medium font-mono mt-1">
            Persisted locally in your browser's localStorage
          </p>
        </div>
        
        {/* Action Buttons */}
        {history.length > 0 && (
          <div className="flex gap-4">
            <button
              onClick={onDownloadCsv}
              className="py-2.5 px-4 rounded-xl glass-btn text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <Download className="w-4 h-4 text-indigo-400" />
              Download CSV
            </button>
            <button
              onClick={onClearHistory}
              className="py-2.5 px-4 rounded-xl glass-btn text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all hover:border-rose-500/30 hover:bg-rose-500/5 text-slate-300 hover:text-rose-400"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
          </div>
        )}
      </div>

      {/* History Table Container */}
      <div className="w-full rounded-2xl glass-card-inset overflow-hidden p-1 border border-white/5 shadow-inner">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] md:text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                <th className="p-4 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Timestamp
                </th>
                <th className="p-4">
                  <Ruler className="w-3.5 h-3.5 inline mr-1 text-slate-500" /> Sepal (L/W)
                </th>
                <th className="p-4">
                  <Ruler className="w-3.5 h-3.5 inline mr-1 text-slate-500" /> Petal (L/W)
                </th>
                <th className="p-4 font-['Outfit']">Predicted Species</th>
                <th className="p-4 text-right">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs font-medium text-slate-300">
              {history.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500 font-semibold">
                    No predictions recorded yet. Adjust dimensions to run Keras model.
                  </td>
                </tr>
              ) : (
                [...history].reverse().map((item, idx) => {
                  const specName = item.species.toLowerCase();
                  const badgeColor = 
                    specName === 'setosa' ? 'bg-sky-500/10 text-sky-300 border-sky-500/20 shadow-[0_0_8px_rgba(56,189,248,0.15)]' :
                    specName === 'versicolor' ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 shadow-[0_0_8px_rgba(52,211,153,0.15)]' :
                    'bg-purple-500/10 text-purple-300 border-purple-500/20 shadow-[0_0_8px_rgba(167,139,250,0.15)]';
                  
                  return (
                    <tr key={idx} className="hover:bg-white/2 transition-colors">
                      <td className="p-4 font-mono text-slate-400 text-[10px] md:text-xs">{item.timestamp}</td>
                      <td className="p-4 font-mono text-slate-300">
                        {item.sepal_length.toFixed(1)} / {item.sepal_width.toFixed(1)} cm
                      </td>
                      <td className="p-4 font-mono text-slate-300">
                        {item.petal_length.toFixed(1)} / {item.petal_width.toFixed(1)} cm
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase tracking-wider ${badgeColor}`}>
                          {item.species}
                        </span>
                      </td>
                      <td className="p-4 text-right font-bold text-white font-mono">
                        {(item.confidence * 100).toFixed(0)}%
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
