import { describe, expect, it } from 'vitest'
import source from '../../node_modules/sockjs-client/lib/utils/event.js?raw'
import { replaceSockjsUnload } from './sockjsPagehide'

const ID = '/repo/node_modules/sockjs-client/lib/utils/event.js'

describe('replaceSockjsUnload', () => {
  it('replaces the unload listener of the installed sockjs-client', () => {
    const out = replaceSockjsUnload(source, ID)
    expect(out).not.toContain("attachEvent('unload'")
    expect(out).toContain("attachEvent('pagehide'")
  })

  it('ignores other modules', () => {
    expect(replaceSockjsUnload(source, '/repo/src/utils/event.js')).toBeNull()
  })

  it('fails when the listener is gone, so an upgrade is noticed', () => {
    expect(() => replaceSockjsUnload('nothing here', ID)).toThrow(/sockjs-pagehide/)
  })
})
