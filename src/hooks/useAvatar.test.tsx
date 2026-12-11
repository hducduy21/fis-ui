import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { apiClient } from '../api/client'
import { useAvatar } from './useAvatar'

describe('useAvatar (BUG-049)', () => {
  let get: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:avatar')
    get = vi.spyOn(apiClient, 'get').mockResolvedValue({ data: new Blob(['x']) })
  })
  afterEach(() => {
    get.mockRestore()
  })

  it('does not request the avatar when avatarUrl is null and returns the fallback', async () => {
    const { result } = renderHook(() => useAvatar('u-none', null))
    await Promise.resolve()
    expect(get).not.toHaveBeenCalled()
    expect(result.current.src).toBeNull()
  })

  it('a later consumer without avatarUrl does not request a user known to have none', async () => {
    renderHook(() => useAvatar('u-none-2', null))
    renderHook(() => useAvatar('u-none-2'))
    await Promise.resolve()
    expect(get).not.toHaveBeenCalled()
  })

  it('requests the avatar when avatarUrl is set', async () => {
    const { result } = renderHook(() => useAvatar('u-has', 'https://cdn/x.png'))
    await waitFor(() => expect(result.current.src).toBe('blob:avatar'))
    expect(get).toHaveBeenCalledTimes(1)
    expect(get).toHaveBeenCalledWith('/api/users/u-has/avatar', { responseType: 'blob' })
  })

  it('refetch after an upload loads the new avatar even if avatarUrl was null', async () => {
    const { result } = renderHook(() => useAvatar('u-upload', null))
    expect(get).not.toHaveBeenCalled()
    result.current.refetch()
    await waitFor(() => expect(result.current.src).toBe('blob:avatar'))
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('makes no request before the profile (user id) is known', async () => {
    renderHook(() => useAvatar(undefined, undefined))
    await Promise.resolve()
    expect(get).not.toHaveBeenCalled()
  })
})
