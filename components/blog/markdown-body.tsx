import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function MarkdownBody({ body }: { body: string }) {
  return (
    <div className="blog-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          img: ({ src, alt }) =>
            typeof src === "string" && src.startsWith("https://") ? (
              // Markdown images may come from the configured object storage or external HTTPS URLs.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={alt ?? ""} loading="lazy" />
            ) : null,
          a: ({ href, children }) =>
            href?.startsWith("https://") ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  )
}
