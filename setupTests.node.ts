import { vi } from "vitest"

// server-only のモック（DOM不要なnode環境プロジェクト用）
vi.mock("server-only", () => ({}))
