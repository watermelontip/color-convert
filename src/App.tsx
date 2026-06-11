import { useState, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { parseColor, generateRandomColor, hslToRgb, rgbToHex } from './lib/converter';
import type { ColorFormats } from './lib/converter';

function App() {
  const [input, setInput] = useState('#3b82f6');
  const [color, setColor] = useState<ColorFormats | null>(() => parseColor('#3b82f6'));

  const handleChange = useCallback((value: string) => {
    setInput(value);
    const parsed = parseColor(value);
    if (parsed) setColor(parsed);
  }, []);

  const handleRandom = useCallback(() => {
    const random = generateRandomColor();
    setColor(random);
    setInput(random.hex);
  }, []);

  const handleCopy = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch {}
  }, []);

  const formats = useMemo(() => {
    if (!color) return [];
    return [
      { label: 'HEX', value: color.hex.toUpperCase() },
      { label: 'RGB', value: `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})` },
      { label: 'HSL', value: `hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)` },
    ];
  }, [color]);

  // Generate complementary and analogous colors
  const palette = useMemo(() => {
    if (!color) return [];
    const { h, s, l } = color.hsl;
    const colors = [
      { name: '互补色', h: (h + 180) % 360 },
      { name: '类似色', h: (h + 30) % 360 },
      { name: '类似色', h: (h - 30 + 360) % 360 },
      { name: '三角色', h: (h + 120) % 360 },
      { name: '三角色', h: (h + 240) % 360 },
    ].map(c => {
      const rgb = hslToRgb(c.h, s, l);
      return { ...c, hex: rgbToHex(rgb.r, rgb.g, rgb.b) };
    });
    return colors;
  }, [color]);

  return (
    <div className="min-h-screen bg-dark-50 dark:bg-dark-950">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary-400 via-accent-400 to-primary-400 bg-clip-text text-transparent mb-3">
            颜色格式转换
          </h2>
          <p className="text-dark-500 dark:text-dark-400 max-w-xl mx-auto">
            HEX / RGB / HSL 颜色格式互转，支持色彩调色板生成
          </p>
        </div>

        {/* Color preview */}
        <div className="glass-card p-4 sm:p-6 mb-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-32 h-32 rounded-2xl border-2 border-dark-200 dark:border-dark-700 shadow-lg" style={{ backgroundColor: color?.hex || '#ccc' }} />
            <div className="flex-1 w-full">
              <div className="flex items-center gap-2 mb-4">
                <input type="text" value={input} onChange={(e) => handleChange(e.target.value)}
                  placeholder="输入颜色值 (如 #3b82f6, rgb(59,130,246), hsl(217,91%,60%))"
                  className="flex-1 px-4 py-2 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200 dark:border-dark-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none font-mono text-sm text-dark-800 dark:text-dark-200 transition-all" />
                <button onClick={handleRandom} className="px-4 py-2 text-sm rounded-lg bg-primary-500 hover:bg-primary-600 text-white transition-colors">
                  随机
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {formats.map((f) => (
                  <div key={f.label} className="flex items-center gap-2 p-3 rounded-lg bg-dark-50 dark:bg-dark-900 border border-dark-200/50 dark:border-dark-700/50">
                    <span className="text-xs font-medium text-dark-400 w-8">{f.label}</span>
                    <code className="flex-1 font-mono text-sm text-dark-800 dark:text-dark-200 truncate">{f.value}</code>
                    <button onClick={() => handleCopy(f.value)} className="px-2 py-1 text-xs rounded bg-dark-200 dark:bg-dark-700 text-dark-600 dark:text-dark-300 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors">复制</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Color palette */}
        {palette.length > 0 && (
          <div className="glass-card p-4 sm:p-6 mb-8 animate-fade-in">
            <h2 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-4">色彩调色板</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {palette.map((c, i) => (
                <button key={i} onClick={() => handleChange(c.hex)} className="p-3 rounded-lg border border-dark-200 dark:border-dark-700 hover:scale-[1.02] transition-all text-center">
                  <div className="w-full h-16 rounded-lg mb-2" style={{ backgroundColor: c.hex }} />
                  <p className="text-xs text-dark-500 dark:text-dark-400">{c.name}</p>
                  <p className="font-mono text-xs text-dark-700 dark:text-dark-300">{c.hex.toUpperCase()}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="glass-card p-4 sm:p-6 mb-8 animate-fade-in">
          <h2 className="text-sm font-medium text-dark-600 dark:text-dark-300 mb-4">功能特点</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: '🔄', title: '多格式转换', desc: 'HEX/RGB/HSL' },
              { icon: '🎨', title: '色彩调色板', desc: '自动生成' },
              { icon: '🎲', title: '随机颜色', desc: '一键生成' },
              { icon: '📋', title: '一键复制', desc: '快速复制' },
            ].map((f) => (
              <div key={f.title} className="text-center">
                <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center"><span>{f.icon}</span></div>
                <p className="text-xs font-medium text-dark-700 dark:text-dark-300">{f.title}</p>
                <p className="text-[10px] text-dark-500 dark:text-dark-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <footer className="text-center py-8 border-t border-dark-200 dark:border-dark-800">
          <p className="text-xs text-dark-400 dark:text-dark-500">
            ColorConvert — 颜色格式转换工具 · 数据在浏览器本地处理 ·{' '}
            <a href="https://github.com/watermelontip/color-convert" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-400 transition-colors">GitHub</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
export default App;