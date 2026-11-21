import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CloudIcon,
  FilesIcon,
  LayersIcon,
  ServerIcon,
  UsersIcon,
} from 'lucide-react';

import { MarkdownSyncDemo } from '@/components/self-hosted/markdown-sync-demo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { getPageAlternates, normalizeLang, siteConfig } from '@/lib/seo';
import { isSelfHostedEnabled } from '@/lib/self-hosted';

const repositoryUrl = 'https://github.com/codexu/note-gen-server';
const officialSyncUrl = 'https://sync.notegen.top/';
const textLink = 'inline-flex w-fit items-center gap-1.5 text-sm font-medium underline underline-offset-4';

const content = {
  cn: {
    title: 'NoteGen 同步与自托管',
    description: '在桌面和手机之间同步 Markdown、附件和选中的个人数据。使用 NoteGen 运营的官方测试服务，或在自己的服务器上部署同一套开源服务。',
    optionsLabel: '同步方式',
    official: {
      title: '官方同步（测试版）',
      description: '在网页上登录并管理账号和设备。在 NoteGen 客户端选择官方同步，确认工作区和个人数据范围后即可开始同步。',
      action: '打开官方同步（测试版）',
      guide: '官方同步配置指南',
    },
    selfHosted: {
      title: '自建服务器',
      description: '在自己的服务器上运行 NoteGen Server，由你管理注册、存储和备份。连接时使用该实例的账号。',
      action: '阅读自托管部署文档',
      guide: '自建服务器连接指南',
    },
    demo: {
      title: '跨设备同步演示',
      description: '手机更新笔记里的晚餐安排后，桌面端会收到同一段文字。',
    },
    capabilities: {
      title: '可以同步哪些内容？',
      items: [
        ['工作区文件', '同步 Markdown 笔记和工作区内的附件。离线时先在本机保存，重新联网后继续同步。'],
        ['个人数据', '按需选择记录、标签、画布、会话、消息和记忆等数据。各设备可分别选择同步范围。'],
        ['共享工作区', '邀请成员加入工作区并分配角色。成员可以按权限查看或编辑共享笔记和画布。'],
      ],
    },
    deployment: {
      title: '部署自己的同步服务',
      steps: [
        ['运行服务', '在 Linux 服务器安装 Docker Compose，按部署文档启动测试镜像和 PostgreSQL。远程访问使用 HTTPS。'],
        ['初始化实例', '在浏览器打开实例地址，创建管理员账号并设置注册方式。'],
        ['连接 NoteGen', '打开「设置 → 同步配置 → NoteGen 同步 → 自建服务器」，填写服务器地址，再核对首次同步的数据。'],
      ],
    },
    data: {
      title: '密钥与备份',
      encryption: '同步内容以加密形式保存在所连接的实例。默认密钥由服务端托管，实例可以恢复内容密钥。',
      backup: '两种服务目前都处于测试阶段。请保留本地 Markdown 和独立备份。自建实例还需同时备份 PostgreSQL 和附件，并验证恢复。',
      serviceDetails: '官方测试服务说明',
    },
    links: {
      label: '相关链接',
      source: '服务端源码',
      issue: '反馈部署问题',
      providers: '其他同步方式',
    },
  },
  en: {
    title: 'NoteGen Sync and Self-Hosting',
    description: 'Sync Markdown notes, attachments, and selected personal data across desktop and mobile. Use the official beta service run by NoteGen or deploy the same open-source server yourself.',
    optionsLabel: 'Sync options',
    official: {
      title: 'Official Sync (Beta)',
      description: 'Sign in on the web to manage your account and devices. In the NoteGen app, choose Official Sync, then select a workspace and the personal data to sync.',
      action: 'Open Official Sync (Beta)',
      guide: 'Official Sync setup guide',
    },
    selfHosted: {
      title: 'Self-hosted server',
      description: 'Run NoteGen Server on your own infrastructure and manage registration, storage, and backups. Sign in with an account on that instance.',
      action: 'Read the self-hosting guide',
      guide: 'Connect to a self-hosted server',
    },
    demo: {
      title: 'See sync across devices',
      description: 'In this demo, a dinner reservation typed on the phone appears in the same note on desktop.',
    },
    capabilities: {
      title: 'What can you sync?',
      items: [
        ['Workspace files', 'Sync Markdown notes and workspace attachments. Offline changes are saved locally and sync when you reconnect.'],
        ['Personal data', 'Choose which records, tags, canvases, conversations, messages, and memories to sync. Each device can use its own selection.'],
        ['Shared workspaces', 'Invite members and assign roles. Members can view or edit shared notes and canvases according to their permissions.'],
      ],
    },
    deployment: {
      title: 'Deploy your own sync server',
      steps: [
        ['Run the server', 'Install Docker Compose on a Linux server and follow the guide to start the beta image and PostgreSQL. Use HTTPS for remote access.'],
        ['Initialize the instance', 'Open the instance URL in a browser, create an administrator account, and set its registration policy.'],
        ['Connect NoteGen', 'Open Settings → Sync → NoteGen Sync → Self-hosted server, enter the server URL, and review what will sync the first time.'],
      ],
    },
    data: {
      title: 'Keys and backups',
      encryption: 'The instance you connect to stores encrypted sync content. By default, the server manages the keys and can recover content keys.',
      backup: 'Both options are currently experimental. Keep local Markdown files and separate backups. If you self-host, back up PostgreSQL and attachments together and verify that they can be restored.',
      serviceDetails: 'About the official beta service',
    },
    links: {
      label: 'Related links',
      source: 'Server source code',
      issue: 'Report a deployment issue',
      providers: 'Other sync options',
    },
  },
} as const;

