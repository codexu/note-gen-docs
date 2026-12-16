'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  BlocksIcon,
  CheckCircle2Icon,
  FolderOpenIcon,
  SearchIcon,
  ShieldCheckIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { SupportedLang } from '@/lib/seo';
import { groupFor, groupKeys, pluginGroups, pluginMarketHref } from '@/lib/plugin-directory';
import type { PluginCard } from '@/lib/plugin-market';

const copy = {
  cn: {
    all: '全部',
    search: '搜索插件',
    searchPlaceholder: '按名称、功能、作者或分类搜索',
    results: (count: number) => `找到 ${count} 个插件`,
    noResultsTitle: '没有找到匹配的插件',
    noResultsDescription: '换一个关键词或分类试试。',
    official: '官方', featured: '推荐', version: '版本', requires: '需要 NoteGen', desktop: '桌面端', permissions: '权限',
    noPermissions: '无需额外权限', install: '安装',
  },
  en: {
    all: 'All',
    search: 'Search plugins',
    searchPlaceholder: 'Search by name, feature, author, or category',
    results: (count: number) => `${count} plugin${count === 1 ? '' : 's'}`, 
    noResultsTitle: 'No matching plugins found',
    noResultsDescription: 'Try another search term or category.',
    official: 'Official', featured: 'Featured', version: 'Version', requires: 'Requires NoteGen', desktop: 'Desktop', permissions: 'Permissions',
    noPermissions: 'No additional permissions', install: 'Install',
  },
} as const;

export function PluginMarket({ plugins, language, category }: {
  plugins: PluginCard[];
  language: SupportedLang;
  category?: string;
}) {
  const t = copy[language];
  const [query, setQuery] = useState('');
  const categories = useMemo(() => groupKeys.map(key => ({
    key, count: plugins.filter(plugin => groupFor(plugin) === key).length,
  })).filter(item => item.count > 0), [plugins]);
  const active = categories.find(item => item.key === category)?.key;
  const filtered = useMemo(() => {
    const terms = query.trim().toLowerCase();
    return plugins.filter(plugin => {
      const group = groupFor(plugin);
      if (active && group !== active) return false;
      if (!terms) return true;
      return [plugin.name, plugin.description, plugin.author, plugin.id, pluginGroups[group][language], ...plugin.categories]
        .join(' ').toLowerCase().includes(terms);
    });
  }, [active, language, plugins, query]);

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
      <aside className="shrink-0 lg:sticky lg:top-20 lg:w-56" aria-label={language === 'cn' ? '插件分类' : 'Plugin categories'}>
        <div className="flex flex-wrap gap-2 lg:flex-col">
          {[{ key: undefined, count: plugins.length }, ...categories].map(({ key, count }) => (
            <Link
              key={key ?? 'all'}
              href={pluginMarketHref(language, key)}
              aria-current={active === key ? 'page' : undefined}
              className={cn(buttonVariants({ variant: active === key ? 'default' : 'ghost', size: 'sm' }), 'justify-between')}
            >
              {key ? pluginGroups[key][language] : t.all}
              <span className="ml-2 tabular-nums opacity-70">{count}</span>
            </Link>
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md"><SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" aria-label={t.search} placeholder={t.searchPlaceholder} /></div>
          <p className="shrink-0 text-sm text-muted-foreground">{t.results(filtered.length)}</p>
        </div>
        {filtered.length > 0 ? <div className="mt-5 space-y-3">{filtered.map((plugin) => <PluginMarketCard key={plugin.id} plugin={plugin} language={language} />)}</div> : <div className="mt-5 rounded-2xl border border-dashed px-6 py-16 text-center"><SearchIcon className="mx-auto size-8 text-muted-foreground" /><h2 className="mt-4 text-lg font-semibold">{t.noResultsTitle}</h2><p className="mt-2 text-sm text-muted-foreground">{t.noResultsDescription}</p></div>}
      </div>
    </div>
  );
}

function PluginMarketCard({ plugin, language }: { plugin: PluginCard; language: SupportedLang }) {
  const t = copy[language];
  return <article id={plugin.id} className="flex scroll-mt-20 flex-col gap-5 rounded-2xl border bg-card p-5 shadow-sm transition-colors hover:border-foreground/20 target:ring-2 target:ring-ring/50 sm:flex-row sm:items-center">
    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border bg-muted"><BlocksIcon className="size-5" /></span>
    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-1.5"><h2 className="font-semibold">{plugin.name}</h2>{plugin.official ? <Badge className="gap-1"><CheckCircle2Icon className="size-3" />{t.official}</Badge> : null}{plugin.featured ? <Badge variant="secondary">{t.featured}</Badge> : null}</div><p className="mt-1 text-sm leading-6 text-muted-foreground">{plugin.description}</p><div className="mt-3 flex flex-wrap gap-1.5">{plugin.categories.map((item) => <Badge key={item} variant="outline">{item}</Badge>)}<span className="inline-flex items-center px-1 text-xs text-muted-foreground">{t.version} {plugin.version}</span><span className="inline-flex items-center px-1 text-xs text-muted-foreground">{t.requires} {plugin.minAppVersion}</span>{plugin.platforms.includes('desktop') ? <span className="inline-flex items-center gap-1 px-1 text-xs text-muted-foreground"><FolderOpenIcon className="size-3.5" />{t.desktop}</span> : null}<span className="inline-flex items-center gap-1 px-1 text-xs text-muted-foreground"><ShieldCheckIcon className="size-3.5" />{plugin.permissions.length ? `${t.permissions}: ${plugin.permissions.length}` : t.noPermissions}</span></div></div>
    <a href={`notegen://plugins/install?id=${encodeURIComponent(plugin.id)}`} className={cn(buttonVariants({ size: 'sm' }), 'shrink-0')}>{t.install}</a>
  </article>;
}
