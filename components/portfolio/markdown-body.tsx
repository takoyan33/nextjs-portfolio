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
  const lines = body.split(/\r?\n/)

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
  const headings = extractPortfolioMarkdownHeadings(body)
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
        {body}
      </ReactMarkdown>
    </div>
  )
}
