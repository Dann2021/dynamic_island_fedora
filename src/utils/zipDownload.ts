import JSZip from 'jszip';
import type { IslandConfig } from '../types/island';
import { EXTENSION_UUID } from './extensionGenerator';
import { generateAllExtensionFiles } from './upgrades';

export async function downloadExtensionZip(config: IslandConfig): Promise<string> {
  const zip = new JSZip();
  const files = generateAllExtensionFiles(config);

  for (const file of files) {
    const isScript = file.path.endsWith('.sh');
    zip.file(file.path, file.content, {
      unixPermissions: isScript ? '755' : '644',
    });
  }

  const blob = await zip.generateAsync({
    type: 'blob',
    platform: 'UNIX',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const filename = `${EXTENSION_UUID}-v15.zip`;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  return filename;
}
