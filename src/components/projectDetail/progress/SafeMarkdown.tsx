import Markdown, { type Components } from 'react-markdown'

const components: Components = {
  // A URL the default transform refused (`javascript:` ...) arrives empty: keep only the text.
  a: ({ href, children }) =>
    href ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-(--blue-600)">
        {children}
      </a>
    ) : (
      <span>{children}</span>
    ),
  // No remote requests from uploaded content: an image becomes its description.
  img: ({ alt }) => <span>{alt}</span>,
  // Headings stay below the epic's own title.
  h1: ({ children }) => <h4 className="mt-4 mb-2 text-[17px] font-bold">{children}</h4>,
  h2: ({ children }) => <h5 className="mt-4 mb-2 text-[15px] font-bold">{children}</h5>,
  h3: ({ children }) => <h6 className="mt-3 mb-1.5 text-[14px] font-bold">{children}</h6>,
  h4: ({ children }) => <h6 className="mt-3 mb-1.5 text-[13.5px] font-semibold">{children}</h6>,
  p: ({ children }) => <p className="my-2">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal pl-5">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-0 border-l-2 border-solid border-(--app-border) pl-3 text-(--app-ink2)">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-2 overflow-x-auto rounded-lg bg-(--app-bg) p-3 text-[12.5px]">
      {children}
    </pre>
  ),
  code: ({ children }) => <code className="font-mono">{children}</code>,
}

/** Markdown from the uploaded progress file: raw HTML is dropped, unsafe URLs are removed. */
export function SafeMarkdown({ content }: { content: string }) {
  return (
    <div className="min-w-0 text-[14px] leading-relaxed wrap-anywhere text-(--app-ink)">
      <Markdown skipHtml components={components}>
        {content}
      </Markdown>
    </div>
  )
}
