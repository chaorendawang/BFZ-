import { getCurrentTenantId } from '../server/context.js';

export type TenantConfig = {
  installedTemplates: string[];
  modules: string[];
  views: any[];
  automations: any[];
  roles?: Record<string, { perms: string[] }>;
};

const tenantConfigs = new Map<string, TenantConfig>();

export function getTenantConfig(tenantId?: string): TenantConfig {
  const t = tenantId ?? getCurrentTenantId();
  if (!tenantConfigs.has(t)) tenantConfigs.set(t, { installedTemplates: [], modules: [], views: [], automations: [] });
  return tenantConfigs.get(t)!;
}

export function applyTemplateToTenant(templateName: string, template: any, tenantId?: string) {
  const cfg = getTenantConfig(tenantId);
  if (!cfg.installedTemplates.includes(templateName)) cfg.installedTemplates.push(templateName);
  if (Array.isArray(template.modules)) {
    for (const m of template.modules) if (!cfg.modules.includes(m)) cfg.modules.push(m);
  }
  if (Array.isArray(template.views)) cfg.views = [...cfg.views, ...template.views];
  if (Array.isArray(template.automations)) cfg.automations = [...cfg.automations, ...template.automations];
  if (template.roles) cfg.roles = { ...(cfg.roles ?? {}), ...template.roles };
  return cfg;
}

