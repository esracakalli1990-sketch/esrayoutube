// Uygulamaya girecek dosyaları www/ klasörüne kopyalar.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const d of ['index.html', 'style.css', 'manifest.json', 'js', 'kutuphane', 'yazi', 'doku', 'simge', 'ses']) cpSync(d, `www/${d}`, { recursive: true });
console.log('www hazır');
