import "@/styles/page/_blog.scss"

/** Blogページの読み込み中表示（素朴なスケルトン） */
const BlogLoading = () => (
  <main aria-busy="true">
    <div className="blog__layout max_width">
      <div>
        <div className="blog-skeleton__title" />
        <div className="blog__List" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="blog-skeleton__card" />
          ))}
        </div>
      </div>
    </div>
    <span className="sr-only" role="status">
      ブログ記事を読み込んでいます
    </span>
  </main>
)

export default BlogLoading
