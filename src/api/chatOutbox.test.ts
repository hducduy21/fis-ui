import { describe, expect, it, vi } from 'vitest'
import { OUTBOX_GRACE_MS, createChatOutbox, restoreFailedInput } from './chatOutbox'

function setup() {
  let t = 1000
  const deps = { publish: vi.fn(), onFailed: vi.fn(), now: () => t }
  return { deps, ob: createChatOutbox(deps), advance: (ms: number) => (t += ms) }
}

describe('createChatOutbox (BUG-046)', () => {
  it('resends a message dropped with TOKEN_EXPIRED exactly once after reconnect', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.handleError('TOKEN_EXPIRED')
    ob.handleClose()
    expect(deps.onFailed).not.toHaveBeenCalled()
    ob.flush()
    expect(deps.publish).toHaveBeenCalledTimes(2)
    expect(deps.publish).toHaveBeenLastCalledWith('c1', 'hello')
    ob.flush()
    expect(deps.publish).toHaveBeenCalledTimes(2)
  })

  it('does not resend a message the server already echoed', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.confirm('c1', 'hello')
    ob.handleError('TOKEN_EXPIRED')
    ob.flush()
    expect(deps.publish).toHaveBeenCalledTimes(1)
    expect(ob.size()).toBe(0)
  })

  it('reports the message as failed when the resend is rejected again', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.handleError('TOKEN_EXPIRED')
    ob.flush()
    ob.handleError('TOKEN_EXPIRED')
    ob.flush()
    expect(deps.publish).toHaveBeenCalledTimes(2)
    expect(deps.onFailed).toHaveBeenCalledWith({ channelId: 'c1', content: 'hello' })
  })

  it('reports queued messages as failed when the client stops (refresh failed)', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.handleError('TOKEN_EXPIRED')
    ob.handleStopped()
    expect(deps.onFailed).toHaveBeenCalledWith({ channelId: 'c1', content: 'hello' })
    ob.flush()
    expect(deps.publish).toHaveBeenCalledTimes(1)
  })

  it('reports an unconfirmed send as failed on a socket close without ERROR', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.handleClose()
    expect(deps.onFailed).toHaveBeenCalledTimes(1)
  })

  it('reports a send rejected with a non-retryable code as failed', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.handleError('UNAUTHORIZED')
    expect(deps.onFailed).toHaveBeenCalledTimes(1)
  })

  it('drops everything silently on account codes (logout follows)', () => {
    const { deps, ob } = setup()
    ob.send('c1', 'hello')
    ob.handleError('ACCOUNT_BANNED')
    ob.handleStopped()
    ob.flush()
    expect(deps.onFailed).not.toHaveBeenCalled()
    expect(deps.publish).toHaveBeenCalledTimes(1)
  })

  it('treats sends older than the grace period as delivered', () => {
    const { deps, ob, advance } = setup()
    ob.send('c1', 'old')
    advance(OUTBOX_GRACE_MS + 1)
    ob.handleError('TOKEN_EXPIRED')
    ob.flush()
    expect(deps.publish).toHaveBeenCalledTimes(1)
  })
})

describe('restoreFailedInput', () => {
  it('keeps text typed meanwhile', () => {
    expect(restoreFailedInput('', 'hello')).toBe('hello')
    expect(restoreFailedInput('next', 'hello')).toBe('hello\nnext')
  })
})
