import type { Metadata } from 'next';
import { Suspense } from 'react';
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  GithubIcon,
  ServerCogIcon,
  Settings2Icon,
  ShieldCheckIcon,
} from 'lucide-react';
import { CopyRecommendationButton } from '@/components/marketing/copy-recommendation-button';
import { Button } from '@/components/ui/button';
import { normalizeLang, siteConfig } from '@/lib/seo';
import { BusinessShowcase } from './business-showcase';
import { ContactCopyCard } from './contact-copy-card';
import { PartnershipRulesDialog } from './partnership-rules-dialog';
import { ReadmePreview } from './readme-preview';
import styles from './business.module.css';

const content = {
  cn: {
    meta: {
      title: 'NoteGen 商务合作 - 开源捐赠与 AI 平台合作',
      description: '通过捐赠或赞助支持 NoteGen 开源项目，可联系安排 GitHub 仓库和官网支持者展示；中转站等 AI 平台还可在应用内模型配置页面展示。',
    },
    title: 'NoteGen 商务合作',
    description: '模型服务商可申请客户端预设和 GitHub README 展示。也欢迎通过开源赞助、免费模型或服务支持参与 NoteGen 的维护。',
    applicationAction: '查看申请材料',
    contactAction: '联系合作',
    readmeLoading: '正在读取 README…',
    sections: {
      available: {
        title: '合作方式',
        items: [
          {
            title: 'AI 平台与模型服务合作',
            description: '适用于 API 中转站、模型服务平台和云厂商。',
            detail: '适用于 API 中转站、模型服务平台和云厂商的模型服务，例如硅基流动、火山引擎等。合作展示 200 元/月起，可在 GitHub 仓库和官网支持者区域展示；也可在 NoteGen 应用内的模型配置页面展示平台信息并提供配置模板。中转站合作需提供可追踪的 AFF 链接，返佣比例不低于 10%。',
          },
          {
            title: '开源赞助',
            description: '通过赞助支持 NoteGen 的持续开发与维护。',
            detail: '个人、团队或企业可通过任意金额的捐赠支持 NoteGen 的持续开发与维护。不设最低金额或其他合作门槛；完成捐赠后，即可提交名称、产品介绍和链接，在 GitHub 仓库和官网支持者区域展示。',
          },
          {
            title: '模型与服务支持',
            description: '为用户提供免费模型，或提供 NoteGen 接入所需服务。',
            detail: '适用于愿意为 NoteGen 用户提供免费模型、模型额度或其他免费使用权益的服务方，也适用于提供 NoteGen 接入确有必要的 API、基础设施或兼容性支持。确认支持内容后，可在 GitHub 仓库和官网支持者区域公开致谢。',
          },
        ],
      },
      terms: {
        title: '合作规则',
        description: 'AI 平台与模型服务合作、开源赞助、模型与服务支持分别独立执行，不相互抵扣。合作开始前，双方确认各自的展示范围、费用、起止时间和所需素材。',
        triggerText: '查看合作规则',
        dialogDescription: '以下规则仅适用于这一类合作。',
        items: [
          {
            title: 'AI 平台与模型服务合作',
            description: '合作展示 200 元/月起，包含 GitHub 仓库和官网支持者区域的同步展示。模型配置模板或应用内模型配置页展示的范围与素材在合作前确认。中转站需另行提供返佣不低于 10% 的 AFF 链接，AFF 收益不抵扣合作展示费用。',
          },
          {
            title: '排序方式',
            description: 'GitHub 仓库和官网支持者区域按当前合作期的月赞助金额从高到低同步排序；同金额按该合作期的赞助确认时间先后排序。应用内合作展示的范围与顺序在合作前确认。',
          },
          {
            title: '展示期限与续费',
            description: '展示按约定的起止时间执行，到期未续费将移除合作展示。续费后按新合作期的月赞助金额和续费确认时间重新排序，原有位置不作保留承诺。',
          },
          {
            title: 'AFF 返佣与归因',
            description: '中转站需提供可追踪的 AFF（推广返佣）链接，返佣比例不低于 10%。合作前需确认返佣按充值额、实际消费额或其他口径计算，是否覆盖后续消费，以及归因有效期、跨设备归因和重复邀请的处理方式。结算周期、最低提现金额、退款扣回规则及数据核对方式一并确认。',
          },
          {
            title: '内容审核与调整',
            description: '合作方需提供真实的名称、简介、链接和服务说明，内容应与 AI、开发者工具或 NoteGen 用户需求相关。NoteGen 保留审核与调整展示内容的权利，不接受违法、误导或存在明显安全风险的服务；合作期间出现此类问题，可暂停或移除展示。',
          },
          {
            title: '合作标识',
            description: '付费展示会标注合作或赞助关系，AFF 链接会标明推广返佣。应用内合作信息仅出现在模型配置页面，方便用户知情选择服务。',
          },
          {
            title: '非现金服务支持',
            description: '合作方可为 NoteGen 用户提供免费模型、模型额度或其他免费使用权益，也可提供 NoteGen 接入确有必要的 API、基础设施或兼容性支持，不受现金赞助门槛限制。双方确认支持内容、期限和致谢方式；如需模型配置模板或应用内展示，仍需满足服务质量、接入兼容性和用户权益等要求。',
          },
        ],
      },
      boundary: {
        title: '应用内展示范围',
        description:
          '除模型配置页面中的 AI 平台信息与配置模板外，软件内的任何页面和流程均不允许任何形式的广告。',
        note: '模型配置页的信息仅用于帮助用户了解和接入模型服务，不干扰日常使用。',
      },
      application: {
        title: '模型服务商接入申请',
        description: '可申请客户端模型服务商预设、GitHub 中英文 README 展示，或同时申请两项。复制模板填写所选项目，再通过下方联系方式发送。审核时会确认展示范围，赞助标识在双方确认赞助合作后添加。',
        copyText: '复制申请模板',
        copiedText: '已复制申请模板',
        groups: [
          {
            title: '基础信息',
            fields: [
              { label: '申请位置', hint: '客户端预设 / README 展示 / 两项都申请' },
              { label: '合作类型', hint: '普通服务商 / 有意洽谈赞助合作' },
              { label: '中英文服务商名称', hint: '例如「硅基流动」和「SiliconFlow」。' },
              { label: '服务商标识', hint: '建议使用稳定的英文小写标识，例如 siliconflow。' },
              { label: '官网', hint: '提供完整的 HTTPS 链接。' },
              { label: '注册链接或 API Key 获取页', hint: '提供完整的 HTTPS 链接。如需推广归因，请保留推广参数。' },
            ],
          },
          {
            title: '客户端预设',
            fields: [
              { label: 'OpenAI 兼容 API Base URL', hint: '例如 https://api.siliconflow.cn/v1。只需提供接口地址，无需发送 API Key。' },
              { label: '客户端图标', hint: '建议提供 128 × 128 或更大的方形 PNG、WebP 或 SVG，例如 siliconflow-icon.webp。优先使用缩小后仍清晰的品牌标志。' },
              { label: '中英文优惠短句（可选）', hint: '分别提供用于模型设置页的简短文案。' },
              { label: '优惠条件和有效期（可选）', hint: '如有限定范围、领取门槛或截止日期，请一起说明。' },
            ],
          },
          {
            title: 'README 展示',
            fields: [
              { label: '中文简介', hint: '用 1–2 句说明服务用途和支持的能力。' },
              { label: '英文简介', hint: '提供对应的英文文案。' },
              { label: '中英文横幅（可选）', hint: '建议尺寸 640 × 256，展示宽度约 160 px。例如 siliconflow-readme-cn.png 和 siliconflow-readme-en.png。两版共用一张请注明。也可以用服务商名称链接。' },
            ],
          },
        ],
        note: '图片可发附件，也可提供无需登录的 HTTPS 图片直链。后续更新请注明服务商、展示位置和新内容，例如「硅基流动，更新客户端图标，中英文共用，附件 siliconflow-icon.webp」。',
        fieldSeparator: '：',
      },
      contact: {
        title: '联系方式',
        description: '请说明合作类型和期望的展示位置。模型服务商可以直接发送填写好的申请模板。',
        items: [
          {
            label: '微信',
            value: 'xu461229187',
            type: 'wechat',
          },
          {
            label: '电话',
            value: '15711379055',
            type: 'phone',
          },
          {
            label: 'Gmail 邮箱',
            value: 'xu461229187@gmail.com',
            type: 'email',
          },
          {
            label: 'QQ 邮箱',
            value: '461229187@qq.com',
            type: 'email',
          },
        ],
        copyText: '复制',
        copiedText: '已复制',
      },
    },
  },
  en: {
    meta: {
      title: 'NoteGen Partnerships - Open Source Donations and AI Platforms',
      description: 'Support NoteGen through donations or sponsorships and arrange recognition on GitHub and the website. AI platforms can also appear in the app’s model settings.',
    },
    title: 'NoteGen partnerships',
    description: 'Model providers can apply for an in-app preset and a GitHub README listing. You can also support NoteGen through sponsorship, free models, or services.',
    applicationAction: 'See application requirements',
    contactAction: 'Contact NoteGen',
    readmeLoading: 'Loading README…',
    sections: {
      available: {
        title: 'Partnership options',
        items: [
          {
            title: 'AI platform and model service partnerships',
            description: 'For API gateways, model platforms, and cloud providers.',
            detail: 'For API gateways, model service platforms, and cloud providers offering model services. Partnership placements start at CNY 200 per month and can appear in the GitHub repository and website supporter area; partners can also provide platform information and configuration templates in NoteGen’s model settings. API gateway partnerships require a trackable affiliate link with a commission rate of at least 10%.',
          },
          {
            title: 'Open source sponsorship',
            description: 'Support NoteGen’s ongoing development and maintenance.',
            detail: 'Individuals, teams, and companies can support NoteGen’s ongoing development and maintenance with a donation of any amount. There is no minimum or other partnership requirement; after donating, submit a name, product introduction, and link for recognition in the GitHub repository and website supporter area.',
          },
          {
            title: 'Model and service support',
            description: 'Offer free models to users or services needed for NoteGen integration.',
            detail: 'For providers offering NoteGen users free models, model credits, or other free access benefits, as well as services that provide APIs, infrastructure, or compatibility support genuinely needed for NoteGen integration. Once the support is confirmed, the partner can receive public recognition in the GitHub repository and website supporter area.',
          },
        ],
      },
      terms: {
        title: 'Partnership terms',
        description: 'AI platform and model service partnerships, open source sponsorship, and model and service support operate independently and do not offset one another. Before a partnership begins, both parties confirm the scope, fees, dates, and materials for the relevant type.',
        triggerText: 'View partnership terms',
        dialogDescription: 'These terms apply only to this partnership type.',
        items: [
          {
            title: 'AI platform and model service partnerships',
            description: 'Partnership placements start at CNY 200 per month and include matching placements in the GitHub repository and website supporter area. The scope and materials for model configuration templates or in-app model settings placements are agreed before launch. API gateways must separately provide an affiliate link with a commission rate of at least 10%; affiliate income does not offset placement fees.',
          },
          {
            title: 'Placement order',
            description: 'The GitHub repository and website supporter area use the same order: monthly sponsorship amount for the current term, highest first; equal amounts are ordered by sponsorship confirmation time for that term, earliest first. The scope and order of in-app partner placements are agreed before the partnership begins.',
          },
          {
            title: 'Duration and renewal',
            description: 'Placements run for the agreed dates and are removed if they expire without renewal. Renewed placements are reordered using the monthly amount for the new term and the renewal confirmation time. Previous positions are not guaranteed.',
          },
          {
            title: 'Affiliate commission and attribution',
            description: 'API gateways must provide a trackable affiliate link with a commission rate of at least 10%. Before launch, both parties confirm whether commission is based on top-ups, actual spending, or another basis, whether subsequent spending qualifies, and how attribution windows, cross-device attribution, and competing referrals work. Settlement frequency, minimum payout, refund deductions, and reporting reconciliation must also be agreed.',
          },
          {
            title: 'Content review and changes',
            description: 'Partners must provide accurate names, descriptions, links, and service information relevant to AI, developer tools, or NoteGen users. NoteGen reserves the right to review and adjust placement content and does not accept unlawful, misleading, or clearly unsafe services. Placements may be suspended or removed if such issues arise during the partnership.',
          },
          {
            title: 'Partnership disclosure',
            description: 'Paid placements will identify the partnership or sponsorship, and affiliate links will disclose referral commissions. In-app partner information appears only in model settings so users can make an informed choice.',
          },
          {
            title: 'Non-cash service support',
            description: 'Partners can offer NoteGen users free models, model credits, or other free access benefits, or provide APIs, infrastructure, or compatibility support genuinely needed for NoteGen integration. These partnerships are not subject to a cash sponsorship minimum. Both parties confirm the support, duration, and recognition method. Model configuration templates and in-app placements must still meet service quality, integration compatibility, and user benefit requirements.',
          },
        ],
      },
      boundary: {
        title: 'In-app placements',
        description:
          'No form of advertising is allowed anywhere in the app except AI platform information and configuration templates in model settings.',
        note: 'Model settings information exists only to help users understand and connect model services without interrupting everyday use.',
      },
      application: {
        title: 'Model provider application',
        description: 'Apply for a preset in NoteGen’s model settings, a listing in the Chinese and English GitHub READMEs, or both. Copy the template, fill in the relevant fields, and send it using one of the contact methods below. We confirm placement during review and add a sponsor label once both parties agree to a sponsorship.',
        copyText: 'Copy application template',
        copiedText: 'Application template copied',
        groups: [
          {
            title: 'Provider details',
            fields: [
              { label: 'Requested placement', hint: 'In-app preset / README listing / both' },
              { label: 'Partnership type', hint: 'Provider listing / interested in discussing sponsorship' },
              { label: 'Provider names in Chinese and English', hint: 'For example, 硅基流动 and SiliconFlow.' },
              { label: 'Provider ID', hint: 'Use a stable lowercase ID such as siliconflow.' },
              { label: 'Website', hint: 'Provide the full HTTPS URL.' },
              { label: 'Registration or API key page', hint: 'Provide the full HTTPS URL with any required referral parameters.' },
            ],
          },
          {
            title: 'In-app model provider preset',
            fields: [
              { label: 'OpenAI-compatible API base URL', hint: 'For example, https://api.siliconflow.cn/v1. Send the URL only. Keep your API key private.' },
              { label: 'In-app icon', hint: 'A square PNG, WebP, or SVG at 128 × 128 or larger is recommended, such as siliconflow-icon.webp. Use a logo that remains legible at small sizes.' },
              { label: 'Short offer copy in Chinese and English (optional)', hint: 'Provide a short line for each language for the model settings page.' },
              { label: 'Offer terms and expiry (optional)', hint: 'Include any eligibility requirements, claim conditions, and end date.' },
            ],
          },
          {
            title: 'README listing',
            fields: [
              { label: 'Chinese description', hint: 'Describe the service and what it supports in one or two sentences.' },
              { label: 'English description', hint: 'Provide the corresponding English copy.' },
              { label: 'Chinese and English banners (optional)', hint: 'We recommend 640 × 256 for display at about 160 px wide. Name the files clearly, for example siliconflow-readme-cn.png and siliconflow-readme-en.png. Tell us if both versions should use the same image. A linked provider name also works.' },
            ],
          },
        ],
        note: 'Attach images or provide direct HTTPS image links that open without signing in. For later edits, specify the provider, placement, and replacement, for example “SiliconFlow, update the in-app icon for both languages, attached as siliconflow-icon.webp.”',
        fieldSeparator: ': ',
      },
      contact: {
        title: 'Contact',
        description: 'Tell us what kind of partnership you’re looking for and where you’d like to appear. Model providers can send the completed application template.',
        items: [
          {
            label: 'WeChat',
            value: 'xu461229187',
            type: 'wechat',
          },
          {
            label: 'Phone',
            value: '15711379055',
            type: 'phone',
          },
          {
            label: 'Gmail',
            value: 'xu461229187@gmail.com',
            type: 'email',
          },
          {
            label: 'QQ Email',
            value: '461229187@qq.com',
            type: 'email',
          },
        ],
        copyText: 'Copy',
        copiedText: 'Copied',
      },
    },
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const language = normalizeLang(lang);
  const t = content[language];

  return {
    title: t.meta.title,
    description: t.meta.description,
    other: { 'page-type': 'software', 'site-kind': 'software' },
    alternates: {
      canonical: `/${language}/business`,
      languages: {
        'zh-CN': '/cn/business',
        en: '/en/business',
        'x-default': '/cn/business',
      },
    },
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      url: `/${language}/business`,
      siteName: siteConfig.name,
      type: 'website',
      locale: language === 'cn' ? 'zh_CN' : 'en_US',
      alternateLocale: language === 'cn' ? ['en_US'] : ['zh_CN'],
    },
    twitter: {
      card: 'summary',
      title: t.meta.title,
      description: t.meta.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function BusinessPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const language = normalizeLang(lang);
  const t = content[language];
  const cooperationIcons = [Settings2Icon, GithubIcon, ServerCogIcon];
  const [
    aiPlatformRules,
    orderRules,
    durationRules,
    affiliateRules,
    reviewRules,
    disclosureRules,
    serviceSupportRules,
  ] = t.sections.terms.items;
  const cooperationRules = [
    [aiPlatformRules, orderRules, durationRules, affiliateRules, reviewRules, disclosureRules],
    [],
    [serviceSupportRules, reviewRules, disclosureRules],
  ];
  const application = t.sections.application;
  const applicationTemplate = application.groups.map(({ title, fields }) => [
    title,
    ...fields.map(({ label }) => `${label}${application.fieldSeparator}`),
  ].join('\n')).join('\n\n');

  return (
    <main data-type="software" className="min-h-screen bg-background text-foreground">
      <section data-enter className={`hero border-b ${styles.hero}`} aria-labelledby="business-title">
        <div className={`wrap ${styles.wrap} grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14 lg:py-24`}>
          <div className={`min-w-0 ${styles.intro}`}>
            <h1 id="business-title" className="max-w-[12ch] text-balance text-[clamp(3rem,6vw,5.5rem)] font-semibold leading-[1.05] tracking-[-0.055em]">
              {t.title}
            </h1>
            <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
              {t.description}
            </p>
            <div className="mt-8 grid gap-3 min-[480px]:flex min-[480px]:flex-wrap">
              <Button asChild size="lg" className={`min-h-11 ${styles.action}`}>
                <a href="#provider-application">{t.applicationAction}<ArrowDownIcon aria-hidden="true" /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className={`min-h-11 ${styles.action}`}>
                <a href="#business-contact">{t.contactAction}<ArrowRightIcon aria-hidden="true" /></a>
              </Button>
            </div>
          </div>

          <BusinessShowcase
            lang={language}
            readme={(
              <Suspense fallback={<p role="status" className="p-5 text-sm text-muted-foreground">{t.readmeLoading}</p>}>
                <ReadmePreview lang={language} />
              </Suspense>
            )}
          />
        </div>
      </section>

      <section aria-labelledby="business-options" className={`wrap ${styles.wrap} py-16 sm:py-24`}>
        <h2 id="business-options" className={styles.heading}>{t.sections.available.title}</h2>
        <div className="mt-8 divide-y border-y">
          {t.sections.available.items.map((item, index) => {
            const Icon = cooperationIcons[index];
            return (
              <div key={item.title} className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-x-4 gap-y-4 py-6 md:grid-cols-[2.75rem_minmax(0,1fr)_auto] md:items-center">
                <span className="grid size-11 place-items-center rounded-lg border bg-muted/45">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-1 max-w-lg text-sm leading-6 text-muted-foreground">{item.description}</p>
                </div>
                <div className="col-start-2 md:col-start-3">
                  <PartnershipRulesDialog
                    title={item.title}
                    description={item.detail}
                    triggerText={t.sections.terms.triggerText}
                    items={cooperationRules[index]}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-8 flex items-start gap-3 text-sm leading-6">
          <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="max-w-3xl">
            <h3 className="font-medium">{t.sections.boundary.title}</h3>
            <p className="mt-1 text-muted-foreground">{t.sections.boundary.description} {t.sections.boundary.note}</p>
          </div>
        </div>
      </section>

      <section id="provider-application" aria-labelledby="provider-application-title" className={`scroll-mt-20 border-y ${styles.application}`} data-moment="application-disclosure">
        <div className={`wrap ${styles.wrap} grid items-start gap-10 py-16 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14`}>
          <div>
            <h2 id="provider-application-title" className={styles.heading}>{application.title}</h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{application.description}</p>
            <div className="mt-6 [&>button]:min-h-11">
              <CopyRecommendationButton
                text={applicationTemplate}
                label={application.copyText}
                copiedLabel={application.copiedText}
              />
            </div>
            <p className="mt-6 max-w-md text-sm leading-6 text-muted-foreground">{application.note}</p>
          </div>
          <div className="min-w-0 overflow-hidden rounded-xl border bg-card">
            {application.groups.map(({ title, fields }, index) => (
              <details key={title} className="group border-b last:border-b-0" open={index === 0 ? true : undefined}>
                <summary className={`flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 text-base font-semibold outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6 ${styles.summary}`}>
                  {title}
                  <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <dl className="grid gap-4 border-t px-5 py-5 text-sm sm:px-6">
                  {fields.map(({ label, hint }) => (
                    <div key={label}>
                      <dt className="font-medium">{label}</dt>
                      <dd className="mt-1 wrap-anywhere leading-6 text-muted-foreground">{hint}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="business-contact" aria-labelledby="business-contact-title" className={`wrap ${styles.wrap} grid scroll-mt-20 items-start gap-8 py-16 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14`}>
        <div>
          <h2 id="business-contact-title" className={styles.heading}>{t.sections.contact.title}</h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">{t.sections.contact.description}</p>
        </div>
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {t.sections.contact.items.map((item) => (
            <ContactCopyCard
              key={item.label}
              label={item.label}
              value={item.value}
              type={item.type}
              copyText={t.sections.contact.copyText}
              copiedText={t.sections.contact.copiedText}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
