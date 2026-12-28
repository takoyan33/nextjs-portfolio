import type { ComponentPropsWithoutRef, ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export interface PortfolioMarkdownHeading {
  id: string
  level: number
  text: string
}

const headingTextToId = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}_ -]/gu, "")
    .trim()
    .replace(/\s+/g, "-") || "section"

const createHeadingIdFactory = () => {
  const counts = new Map<string, number>()

  return (text: string) => {
    const slug = headingTextToId(text)
    const count = (counts.get(slug) ?? 0) + 1
    counts.set(slug, count)
    return `markdown-${slug}${count > 1 ? `-${count}` : ""}`
  }
}

/**
 * Neon登録時などに改行が失われ、Markdownが1行に潰れた本文を復元する。
 *
 * 改行が空白に潰れた本文では、段落の区切りが空白2つ以上、見出しや
 * リスト項目の区切りが空白1つになっていることが多い。その形を検出した
 * ときだけブロック境界に改行を戻す。通常の改行入りMarkdownはそのまま
 * 返し、正規化済みの本文に再適用しても変わらない（冪等）。
 */
export const normalizePortfolioMarkdown = (body: string): string => {
  const hasCollapsedBlockMarker =
    /(?:^|\s)#{1,6}\s+\S/.test(body) ||
    /(?:^|\s)-\s+\S/.test(body) ||
    /!\[[^\]]*\]\([^)]*\)/.test(body)
  const lineCount = body.split(/\r?\n/).filter((line) => line.trim()).length
  const looksCollapsed =
    hasCollapsedBlockMarker &&
    lineCount <= 3 &&
    (!body.includes("\n") || /\S {2,}#{1,6}\s/.test(body) || /\S {2,}-\s/.test(body))

  if (!looksCollapsed) return body

  return (
    body
      .replace(/\r\n?/g, "\n")
      // 段落の区切り（空白2つ以上）を段落改行に戻す
      .replace(/[ \t　]{2,}/g, "\n\n")
      // 行中に埋もれた見出しの前で改行する
      .replace(/([^\n])[ \t]+(#{1,6}[ \t]+)/g, "$1\n\n$2")
      // 見出しの直後に続く本文・リストを次の行へ送る
      .replace(/^(#{1,6}[ \t]+[^\n]*?)[ \t]+(?=-\s|!\[[^\]]*\]\()/gm, "$1\n\n")
      // 画像の前後で段落を分ける
      .replace(/([^\n])[ \t]+(!\[[^\]]*\]\([^)]*\))/g, "$1\n\n$2")
      .replace(/(!\[[^\]]*\]\([^)]*\))[ \t]+(?=[^\n])/g, "$1\n\n")
      // 文末に続くリストの開始位置で改行する
      .replace(/([。：:])[ \t]+-[ \t]+(?=\S)/g, "$1\n\n- ")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .split("\n")
      // 1行に並んだリスト項目を1項目1行に戻す
      .map((line) => (/^[ \t]*-[ \t]+/.test(line) ? line.replace(/[ \t]+-[ \t]+/g, "\n- ") : line))
      .join("\n")
  )
}

const removeInlineMarkdown = (text: string) =>
  text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim()

export const extractPortfolioMarkdownHeadings = (body: string): PortfolioMarkdownHeading[] => {
  const headings: PortfolioMarkdownHeading[] = []
  const nextHeadingId = createHeadingIdFactory()
  let fenceCharacter: "`" | "~" | null = null
  const lines = normalizePortfolioMarkdown(body).split(/\r?\n/)

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const fence = line.trimStart().match(/^(`{3,}|~{3,})/)
    if (fence) {
      const character = fence[1][0] as "`" | "~"
      if (!fenceCharacter) fenceCharacter = character
      else if (fenceCharacter === character) fenceCharacter = null
      continue
    }
    if (fenceCharacter) continue

    const match = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (match) {
      const text = removeInlineMarkdown(match[2])
      if (text) headings.push({ id: nextHeadingId(text), level: match[1].length, text })
      continue
    }

    const setextMatch = lines[index + 1]?.match(/^\s{0,3}(=+|-+)\s*$/)
    const text = removeInlineMarkdown(line)
    if (setextMatch && text) {
      headings.push({ id: nextHeadingId(text), level: setextMatch[1][0] === "=" ? 1 : 2, text })
      index += 1
    }
  }

  return headings
}

const reactNodeToText = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(reactNodeToText).join("")
  if (node && typeof node === "object" && "props" in node) {
    return reactNodeToText((node.props as { children?: ReactNode }).children)
  }
  return ""
}

const isSafeUrl = (url: unknown): url is string =>
  typeof url === "string" &&
  (url.startsWith("https://") || url.startsWith("/") || url.startsWith("#"))

export const PortfolioMarkdownBody = ({ body }: { body: string }) => {
  const normalizedBody = normalizePortfolioMarkdown(body)
  const headings = extractPortfolioMarkdownHeadings(normalizedBody)
  const nextFallbackHeadingId = createHeadingIdFactory()
  let headingIndex = 0
  const createHeading = (Tag: "h1" | "h2" | "h3" | "h4" | "h5" | "h6") =>
    function MarkdownHeading({ children, ...props }: ComponentPropsWithoutRef<"h2">) {
      const id =
        headings[headingIndex]?.id ?? nextFallbackHeadingId(reactNodeToText(children) || "section")
      headingIndex += 1
      return (
        <Tag {...props} id={id}>
          {children}
        </Tag>
      )
    }

  return (
    <div className="portfolioDetail__markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: createHeading("h1"),
          h2: createHeading("h2"),
          h3: createHeading("h3"),
          h4: createHeading("h4"),
          h5: createHeading("h5"),
          h6: createHeading("h6"),
          a: ({ href, children, ...props }: ComponentPropsWithoutRef<"a">) =>
            isSafeUrl(href) ? (
              <a {...props} href={href} rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
          img: ({ src, alt, ...props }: ComponentPropsWithoutRef<"img">) =>
            isSafeUrl(src) ? (
              // Markdown images can use an administrator-configured external image host.
              // eslint-disable-next-line @next/next/no-img-element
              <img {...props} src={src} alt={alt ?? ""} loading="lazy" />
            ) : null,
        }}
      >
        {normalizedBody}
      </ReactMarkdown>
    </div>
  )
}
