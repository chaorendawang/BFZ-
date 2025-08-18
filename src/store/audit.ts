import { getCurrentTenantId } from '../server/context.js';

export type AuditEvent = {
  at: string;
  tenantId: string;
  userId: string | null;
  method: string;
  path: string;
  status: number;
  ms: number;
  level?: 'info' | 'error';
  message?: string;
};

const auditMap = new Map<string, AuditEvent[]>();

export function appendAudit(ev: AuditEvent) {
  const t = ev.tenantId ?? getCurrentTenantId();
  if (!auditMap.has(t)) auditMap.set(t, []);
  auditMap.get(t)!.push(ev);
}

export function queryAudit(limit = 100, tenantId?: string) {
  const t = tenantId ?? getCurrentTenantId();
  const arr = auditMap.get(t) ?? [];
  return arr.slice(Math.max(0, arr.length - limit));
}

