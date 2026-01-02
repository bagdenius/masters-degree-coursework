import { useState, useMemo } from 'react';

import {
  LIBRARIES,
  DATASETS,
  DATASET_SIZES,
  CHART_TYPES,
  CHART_SUBTYPES,
} from '../config/chartOptions';

import { rechartsCharts } from '../charts/recharts';
import { nivoCharts } from '../charts/nivo';
import { d3Charts } from '../charts/d3';

const chartRegistry = {
  recharts: rechartsCharts,
  nivo: nivoCharts,
  d3: d3Charts,
};

export default function ComparePage() {
  const [config, setConfig] = useState({
    datasetKind: 'weather',
    chartType: 'line',
    chartSubType: 'temperature',
    libraries: ['recharts'],
    datasetSizes: ['100'],
  });

  // CHART TYPE choices
  const availableChartTypes = useMemo(
    () => CHART_TYPES[config.datasetKind] || [],
    [config.datasetKind]
  );

  // SUBTYPE choices
  const availableSubtypes = useMemo(
    () => CHART_SUBTYPES[config.datasetKind]?.[config.chartType] || [],
    [config.datasetKind, config.chartType]
  );

  // ==============================
  // HANDLERS
  // ==============================

  const handleField = (field) => (e) => {
    const value = e.target.value;

    setConfig((prev) => {
      let next = { ...prev, [field]: value };

      if (field === 'datasetKind') {
        const t = CHART_TYPES[value];
        next.chartType = t[0];
        next.chartSubType = CHART_SUBTYPES[value][t[0]][0].id;
      }

      if (field === 'chartType') {
        next.chartSubType = CHART_SUBTYPES[config.datasetKind][value][0].id;
      }

      return next;
    });
  };

  const toggleLibrary = (lib) => {
    setConfig((prev) => {
      const libs = [...prev.libraries];
      return {
        ...prev,
        libraries: libs.includes(lib)
          ? libs.filter((x) => x !== lib)
          : [...libs, lib],
      };
    });
  };

  const toggleSize = (size) => {
    setConfig((prev) => {
      const arr = [...prev.datasetSizes];
      return {
        ...prev,
        datasetSizes: arr.includes(size)
          ? arr.filter((x) => x !== size)
          : [...arr, size],
      };
    });
  };

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className='flex h-[calc(100vh-64px)]'>
      {/* LEFT SIDEBAR */}
      <div className='w-1/5 border-r border-slate-800 bg-slate-900/70 p-4 overflow-y-auto'>
        <h2 className='text-lg font-semibold text-slate-100 mb-4'>
          Параметри порівняння
        </h2>

        {/* Dataset */}
        <div className='mb-4'>
          <label className='text-sm text-slate-300'>Набір даних</label>
          <select
            value={config.datasetKind}
            onChange={handleField('datasetKind')}
            className='w-full mt-1 rounded bg-slate-800 border border-slate-700 px-2 py-1 text-slate-100'
          >
            {DATASETS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Chart Type */}
        <div className='mb-4'>
          <label className='text-sm text-slate-300'>Тип графіка</label>
          <select
            value={config.chartType}
            onChange={handleField('chartType')}
            className='w-full mt-1 rounded bg-slate-800 border border-slate-700 px-2 py-1 text-slate-100'
          >
            {availableChartTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Subtype */}
        <div className='mb-4'>
          <label className='text-sm text-slate-300'>Варіант</label>
          <select
            value={config.chartSubType}
            onChange={handleField('chartSubType')}
            className='w-full mt-1 rounded bg-slate-800 border border-slate-700 px-2 py-1 text-slate-100'
          >
            {availableSubtypes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* LIBRARIES */}
        <div className='mb-4'>
          <label className='text-sm text-slate-300 mb-1 block'>
            Бібліотеки
          </label>
          <div className='space-y-1'>
            {LIBRARIES.map((lib) => (
              <label key={lib} className='text-sm text-slate-200 flex gap-2'>
                <input
                  type='checkbox'
                  checked={config.libraries.includes(lib)}
                  onChange={() => toggleLibrary(lib)}
                />
                {lib}
              </label>
            ))}
          </div>
        </div>

        {/* DATASET SIZES */}
        <div>
          <label className='text-sm text-slate-300 mb-1 block'>
            Розміри даних
          </label>
          <div className='space-y-1'>
            {DATASET_SIZES.map((size) => (
              <label key={size} className='flex gap-2 text-slate-200 text-sm'>
                <input
                  type='checkbox'
                  checked={config.datasetSizes.includes(size)}
                  onChange={() => toggleSize(size)}
                />
                {size}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT CONTENT */}
      <div className='w-4/5 p-4 overflow-y-auto'>
        <h2 className='text-lg font-semibold text-slate-100 mb-4'>
          Результат порівняння
        </h2>

        <div className='grid grid-cols-1 gap-8'>
          {config.libraries.map((lib) =>
            config.datasetSizes.map((size) => {
              const ChartComponent =
                chartRegistry[lib]?.[config.datasetKind]?.[config.chartType];

              return (
                <div
                  key={`${lib}-${size}`}
                  className='p-4 pb-8 bg-slate-900/60 rounded-xl border border-slate-800 w-full h-[600px] 
           overflow-hidden transform-gpu will-change-transform'
                >
                  <div className='text-sm text-slate-300 mb-2'>
                    <b>{lib}</b> — {size} записів
                  </div>

                  {ChartComponent ? (
                    <ChartComponent
                      config={{
                        ...config,
                        datasetSize: size,
                        library: lib,
                      }}
                    />
                  ) : (
                    <div className='text-slate-500 text-sm'>
                      Комбінація не підтримується
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
