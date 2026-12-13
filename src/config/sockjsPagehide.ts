/**
 * BUG-071: `sockjs-client` adds an `unload` listener on import, which the browser's Permissions-Policy
 * blocks with a console error. The build swaps it for `pagehide`; a page kept in the back/forward
 * cache (`persisted`) is not being unloaded, so its sockets are left alone.
 */
const TARGET = "module.exports.attachEvent('unload', unloadTriggered);"
const REPLACEMENT =
  "module.exports.attachEvent('pagehide', function(e) { if (!e || !e.persisted) unloadTriggered(); });"

const SOCKJS_EVENT_MODULE = /sockjs-client[\\/]lib[\\/]utils[\\/]event\.js$/

/** New source of the sockjs event module, `null` for any other module. */
export function replaceSockjsUnload(code: string, id: string): string | null {
  if (!SOCKJS_EVENT_MODULE.test(id)) return null
  if (!code.includes(TARGET)) {
    throw new Error('[sockjs-pagehide] unload listener not found: sockjs-client changed')
  }
  return code.replace(TARGET, REPLACEMENT)
}
