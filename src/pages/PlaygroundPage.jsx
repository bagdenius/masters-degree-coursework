import { useMemo, useState } from 'react';
import {
  CHART_SUBTYPES,
  CHART_TYPES,
  DATASETS,
  DATASET_SIZES,
  LIBRARIES,
} from '../config/chartOptions';

import { IoReloadSharp } from 'react-icons/io5';
import { d3Charts } from '../charts/d3';
import { nivoCharts } from '../charts/nivo';
import { rechartsCharts } from '../charts/recharts';
import PerformanceHUD from '../components/PerformanceHUD';

const chartRegistry = {
  recharts: rechartsCharts,
  nivo: nivoCharts,
  d3: d3Charts,
};

export default function PlaygroundPage() {
  const [config, setConfig] = useState({
    library: 'recharts',
    datasetKind: 'weather',
    datasetSize: '100',
    chartType: 'line',
    chartSubType: 'temperature',
  });
  const [rerenderKey, setRerenderKey] = useState(null);

  // Доступні типи графіків
  const availableChartTypes = useMemo(
    () => CHART_TYPES[config.datasetKind] || [],
    [config.datasetKind]
  );

  // Доступні підтипи
  const availableSubtypes = useMemo(
    () => CHART_SUBTYPES[config.datasetKind]?.[config.chartType] || [],
    [config.datasetKind, config.chartType]
  );

  // Вибраний графік з registry
  const ChartComponent =
    chartRegistry[config.library]?.[config.datasetKind]?.[config.chartType] ||
    null;

  const handleField = (key) => (e) => {
    const value = e.target.value;

    setConfig((prev) => {
      let next = { ...prev, [key]: value };
      if (key === 'datasetKind') {
        const types = CHART_TYPES[value];
        next.chartType = types[0];
        next.chartSubType = CHART_SUBTYPES[value][types[0]][0].id;
      }
      if (key === 'chartType')
        next.chartSubType = CHART_SUBTYPES[prev.datasetKind][value][0].id;
      return next;
    });
  };

  return (
    <div className='flex h-[calc(100vh-64px)]'>
      {/* LEFT PANEL */}
      <div className='w-1/5 border-r border-slate-800 bg-slate-900/60 p-4 overflow-y-auto'>
        <h2 className='text-lg text-slate-100 font-semibold mb-4'>
          Налаштування
        </h2>

        {/* Dataset */}
        <label className='text-sm text-slate-300'>Набір даних</label>
        <select
          value={config.datasetKind}
          onChange={handleField('datasetKind')}
          className='w-full mt-1 mb-4 bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1'
        >
          {DATASETS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Dataset size */}
        <label className='text-sm text-slate-300'>Розмір вибірки</label>
        <select
          value={config.datasetSize}
          onChange={handleField('datasetSize')}
          className='w-full mt-1 mb-4 bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1'
        >
          {DATASET_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>

        {/* Chart type */}
        <label className='text-sm text-slate-300'>Тип графіка</label>
        <select
          value={config.chartType}
          onChange={handleField('chartType')}
          className='w-full mt-1 mb-4 bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1'
        >
          {availableChartTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {/* Subtype */}
        <label className='text-sm text-slate-300'>Варіант відображення</label>
        <select
          value={config.chartSubType}
          onChange={handleField('chartSubType')}
          className='w-full mt-1 mb-4 bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1'
        >
          {availableSubtypes.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>

        {/* Library */}
        <label className='text-sm text-slate-300'>Бібліотека</label>
        <select
          value={config.library}
          onChange={handleField('library')}
          className='w-full mt-1 mb-4 bg-slate-800 text-slate-100 border border-slate-700 rounded px-2 py-1'
        >
          {LIBRARIES.map((lib) => (
            <option key={lib} value={lib}>
              {lib}
            </option>
          ))}
        </select>
      </div>

      {/* RIGHT PANEL */}
      <div className='w-4/5 p-6 overflow-auto'>
        <div className='flex items-center justify-between mb-3'>
          <h2 className='text-lg font-semibold text-slate-100 mb-3'>
            Попередній перегляд
          </h2>

          <p className='text-xs text-slate-400 mb-3'>
            {config.datasetKind} — {config.datasetSize} записів —{' '}
            {config.chartType} — {config.chartSubType} — {config.library}
          </p>

          <button
            onClick={() => setRerenderKey((prev) => prev + 1)}
            className='px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 
                 text-slate-100 text-sm transition cursor-pointer'
          >
            <IoReloadSharp size={24} />
          </button>
        </div>

        {/* HUD над графіком */}
        <PerformanceHUD activeChartId={config.library} />

        <div className='bg-slate-950/60 rounded-xl p-4 flex items-center justify-center h-[80vh] overflow-hidden transform-gpu will-change-transform'>
          {ChartComponent ? (
            <ChartComponent key={rerenderKey} config={config} />
          ) : (
            <div className='text-slate-500 text-sm'>
              Графік для цієї комбінації не реалізований
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
