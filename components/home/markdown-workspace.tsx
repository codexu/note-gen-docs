import Image from "next/image"
import type { CSSProperties } from "react"
import appIcon from "@/public/notegen-app-icon.png"
import { MigrationIcon, MigrationMap, MigrationTooltip } from "./migration-icon"
import { SectionHeading } from "./section-heading"

type Language = "cn" | "en"

function migrationSources(lang: Language) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const apps = t("其他笔记软件", "other-note-apps")
  const markdown = t("导入-markdown", "import-markdown")
  const notion = t("导入-notion-zip", "import-a-notion-zip")
  const convert = t("将办公文档转换为-markdown", "convert-office-documents-to-markdown")
  const open = t("打开本地 .md 文件夹", "Open a local .md folder")
  const exportMd = t("先导出 Markdown", "Export Markdown first")
  const exportPdf = t("先导出 PDF", "Export as PDF")
  const repo = t("打开本地仓库中的 .md 文件", "Open local .md files from the repository")
  const source = (id: string, name: string, action: string, anchor = apps) =>
    ({ id, name, action, anchor })
  const document = (id: string, name: string, preparation?: string) => {
    const action = preparation
      ? t(`${preparation}，再由 NoteGen 转成 Markdown`, `${preparation}, then let NoteGen convert it to Markdown`)
      : t("NoteGen 会在导入时自动转成 Markdown", "NoteGen converts it to Markdown on import")
    return source(id, name, action, convert)
  }

  return [
    {
      label: t("笔记软件和编辑器", "Note apps and editors"),
      rows: [
        [
          source("emacs", "Emacs", open),
          source("affine", "AFFiNE", t("导出单篇文档", "Export a document")),
          source("anytype", "Anytype", exportMd),
          source("inkdrop", "Inkdrop", exportMd),
        ],
        [
          source("vim", "Vim", open),
          source("trilium", "Trilium", exportMd),
          source("siyuan", t("思源笔记", "SiYuan"), exportMd),
          source("logseq", "Logseq", open, "logseq"),
          source("joplin", "Joplin", exportMd, "joplin"),
        ],
        [
          source("zedindustries", "Zed", open),
          source("sublimetext-icon", "Sublime Text", open),
          source("visual-studio-code", "VS Code", open),
          source("zettlr", "Zettlr", open),
          source("notion", "Notion", t("导入 Markdown/CSV 导出包", "Import a Markdown & CSV ZIP"), notion),
          source("obsidian", "Obsidian", t("打开仓库文件夹", "Open your vault folder"), "obsidian"),
        ],
        [
          source("neovim", "Neovim", open),
          source("roamresearch", "Roam Research", exportMd),
          source("bookstack", "BookStack", exportMd),
          source("hedgedoc", "HedgeDoc", exportMd),
          source("hackmd", "HackMD", exportMd),
        ],
        [
          source("notepadplusplus", "Notepad++", open),
          source("vscodium", "VSCodium", open),
          source("stackedit", "StackEdit", exportMd),
          source("outline", "Outline", exportMd),
        ],
      ],
    },
    {
      label: t("文档、导出文件和本地仓库", "Documents, exports and local repositories"),
      rows: [
        [
          source("gitee", "Gitee", repo),
          source("gitlab", "GitLab", repo),
          source("github", "GitHub", repo),
          source("gitea", "Gitea", repo),
        ],
        [
          document("evernote", "Evernote", exportPdf),
          document("onenote", "OneNote", exportPdf),
          source("google-keep-2020", "Google Keep", t("复制到 Google 文档后导出", "Copy to Google Docs, then export")),
          document("apacheopenoffice", "OpenOffice", t("保存为 OpenDocument", "Save as OpenDocument")),
          document("onlyoffice", "ONLYOFFICE", t("保存为 Office 文档", "Save in an Office format")),
        ],
        [
          source("md", "Markdown", t("导入 .md 文件和图片", "Import .md files and images"), markdown),
          document("docx", "Word"),
          document("xlsx", "Excel"),
          document("pptx", "PowerPoint"),
          document("pdf", t("文字版 PDF", "Text-based PDF")),
          document("epub", "EPUB"),
        ],
        [
          source("google-docs", "Google Docs", exportMd),
          document("google-sheets", "Google Sheets", t("先下载为 XLSX", "Download as XLSX")),
          document("google-slides", "Google Slides", t("先下载为 PPTX", "Download as PPTX")),
          document("keynote", "Keynote", t("先导出 PPTX", "Export as PPTX")),
          source("zip", "Notion ZIP", t("导入笔记和图片", "Import notes and images"), notion),
        ],
        [
          document("libreoffice-writer", "OpenDocument · ODT"),
          document("libreoffice-calc", "OpenDocument · ODS"),
          document("libreoffice-impress", "OpenDocument · ODP"),
          source("image", t("图片", "Images"), t("随 .md 文件导入", "Import alongside .md files"), markdown),
        ],
      ],
    },
  ]
}

function MigrationRoute({ row, count }: { row: number; count: number }) {
  const end = 50 + ((count - 1) / 2 - row) * (100 - 64 / (count - 1))
  return (
    <span aria-hidden className="migration-route" style={{ "--end": `${end}%` } as CSSProperties}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={`M0 50 C55 50 45 ${end} 100 ${end}`} />
      </svg>
    </span>
  )
}

export function MarkdownWorkspace({ lang }: { lang: Language }) {
  const t = (cn: string, en: string) => lang === "en" ? en : cn
  const guide = `/${lang}/docs/guides/import-migration`

  return (
    <section id="markdown" className="scroll-mt-14 border-t">
      <div className="home-bounds">
        <SectionHeading
          title={t("零成本迁移到 NoteGen", "Switch to NoteGen at no cost")}
          description={t(
            "Markdown 笔记可以直接打开。Word 文档、表格、电子书等文件可批量导入，NoteGen 会自动将它们转成 Markdown。",
            "Open your Markdown notes directly. When you import other supported files, individually or in batches, NoteGen automatically converts them to Markdown."
          )}
        />
        <div className="home-rule home-rails home-pad home-grid-panel">
          <MigrationMap>
            {migrationSources(lang).map(({ label, rows }) => (
              <div key={label} className="migration-bank" role="group" aria-label={label}>
                {rows.map((row, i) => (
                  <div key={row[0].id} className="migration-row">
                    <div className="migration-icons">
                      {row.map(({ id, name, action, anchor }) => (
                        <MigrationTooltip key={id} name={name} action={action}>
                          <a className="migration-tile" href={`${guide}#${anchor}`} aria-label={name}>
                            <MigrationIcon id={id} />
                          </a>
                        </MigrationTooltip>
                      ))}
                    </div>
                    <MigrationRoute row={i} count={rows.length} />
                  </div>
                ))}
                <svg aria-hidden className="migration-mobile-paths" viewBox="0 0 360 60" preserveAspectRatio="none">
                  {[30, 90, 150, 210, 270, 330].map((x, i) => (
                    <path key={x} d={`M${x} 0 C${x} 35 ${155 + i * 10} 25 ${155 + i * 10} 60`} />
                  ))}
                </svg>
              </div>
            ))}
            <MigrationTooltip name="NoteGen">
              <Image alt="NoteGen" src={appIcon} width={112} height={112} unoptimized className="migration-destination" />
            </MigrationTooltip>
          </MigrationMap>
        </div>
      </div>
    </section>
  )
}
