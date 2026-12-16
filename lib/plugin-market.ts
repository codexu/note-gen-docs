import type { SupportedLang } from '@/lib/seo';

export type PluginCard = {
  id: string;
  name: string;
  description: string;
  author: string;
  repository?: string;
  categories: string[];
  featured: boolean;
  official: boolean;
  version: string;
  minAppVersion: string;
  platforms: string[];
  permissions: string[];
};

const MARKET_INDEX_URL = 'https://download.notegen.top/plugins/v1/index.json';

const revalidate = 3600;

type PluginRelease = {
  version?: unknown;
  minAppVersion?: unknown;
  platforms?: unknown;
  permissions?: unknown;
  revoked?: unknown;
};

type PluginLocalization = {
  name?: unknown;
  description?: unknown;
};

type MarketPlugin = {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  localizations?: unknown;
  author?: unknown;
  repository?: unknown;
  categories?: unknown;
  featured?: unknown;
  official?: unknown;
  permissions?: unknown;
  releases?: unknown;
};

type MarketIndex = {
  plugins?: unknown;
};

export async function getPlugins(language: SupportedLang): Promise<PluginCard[]> {
  try {
    const response = await fetch(MARKET_INDEX_URL, { next: { revalidate }, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`Marketplace returned ${response.status}`);
    const index = await response.json() as MarketIndex;
    if (!Array.isArray(index.plugins)) throw new Error('Marketplace index has no plugin list');

    return index.plugins
      .map((value) => toPluginCard(value as MarketPlugin, language))
      .filter((plugin): plugin is PluginCard => plugin !== null)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name, language === 'cn' ? 'zh-CN' : 'en'));
  } catch (error) {
    console.warn('[plugins] Unable to read marketplace index', error);
    return [];
  }
}

function toPluginCard(plugin: MarketPlugin, language: SupportedLang): PluginCard | null {
  const id = text(plugin.id);
  const localization = object(plugin.localizations)?.[language === 'cn' ? 'zh-CN' : 'en'] as PluginLocalization | undefined;
  const name = text(localization?.name) || text(plugin.name);
  const description = text(localization?.description) || text(plugin.description);
  const releases = Array.isArray(plugin.releases) ? plugin.releases as PluginRelease[] : [];
  const release = releases.find((item) => !item.revoked && text(item.version));
  if (!id || !name || !description || !release) return null;

  const releasePermissions = strings(release.permissions);
  return {
    id,
    name,
    description,
    author: text(plugin.author) || 'Unknown',
    repository: url(plugin.repository),
    categories: strings(plugin.categories),
    featured: plugin.featured === true,
    official: plugin.official === true,
    version: text(release.version),
    minAppVersion: text(release.minAppVersion) || '—',
    platforms: strings(release.platforms),
    permissions: releasePermissions.length ? releasePermissions : strings(plugin.permissions),
  };
}

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.map(text).filter(Boolean) : [];
}

function url(value: unknown): string | undefined {
  const candidate = text(value);
  try {
    return new URL(candidate).protocol === 'https:' ? candidate : undefined;
  } catch {
    return undefined;
  }
}

export async function getDesktopPlugins(language: SupportedLang) {
  return (await getPlugins(language)).filter(plugin => plugin.platforms.includes('desktop'));
}
