import { beforeEach, describe, expect, it, vi } from 'vitest'

const post = vi.fn()
vi.mock('./client', () => ({ apiClient: { post: (...a: unknown[]) => post(...a), get: vi.fn() } }))

import { projectsApi } from './projects'

const file = (name: string, size: number) => new File([new Uint8Array(size)], name, { type: 'image/png' })
const sentFiles = () => (post.mock.calls[0][1] as FormData).getAll('files') as File[]

describe('projectsApi multipart files (BUG-078)', () => {
  beforeEach(() => { post.mockReset(); post.mockResolvedValue({ data: { success: true } }) })

  it('create appends only non-empty files', async () => {
    await projectsApi.create({} as never, [file('a.png', 3), file('empty.png', 0)])
    expect(sentFiles().map((f) => f.name)).toEqual(['a.png'])
  })

  it('create appends no files part when none picked', async () => {
    await projectsApi.create({} as never, undefined)
    expect(sentFiles()).toEqual([])
  })

  it('addReferences drops 0-byte files', async () => {
    await projectsApi.addReferences('p1', [file('empty.png', 0), file('b.png', 2)])
    expect(sentFiles().map((f) => f.name)).toEqual(['b.png'])
  })
})
