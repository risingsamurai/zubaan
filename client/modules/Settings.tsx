import React, { useEffect, useState } from 'react';

export const Settings: React.FC = () => {
  const [config, setConfig] = useState<any>({});
  const [silenceTimeout, setSilenceTimeout] = useState('1200');
  const [publicBaseUrl, setPublicBaseUrl] = useState('');
  const [saveStatus, setSaveStatus] = useState('');

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((c) => {
        setConfig(c);
        if (c.public_base_url) setPublicBaseUrl(c.public_base_url);
      })
      .catch(() => {});
  }, []);

  const handleSavePublicUrl = () => {
    fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ public_base_url: publicBaseUrl }),
    })
      .then((r) => r.json())
      .then(() => {
        setSaveStatus('Saved!');
        setTimeout(() => setSaveStatus(''), 2000);
      });
  };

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

        <div className="py-2 border-b border-[#0f3460] space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-medium">PUBLIC_BASE_URL (Guest & WhatsApp links):</span>
            {saveStatus && <span className="text-green-400 font-bold">{saveStatus}</span>}
          </div>
          <p className="text-gray-400 text-[11px]">Agar localhost par chal raha hai to phone se kholne ke liye apna LAN IP (jaise http://192.168.1.5:4000) ya domain set karein.</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={publicBaseUrl}
              onChange={(e) => setPublicBaseUrl(e.target.value)}
              data-voice="st-input-url"
              placeholder="e.g. http://192.168.1.15:4000"
              className="bg-[#1a1a2e] border border-[#0f3460] px-3 py-1.5 rounded text-white flex-1 font-mono text-xs"
            />
            <button
              onClick={handleSavePublicUrl}
              data-voice="st-url"
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded"
            >
              Save URL
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-[#0f3460]">
          <span className="text-gray-300 font-medium">End of Utterance Silence Threshold:</span>
          <select
            value={silenceTimeout}
            onChange={(e) => setSilenceTimeout(e.target.value)}
            data-voice="st-silence"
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
            data-voice="st-reset"
            className="px-4 py-2 bg-red-900/40 hover:bg-red-800/60 text-red-300 font-bold rounded"
          >
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
