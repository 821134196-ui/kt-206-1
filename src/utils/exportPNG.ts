import html2canvas from 'html2canvas';

export async function exportToPNG(elementId: string, filename: string = 'git-topology.png'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) return;
  const canvas = await html2canvas(element, {
    backgroundColor: '#0D1117',
    scale: 2,
  });
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
