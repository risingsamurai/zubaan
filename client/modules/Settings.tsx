import React, { useEffect, useState } from 'react';

export const Settings: React.FC = () => {
  const [config, setConfig] = useState<any>({});
  const [silenceTimeout, setSilenceTimeout] = useState('1200');

  useEffect(() => {
    fetch('/api/config').then((r) => r.json()).then(setConfig).catch(() => {});
  }, []);

  const handleDemoReset = () => {
    fetch('/api/demo-reset', { method: 'POST' }).then(() => {
      alert('Demo data restored successfully.');
      window.location.reload();
    });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6 text-xs">
      <div className="bg-[#16213e] border border-[#0f3460] p-4 rounded-xl">
        <h2 className="text-lg font-bold text-white">Settings & Provider Configuration</h2>
        <p className="text-gray-400 mt-1">Provider keys environment variables se load hoti hain.</p>
      </div>

      <div className="bg-[#16213e] border border-[#0f3460] rounded-xl p-5 space-y-4">
        <div className="flex justify-between items-center py-2 border-b border-[#0f3460]">
          <span className="text-gray-300 font-medium">Active Speech Provider:</span>
          <span className="font-bold text-white bg-[#0f3460] px-2.5 py-1 rounded">
            {config.speech_provider || 'Browser Web Speech'}
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-[#0f3460]">
          <span className="text-gray-300 font-medium">Sarvam AI Integration:</span>
          <span className={config.has_sarvam ? 'text-green-400 font-bold' : 'text-gray-500'}>
            {config.has_sarvam ? 'Key Detected' : 'No Key (Browser Fallback Active)'}
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-[#0f3460]">
          <span className="text-gray-300 font-medium">Wispr Flow API Integration:</span>
          <span className={config.has_wispr ? 'text-green-400 font-bold' : 'text-gray-500'}>
            {config.has_wispr ? 'Key Detected' : 'No Key (Browser Fallback Active)'}
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-[#0f3460]">
          <span className="text-gray-300 font-medium">End of Utterance Silence Threshold:</span>
          <select
            value={silenceTimeout}
            onChange={(e) => setSilenceTimeout(e.target.value)}
            className="bg-[#1a1a2e] border border-[#0f3460] px-2 py-1 rounded text-white"
          >
            <option value="800">800 ms (Fast)</option>
            <option value="1200">1200 ms (Default)</option>
            <option value="1800">1800 ms (Relaxed)</option>
          </select>
        </div>

        <div className="pt-4 border-t border-[#0f3460] flex justify-between items-center">
          <div>
            <span className="font-bold text-white block">Demo Reset</span>
            <span className="text-gray-500">Ramesh (Tailor), Sharma ji & Gupta ji seed data restore karein.</span>
          </div>
          <button
            onClick={handleDemoReset}
            className="px-4 py-2 bg-red-900/40 hover:bg-red-800/60 text-red-300 font-bold rounded"
          >
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
