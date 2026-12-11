import { ArrowUpRightIcon, FileTextIcon } from 'lucide-react';
import styles from './business.module.css';

function httpsUrl(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value.replaceAll('&amp;', '&'));
    return url.protocol === 'https:' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function splitCells(row: string) {
  return row.trim().slice(1, -1).split(/(?<!\\)\|/).map(cell => cell.trim().replaceAll('\\|', '|'));
}

function providerContent(source: string) {
  const htmlLink = source.match(/^<a\s+href=["']([^"']+)["'][^>]*>(.*)<\/a>$/i);
  const markdownLink = source.match(/^\[(.*)\]\(([^)]+)\)$/);
  const label = htmlLink?.[2] ?? markdownLink?.[1] ?? source;
  const markdownImage = label.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  const htmlImage = label.match(/^<img\s[^>]*>/i)?.[0];
  const image = httpsUrl(markdownImage?.[2] ?? htmlImage?.match(/\bsrc=["']([^"']+)["']/i)?.[1]);
  const name = markdownImage?.[1] ?? htmlImage?.match(/\balt=["']([^"']+)["']/i)?.[1] ?? label;
  return { name, image, href: httpsUrl(htmlLink?.[1] ?? markdownLink?.[2]) };
}

async function loadSponsorTable(file: 'README.md' | 'README.zh-CN.md') {
  try {
    const response = await fetch(`https://raw.githubusercontent.com/codexu/note-gen/dev/${file}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const source = await response.text();
    const sponsorSection = source.split(/^##[ \t]+/m).find(section => /\bSponsors?\b|赞助/i.test(section.split('\n', 1)[0]));
    if (!sponsorSection) return null;

    const [title, ...lines] = sponsorSection.split('\n');
    const [heading, separator, ...rows] = lines.filter(line => /^\s*\|.*\|\s*$/.test(line));
    if (!heading || !separator || !rows.length) return null;
    const [providerHeading, descriptionHeading] = splitCells(heading);
    const entries = rows.map(splitCells).filter(([provider, description]) => provider && description);
    return { title: title.trim(), providerHeading, descriptionHeading, entries };
  } catch {
    return null;
  }
}

export async function ReadmePreview({ lang }: { lang: 'cn' | 'en' }) {
  const file = lang === 'cn' ? 'README.zh-CN.md' : 'README.md';
  const table = await loadSponsorTable(file);

  return (
    <>
      <div className={styles.previewBar}>
        <FileTextIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="min-w-0 flex-1 font-mono text-xs sm:text-sm">{file}</span>
        <a
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
          href={`https://github.com/codexu/note-gen/blob/dev/${file}#-sponsor`}
        >
          {lang === 'cn' ? '查看 README' : 'View README'}<ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
        </a>
      </div>
      {table ? (
        <div className={`px-4 py-4 sm:px-5 ${styles.readmeBody}`}>
          <h2 className="mb-3 text-base font-semibold tracking-tight">{table.title}</h2>
          <div className="overflow-hidden rounded-md border">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th scope="col" className="w-[32%] px-3 py-2 font-medium">{table.providerHeading}</th>
                  <th scope="col" className="border-l px-3 py-2 font-medium">{table.descriptionHeading}</th>
                </tr>
              </thead>
              <tbody>
                {table.entries.map(([provider, description]) => {
                  const { name, image, href } = providerContent(provider);
                  const label = image
                    ? <img src={image} alt={name} className="block h-auto w-40 max-w-full rounded-sm" loading="lazy" />
                    : name;
                  return (
                    <tr key={provider} className="border-t">
                      <td className="px-3 py-2.5 align-top wrap-anywhere">
                        {href ? <a className="inline-block rounded-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring" href={href}>{label}</a> : label}
                      </td>
                      <td className="whitespace-pre-line border-l px-3 py-2.5 leading-5 text-muted-foreground wrap-anywhere">
                        {description.replace(/<br\s*\/?>/gi, '\n').split(/(\*\*[^*]+\*\*)/g).map((part, index) => (
                          part.startsWith('**') ? <strong key={index} className="font-semibold text-foreground">{part.slice(2, -2)}</strong> : part
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="px-4 py-6 text-sm text-muted-foreground">
          {lang === 'cn' ? '暂时无法读取 README，可通过上方链接查看原文。' : 'The README preview is temporarily unavailable. Use the link above to open it.'}
        </p>
      )}
    </>
  );
}
