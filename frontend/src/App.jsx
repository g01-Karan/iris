import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import InputPanel from './components/InputPanel';
import ResultPanel from './components/ResultPanel';
import Visualization3D from './components/Visualization3D';
import HistoryPanel from './components/HistoryPanel';

const API_BASE = 'http://localhost:8080';

export default function App() {
  const [features, setFeatures] = useState({
    sepal_length: 5.1,
    sepal_width: 3.5,
    petal_length: 1.4,
    petal_width: 0.2,
  });

  const [prediction, setPrediction] = useState({
    species: 'setosa',
    confidence: 1.0,
    probabilities: { setosa: 1.0, versicolor: 0.0, virginica: 0.0 },
  });

  const [dataset, setDataset] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);

  // Load initial history from localStorage
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('irissense_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Fetch dataset on mount
  useEffect(() => {
    fetch(`${API_BASE}/dataset`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load dataset');
        return res.json();
      })
      .then((data) => {
        setDataset(data);
        setApiConnected(true);
      })
      .catch((err) => {
        console.error('Error fetching dataset:', err);
        setApiConnected(false);
      });
  }, []);

  // Debounced model prediction
  useEffect(() => {
    setLoading(true);
    const delayDebounce = setTimeout(() => {
      fetch(`${API_BASE}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sepal_length: features.sepal_length,
          sepal_width: features.sepal_width,
          petal_length: features.petal_length,
          petal_width: features.petal_width,
        }),
      })
        .then((res) => {
          if (!res.ok) throw new Error('Prediction request failed');
          return res.json();
        })
        .then((data) => {
          setPrediction(data);
          setApiConnected(true);
          setLoading(false);

          // Append to prediction history list
          const now = new Date();
          const timestamp = now.getFullYear() + '-' + 
            String(now.getMonth() + 1).padStart(2, '0') + '-' + 
            String(now.getDate()).padStart(2, '0') + ' ' + 
            String(now.getHours()).padStart(2, '0') + ':' + 
            String(now.getMinutes()).padStart(2, '0') + ':' + 
            String(now.getSeconds()).padStart(2, '0');

          const newHistoryItem = {
            timestamp,
            sepal_length: features.sepal_length,
            sepal_width: features.sepal_width,
            petal_length: features.petal_length,
            petal_width: features.petal_width,
            species: data.species,
            confidence: data.confidence,
          };

          setHistory((prev) => {
            const updated = [...prev, newHistoryItem];
            localStorage.setItem('irissense_history', JSON.stringify(updated));
            return updated;
          });
        })
        .catch((err) => {
          console.error('Prediction error:', err);
          setApiConnected(false);
          setLoading(false);
        });
    }, 250); // 250ms debounce time

    return () => clearTimeout(delayDebounce);
  }, [features]);

  const handleFeatureChange = (key, val) => {
    setFeatures((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  const speciesPresets = [
    {
      name: 'Setosa Preset',
      values: { sepal_length: 5.0, sepal_width: 3.4, petal_length: 1.5, petal_width: 0.2 },
      onSelect: () => setFeatures({ sepal_length: 5.0, sepal_width: 3.4, petal_length: 1.5, petal_width: 0.2 }),
    },
    {
      name: 'Versicolor Preset',
      values: { sepal_length: 5.9, sepal_width: 2.7, petal_length: 4.2, petal_width: 1.3 },
      onSelect: () => setFeatures({ sepal_length: 5.9, sepal_width: 2.7, petal_length: 4.2, petal_width: 1.3 }),
    },
    {
      name: 'Virginica Preset',
      values: { sepal_length: 6.6, sepal_width: 3.0, petal_length: 5.6, petal_width: 2.0 },
      onSelect: () => setFeatures({ sepal_length: 6.6, sepal_width: 3.0, petal_length: 5.6, petal_width: 2.0 }),
    },
  ];

  const handleDownloadCsv = () => {
    if (history.length === 0) return;
    const headers = ['Timestamp', 'Sepal Length (cm)', 'Sepal Width (cm)', 'Petal Length (cm)', 'Petal Width (cm)', 'Predicted Species', 'Confidence (%)'];
    const rows = history.map((item) => [
      item.timestamp,
      item.sepal_length,
      item.sepal_width,
      item.petal_length,
      item.petal_width,
      item.species,
      (item.confidence * 100).toFixed(0),
    ]);
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((val) => `"${val}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `irissense_history_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('irissense_history');
  };

  return (
    <div className="min-h-screen bg-[#060B16] text-[#E2E8F0] p-4 md:p-8 flex justify-center items-start relative overflow-hidden">
      {/* Decorative Glassmorphism Background Glow Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[20%] w-80 h-80 rounded-full bg-cyan-600/5 blur-[100px] pointer-events-none" />

      <div className="w-full max-w-7xl flex flex-col relative z-10">
        {/* Header card */}
        <Header apiConnected={apiConnected} />

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left / Input Section (8 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            <div className="rounded-3xl p-6 md:p-8 glass-card">
              <h2 className="text-xl font-black text-white uppercase tracking-widest mb-6 font-['Outfit']">
                Input Dimensions
              </h2>
              <InputPanel
                features={features}
                onChange={handleFeatureChange}
                presets={speciesPresets}
              />
            </div>

            {/* 3D Visualization card */}
            <div className="w-full">
              <Visualization3D
                dataset={dataset}
                userFeatures={features}
                predictedSpecies={prediction.species}
              />
            </div>
          </div>

          {/* Right / Result Section (5 cols on desktop) */}
          <div className="lg:col-span-5 h-full">
            <ResultPanel prediction={prediction} loading={loading} />
          </div>
        </div>

        {/* History Section below the grid */}
        <div className="mt-8">
          <HistoryPanel
            history={history}
            onDownloadCsv={handleDownloadCsv}
            onClearHistory={handleClearHistory}
          />
        </div>
      </div>
    </div>
  );
}