const capabilityIcons = [FilesIcon, LayersIcon, UsersIcon];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  if (!isSelfHostedEnabled) notFound();

  const { lang } = await params;
  const language = normalizeLang(lang);
  const t = content[language];
  const pathname = '/self-hosted';

  return {
    title: t.title,
    description: t.description,
    alternates: getPageAlternates(language, pathname),
    openGraph: {
      title: t.title,
      description: t.description,
      url: `/${language}${pathname}`,
      siteName: siteConfig.name,
      type: 'website',
      locale: language === 'cn' ? 'zh_CN' : 'en_US',
      alternateLocale: language === 'cn' ? ['en_US'] : ['zh_CN'],
    },
    twitter: {
      card: 'summary',
      title: t.title,
      description: t.description,
    },
  };
}

export default async function SelfHostedPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  if (!isSelfHostedEnabled) notFound();

  const { lang } = await params;
  const language = normalizeLang(lang);
  const t = content[language];
  const docsPath = `/${language}/docs`;
  const syncOptions = [
    { ...t.official, icon: CloudIcon, href: `${docsPath}/guides/notegen-sync` },
    { ...t.selfHosted, icon: ServerIcon, href: `${docsPath}/guides/self-hosted-client` },
  ];

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-16 sm:px-6 md:gap-20 md:py-24">
        <div className="flex flex-col gap-8">
          <header className="flex max-w-4xl flex-col items-start gap-5">
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
              {t.title}
            </h1>
            <p className="max-w-3xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {t.description}
            </p>
            <div className="grid w-full gap-3 sm:flex sm:flex-wrap">
              <Button size="lg" asChild>
                <a href={officialSyncUrl}>
                  {t.official.action}
                  <ArrowUpRightIcon aria-hidden="true" data-icon="inline-end" />
                </a>
              </Button>
              <Button size="lg" asChild>
                <Link href={`${docsPath}/self-hosted`}>
                  {t.selfHosted.action}
                  <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          </header>

          <section aria-label={t.optionsLabel} className="grid gap-4 md:grid-cols-2">
            {syncOptions.map(({ title, description, guide, href, icon: Icon }) => (
              <Card key={title} className="gap-4 shadow-none">
                <CardHeader>
                  <h2 className="flex items-center gap-2 text-base font-semibold">
                    <Icon aria-hidden="true" className="size-4" />
                    {title}
                  </h2>
                  <CardDescription className="leading-6">{description}</CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <Link href={href} className={textLink}>
                    {guide}
                    <ArrowRightIcon aria-hidden="true" className="size-4" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </section>
        </div>

        <section aria-labelledby="sync-demo-title" className="flex flex-col gap-7">
          <div className="flex max-w-3xl flex-col gap-2">
            <h2 id="sync-demo-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.demo.title}</h2>
            <p className="leading-7 text-muted-foreground">{t.demo.description}</p>
          </div>
          <MarkdownSyncDemo lang={language} />
        </section>

        <section aria-labelledby="sync-capabilities-title" className="flex flex-col gap-6">
          <h2 id="sync-capabilities-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.capabilities.title}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {t.capabilities.items.map(([title, description], index) => {
              const Icon = capabilityIcons[index];
              return (
                <Card key={title} className="shadow-none">
                  <CardHeader className="gap-3">
                    <Icon aria-hidden="true" className="size-5" />
                    <h3 className="font-semibold">{title}</h3>
                    <CardDescription className="leading-6">{description}</CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="sync-deployment-title" className="grid items-start gap-8 border-t pt-10 md:grid-cols-[1.15fr_1fr] md:gap-12">
          <div className="flex flex-col gap-5">
            <h2 id="sync-deployment-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.deployment.title}</h2>
            <ol className="list-decimal space-y-4 pl-5 marker:font-semibold">
              {t.deployment.steps.map(([title, description]) => (
                <li key={title} className="pl-1">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{description}</p>
                </li>
              ))}
            </ol>
            <Link href={`${docsPath}/self-hosted`} className={textLink}>
              {t.selfHosted.action}
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <aside aria-labelledby="sync-data-title" className="rounded-xl border bg-muted/35 p-6">
            <h2 id="sync-data-title" className="text-lg font-semibold">{t.data.title}</h2>
            <div className="mt-3 flex flex-col gap-3 text-sm leading-6 text-muted-foreground">
              <p>{t.data.encryption}</p>
              <p>{t.data.backup}</p>
            </div>
            <a href={`${officialSyncUrl}service/`} className={`${textLink} mt-4`}>
              {t.data.serviceDetails}
              <ArrowUpRightIcon aria-hidden="true" className="size-4" />
            </a>
          </aside>
        </section>

        <nav aria-label={t.links.label} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-6">
          <a href={repositoryUrl} className={textLink}>{t.links.source}</a>
          <a href={`${repositoryUrl}/issues`} className={textLink}>{t.links.issue}</a>
          <Link href={`${docsPath}/settings/sync`} className={textLink}>{t.links.providers}</Link>
        </nav>
      </div>
    </main>
  );
}
