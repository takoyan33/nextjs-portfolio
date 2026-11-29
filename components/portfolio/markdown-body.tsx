import type { ComponentPropsWithoutRef } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

const isSafeUrl = (url: unknown): url is string =>
  typeof url === "string" &&
  (url.startsWith("https://") || url.startsWith("/") || url.startsWith("#"))

export const PortfolioMarkdownBody = ({ body }: { body: string }) => (
  <div className="portfolioDetail__markdown">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      skipHtml
      components={{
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
