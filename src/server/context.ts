import { AsyncLocalStorage } from 'node:async_hooks';

export type RequestContext = {
  tenantId: string;
  user?: { id: string; roles: string[]; perms?: string[] } | null;
};

export const requestContext = new AsyncLocalStorage<RequestContext>();

export function getCurrentTenantId(): string {
  return requestContext.getStore()?.tenantId ?? 'default';
}

export function getCurrentUser() {
  return requestContext.getStore()?.user ?? null;
}

