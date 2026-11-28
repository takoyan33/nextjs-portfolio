import { expect, test } from "vitest"

const api = "http://localhost:3001/api/v1"

test("MSW は公開記事だけを一覧で返し、本文は詳細で返す", async () => {
  const list = await fetch(`${api}/posts`).then((response) => response.json())
  expect(list.data.map((post: { slug: string }) => post.slug)).toContain("sample-freeform-post")
  expect(list.data.map((post: { slug: string }) => post.slug)).not.toContain("sample-draft-post")
  expect(list.data[0]).not.toHaveProperty("body_markdown")

  const detail = await fetch(`${api}/posts/sample-freeform-post`).then((response) =>
    response.json(),
  )
  expect(detail.data.body_markdown).toContain("![画面1]")
  expect(detail.data.body_markdown).toContain("![画面2]")
  expect((await fetch(`${api}/posts/sample-draft-post`)).status).toBe(404)
})

test("MSW でブログの新規入稿と更新を再現できる", async () => {
  const createdResponse = await fetch(`${api}/admin/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      post: {
        title: "新規記事",
        slug: "new-post",
        body_markdown: "### 見出し",
        status: "draft",
        summary: "",
        cover_image_url: null,
      },
    }),
  })
  expect(createdResponse.status).toBe(201)
  const created = (await createdResponse.json()).data
  const updatedResponse = await fetch(`${api}/admin/posts/${created.id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ post: { status: "published" } }),
  })
  expect(updatedResponse.status).toBe(200)
  expect((await updatedResponse.json()).data.status).toBe("published")
})
