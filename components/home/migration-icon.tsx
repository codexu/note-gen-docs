"use client"

import Image from "next/image"
import { Tooltip } from "radix-ui"
import { type ReactElement, type ReactNode, useState } from "react"

const imageBase = "https://files.seeusercontent.com/2026/12/16"
const hosted: Partial<Record<string, string>> = {
  affine: "sGp5/affine.svg",
  anytype: "6Rmb/anytype.svg",
  apacheopenoffice: "rNe6/apacheopenoffice.svg",
  bookstack: "dXx8/bookstack.svg",
  docx: "h5Lr/docx.svg",
  emacs: "j5Tz/emacs.svg",
  epub: "1dqH/epub.svg",
  evernote: "uE4x/evernote.svg",
  gitea: "pcN0/gitea.svg",
  gitee: "gKs8/gitee.svg",
  github: "Mcm0/github.png",
  gitlab: "zn6B/gitlab.svg",
  "google-docs": "4sIv/google-docs.svg",
  "google-keep-2020": "Y0tk/google-keep-2020.svg",
  "google-sheets": "q7Iy/google-sheets.svg",
  "google-slides": "5bpX/google-slides.svg",
  hackmd: "mtK0/hackmd.svg",
  hedgedoc: "Vts0/hedgedoc.svg",
  image: "mLx6/image.svg",
  inkdrop: "vlL3/inkdrop.svg",
  joplin: "gZy7/joplin.svg",
  keynote: "mA2m/keynote.svg",
  "libreoffice-calc": "I8gu/libreoffice-calc.svg",
  "libreoffice-impress": "4kdA/libreoffice-impress.svg",
  "libreoffice-writer": "ty7X/libreoffice-writer.svg",
  logseq: "3dbF/logseq.svg",
  md: "6Ixr/md.svg",
  neovim: "V9qr/neovim.svg",
  notepadplusplus: "o9Vr/notepadplusplus.svg",
  notion: "6yeH/notion.svg",
  obsidian: "bc7G/obsidian.svg",
  onenote: "1zWt/onenote.svg",
  onlyoffice: "rnM6/onlyoffice.svg",
  outline: "or0C/outline.png",
  pdf: "kR2q/pdf.svg",
  pptx: "0iQl/pptx.svg",
  roamresearch: "yF6k/roamresearch.png",
  siyuan: "2Xbu/siyuan.svg",
  stackedit: "t8He/stackedit.svg",
  "sublimetext-icon": "h7yE/sublimetext-icon.svg",
  trilium: "iXo1/trilium.png",
  vim: "hNc5/vim.svg",
  "visual-studio-code": "0maV/visual-studio-code.svg",
  vscodium: "C4xf/vscodium.svg",
  xlsx: "d0Eu/xlsx.svg",
  zedindustries: "w8Zy/zedindustries.svg",
  zettlr: "Hm0q/zettlr.svg",
  zip: "R0li/zip.svg",
}

export function MigrationMap({ children }: { children: ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={0}>
      <div className="migration-map">{children}</div>
    </Tooltip.Provider>
  )
}

export function MigrationTooltip({ name, action, children }: {
  name: string
  action?: string
  children: ReactElement
}) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={7}
          collisionPadding={12}
          aria-label={action || name}
          className="z-50 rounded-lg bg-foreground px-3 py-1.5 text-center text-xs leading-5 text-background shadow-md"
        >
          <span className="block text-sm font-semibold">{name}</span>
          {action && <span className="block opacity-80">{action}</span>}
          <Tooltip.Arrow className="fill-foreground" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function MigrationIcon({ id }: { id: string }) {
  const [failed, setFailed] = useState(false)
  const remote = !failed && hosted[id]

  return (
    <Image
      src={remote ? `${imageBase}/${remote}` : `/images/home/${id}.svg`}
      onError={remote ? () => setFailed(true) : undefined}
      alt=""
      unoptimized
      width={40}
      height={40}
      className="migration-icon"
    />
  )
}
