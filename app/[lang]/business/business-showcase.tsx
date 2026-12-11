'use client';

import type { ReactNode } from 'react';
import { FileTextIcon, ListIcon } from 'lucide-react';
import { NoteGenProviderListReplica } from '@/components/notegen/model-settings-replica';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/notegen/model-settings/ui/tabs';
import styles from './business.module.css';

const labels = {
  cn: { title: '合作展示位置', providers: '客户端服务商' },
  en: { title: 'Placement previews', providers: 'App providers' },
};

export function BusinessShowcase({ lang, readme }: { lang: 'cn' | 'en'; readme: ReactNode }) {
  const t = labels[lang];

  return (
    <Tabs
      defaultValue="providers"
      className={`app-frame ${styles.stage}`}
      data-visual
    >
      <TabsList aria-label={t.title} variant="line" className={`grid h-auto min-h-12 w-full min-w-0 grid-cols-2 gap-0 p-0 ${styles.switcher}`}>
        <TabsTrigger value="providers" className="min-h-12 px-2 after:hidden">
          <ListIcon aria-hidden="true" />
          {t.providers}
        </TabsTrigger>
        <TabsTrigger value="readme" className="min-h-12 px-2 after:hidden">
          <FileTextIcon aria-hidden="true" />
          README
        </TabsTrigger>
      </TabsList>
      <TabsContent value="providers" forceMount className={`${styles.slide} ${styles.window} ${styles.providerPreview}`}>
        <NoteGenProviderListReplica lang={lang} initialProviders={[]} providerStorefront={lang === 'cn' ? 'china' : 'global'} />
      </TabsContent>
      <TabsContent value="readme" forceMount className={`${styles.slide} ${styles.window}`}>
        {readme}
      </TabsContent>
    </Tabs>
  );
}
