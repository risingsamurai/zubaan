import React, { useEffect, useState } from 'react';
import { getAllLanguages, type LanguageInfo } from '@zubaan/shared';

export const Settings: React.FC = () => {
  const [config, setConfig] = useState<any>({});
  const [silenceTimeout, setSilenceTimeout] = useState('1200');
  const [publicBaseUrl, setPublicBaseUrl] = useState('');
  const [brainMode, setBrainMode] = useState<string>('classic');
  const [saveStatus, setSaveStatus] = useState('');
  const [showMatrix, setShowMatrix] = useState(false);
  const [testAiLoading, setTestAiLoading] = useState(false);
  const [testAiResult, setTestAiResult] = useState<{
    status: 'pass' | 'fail';
    latencyMs: number;
    plan?: any;
    error?: string;
  } | null>(null);

  const runTestAi = async () => {
    setTestAiLoading(true);
    setTestAiResult(null);
    const start = Date.now();
    try {
      const res = await fetch('/api/brain/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: 'Sharma ji ka 5000 ka order kal tak',
          mode: 'ai',
        }),
      });
      const data = await res.json();
      const duration = Date.now() - start;
      if (res.ok && data.mode === 'ai' && data.plan) {
        setTestAiResult({
          status: 'pass',
          latencyMs: data.telemetry?.latency_ms ?? duration,
          plan: data.plan,
        });
      } else {
        setTestAiResult({
          status: 'fail',
          latencyMs: duration,
          error: data.reason || 'Failed to generate AI plan',
        });
      }
    } catch (err: any) {
      setTestAiResult({
        status: 'fail',
        latencyMs: Date.now() - start,
        error: err.message,
      });
    } finally {
      setTestAiLoading(false);
    }
  };

  const languages: LanguageInfo[] = getAllLanguages();

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((c) => {
        setConfig(c);
        if (c.public_base_url) setPublicBaseUrl(c.public_base_url);
        if (c.brain_mode) setBrainMode(c.brain_mode);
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
      .then((c) => {
        setConfig(c);
        setSaveStatus('Saved!');
        setTimeout(() => setSaveStatus(''), 2000);
      });
  };

  const handleBrainModeChange = (mode: string) => {
    setBrainMode(mode);
    fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brain_mode: mode }),
    })
      .then((r) => r.json())
      .then((c) => {
        setConfig(c);
      })
      .catch(() => {});
  };

  const handleDemoReset = () => {
    fetch('/api/demo-reset', { method: 'POST' }).then(() => {
      alert('Demo data restored successfully.');
      window.location.reload();
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 text-xs">
      <div className="bg-[#141414] border border-[#262626] p-5 rounded-xl">
        <h2 className="text-xl font-light text-white tracking-tight">Settings & AI Brain Configuration</h2>
        <p className="text-gray-400 mt-1">
          Zubaan dual-brain controller (LLM AI Mode / Zero-network Classic Mode) aur provider settings.
        </p>
      </div>

      <div className="bg-[#141414] border border-[#262626] rounded-xl p-5 space-y-4">
        {/* Brain Mode Selection */}
        <div className="py-2 border-b border-[#262626] space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-200 font-medium text-sm">Controller Brain Mode:</span>
            <select
              value={brainMode}
              onChange={(e) => handleBrainModeChange(e.target.value)}
              data-voice="st-brain-mode"
              className="bg-[#1c1c1c] border border-[#333] px-3 py-1.5 rounded text-white font-mono text-xs focus:outline-none"
            >
              <option value="ai">AI Mode (LLM Controller)</option>
              <option value="classic">Classic Mode (Fixed Rules, Zero-Network)</option>
              <option value="auto">Auto (AI First, Classic Fallback)</option>
            </select>
          </div>
          <p className="text-gray-400 text-[11px]">
            Bolo: "AI mode karo", "Classic mode karo", ya "Auto mode karo". AI mode mein LLM poore app ko tools ke zariye control karta hai.
          </p>
        </div>

        {/* LLM Status (Never exposes actual key) */}
        <div className="flex justify-between items-center py-2 border-b border-[#262626]">
          <span className="text-gray-300 font-medium">LLM Provider Status:</span>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 font-mono text-[11px]">
              {config.has_llm_key
                ? `Provider: ${config.llm_provider || 'openai'} (${config.llm_model || 'gpt-4o-mini'})`
                : 'Provider: Classic (Rule-based)'}
            </span>
            <span className={`px-2.5 py-0.5 rounded font-mono text-[11px] ${config.has_llm_key ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-amber-950 text-amber-400 border border-amber-800'}`}>
              {config.has_llm_key ? 'Key set' : 'Key not set'}
            </span>
          </div>
        </div>

        {/* Test AI Controller (Section 10) */}
        <div className="py-2.5 border-b border-[#262626] space-y-2">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-gray-300 font-medium">Test AI Brain:</span>
              <p className="text-gray-500 text-[11px] mt-0.5">
                Sharma ji ka 5000 ka order test karein (secrets never exposed).
              </p>
            </div>
            <button
              onClick={runTestAi}
              disabled={testAiLoading}
              data-voice="st-test-ai"
              className="px-3 py-1.5 bg-blue-900/40 hover:bg-blue-800/60 border border-blue-700 text-blue-200 rounded font-mono text-xs transition disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {testAiLoading ? 'Testing...' : 'Test AI'}
            </button>
          </div>
          {testAiResult && (
            <div className="p-3 bg-[#18181b] border border-[#27272a] rounded text-[11px] font-mono space-y-2 mt-2">
              <div className="flex justify-between items-center">
                <span className={`px-2 py-0.5 rounded font-bold ${testAiResult.status === 'pass' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-red-950 text-red-400 border border-red-800'}`}>
                  {testAiResult.status === 'pass' ? '✓ PASS' : '✗ FAIL'}
                </span>
                <span className="text-zinc-400">{testAiResult.latencyMs}ms</span>
              </div>
              {testAiResult.error && (
                <div className="text-red-400">{testAiResult.error}</div>
              )}
              {testAiResult.plan && (
                <pre className="bg-zinc-950 p-2 rounded text-zinc-300 overflow-x-auto text-[10px]">
                  {JSON.stringify(testAiResult.plan, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>

        {/* Speech Providers */}
        <div className="flex justify-between items-center py-2 border-b border-[#262626]">
          <span className="text-gray-300 font-medium">Active Speech Provider:</span>
          <span className="font-mono text-white bg-[#1c1c1c] border border-[#2e2e2e] px-2.5 py-1 rounded">
            {config.speech_provider || 'Browser Web Speech'}
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-[#262626]">
          <span className="text-gray-300 font-medium">Sarvam AI Speech Integration:</span>
          <span className={config.has_sarvam ? 'text-emerald-400 font-mono text-[11px]' : 'text-gray-500 font-mono text-[11px]'}>
            {config.has_sarvam ? 'Key Detected' : 'No Key (Browser Fallback Active)'}
          </span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-[#262626]">
          <span className="text-gray-300 font-medium">Wispr Flow API Integration:</span>
          <span className={config.has_wispr ? 'text-emerald-400 font-mono text-[11px]' : 'text-gray-500 font-mono text-[11px]'}>
            {config.has_wispr ? 'Key Detected' : 'No Key (Browser Fallback Active)'}
          </span>
        </div>

        {/* PUBLIC_BASE_URL */}
        <div className="py-2 border-b border-[#262626] space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-medium">PUBLIC_BASE_URL (Guest & WhatsApp links):</span>
            {saveStatus && <span className="text-emerald-400 font-bold">{saveStatus}</span>}
          </div>
          <p className="text-gray-400 text-[11px]">
            Agar localhost par chal raha hai to phone se kholne ke liye apna Cloudflare tunnel URL ya domain set karein.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={publicBaseUrl}
              onChange={(e) => setPublicBaseUrl(e.target.value)}
              data-voice="st-input-url"
              placeholder="e.g. https://xyz.trycloudflare.com"
              className="bg-[#181818] border border-[#2e2e2e] px-3 py-1.5 rounded text-white flex-1 font-mono text-xs focus:outline-none"
            />
            <button
              onClick={handleSavePublicUrl}
              data-voice="st-url"
              className="px-3 py-1.5 bg-white text-black font-medium rounded hover:bg-gray-200 transition"
            >
              Save URL
            </button>
          </div>
        </div>

        {/* Silence threshold */}
        <div className="flex justify-between items-center py-2 border-b border-[#262626]">
          <span className="text-gray-300 font-medium">End of Utterance Silence Threshold:</span>
          <select
            value={silenceTimeout}
            onChange={(e) => setSilenceTimeout(e.target.value)}
            data-voice="st-silence"
            className="bg-[#1c1c1c] border border-[#2e2e2e] px-2 py-1 rounded text-white font-mono"
          >
            <option value="800">800ms (Tez - Fast speech)</option>
            <option value="1200">1200ms (Standard default)</option>
            <option value="1800">1800ms (Araam se - Deliberate speech)</option>
          </select>
        </div>

        {/* Demo reset */}
        <div className="flex justify-between items-center py-2 border-b border-[#262626]">
          <div>
            <span className="text-gray-300 font-medium block">Restore Demo Seed Data:</span>
            <span className="text-gray-500 text-[11px]">Saare naye orders aur changes reset karke standard seed data laata hai.</span>
          </div>
          <button
            onClick={handleDemoReset}
            data-voice="st-reset"
            className="px-3.5 py-1.5 bg-red-700/80 hover:bg-red-600 text-white rounded font-medium transition"
          >
            Demo Reset Karo
          </button>
        </div>

        {/* 22-Language Support Matrix (Section 9) */}
        <div className="py-2 space-y-3">
          <div className="flex justify-between items-center">
            <div>
              <span className="text-gray-200 font-medium text-sm block">22 Official Indian Languages Support Matrix:</span>
              <span className="text-gray-400 text-[11px]">Bharatiya Samvidhan ki 22 bhashayein aur unki Zubaan capabilities.</span>
            </div>
            <button
              onClick={() => setShowMatrix(!showMatrix)}
              data-voice="st-toggle-matrix"
              className="px-3 py-1 bg-[#1f1f1f] hover:bg-[#282828] text-gray-300 rounded text-xs font-mono border border-[#333]"
            >
              {showMatrix ? 'Matrix Chupao' : 'Matrix Dikhao (22 Languages)'}
            </button>
          </div>

          {showMatrix && (
            <div className="overflow-x-auto mt-2 border border-[#262626] rounded-lg">
              <table className="w-full text-left text-xs font-mono text-gray-300 border-collapse">
                <thead className="bg-[#0c0c0c] text-[10px] uppercase text-gray-400 border-b border-[#262626]">
                  <tr>
                    <th className="p-2.5">Code</th>
                    <th className="p-2.5">Bhasha (Language)</th>
                    <th className="p-2.5">Lipi (Script)</th>
                    <th className="p-2.5">Direction</th>
                    <th className="p-2.5">STT Voice</th>
                    <th className="p-2.5">TTS Voice</th>
                    <th className="p-2.5">Number Words</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f1f1f]">
                  {languages.map((l) => (
                    <tr key={l.code} className="hover:bg-[#181818] transition">
                      <td className="p-2.5 text-gray-400">{l.code}</td>
                      <td className="p-2.5 font-medium text-white">
                        {l.name} <span className="text-gray-400 font-normal">({l.nativeName})</span>
                      </td>
                      <td className="p-2.5 text-gray-400">{l.script}</td>
                      <td className="p-2.5 uppercase text-[10px]">
                        <span className={l.direction === 'rtl' ? 'text-amber-400 font-bold' : 'text-gray-400'}>
                          {l.direction}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span className={l.capabilities.stt ? 'text-emerald-400' : 'text-gray-600'}>
                          {l.capabilities.stt ? '✓ Supported' : '— Text only'}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span className={l.capabilities.tts ? 'text-emerald-400' : 'text-gray-600'}>
                          {l.capabilities.tts ? '✓ Supported' : '— Text only'}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span className={l.capabilities.numberWords ? 'text-emerald-400' : 'text-gray-600'}>
                          {l.capabilities.numberWords ? '✓ Code parser' : 'Digits only'}
                        </span>
                      </td>
                      <td className="p-2.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${l.capabilities.verified ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-gray-900 text-gray-500'}`}>
                          {l.capabilities.verified ? 'Verified' : 'Automated'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
