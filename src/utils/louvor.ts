/** Tons aceitos pela API (notação de cifra). */
const MAIORES = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];
export const TONS = { maiores: MAIORES, menores: MAIORES.map(t => `${t}m`) };

/** Só http/https vira link clicável. */
export const linkSeguro = (url: string | null | undefined) => (url && /^https?:\/\//i.test(url.trim()) ? url.trim() : null);
