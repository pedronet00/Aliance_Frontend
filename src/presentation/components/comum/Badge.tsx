import type { ReactNode } from 'react';

export type TomBadge = 'neutro' | 'brand' | 'success' | 'danger' | 'gold';

export function Badge({ tom = 'neutro', ponto, children, title }: { tom?: TomBadge; ponto?: boolean; children: ReactNode; title?: string }) {
  const classe = tom === 'neutro' ? '' : `badge-${tom}`;
  return <span className={`badge ${classe} ${ponto ? 'badge-dot' : ''}`} title={title}>{children}</span>;
}
