function renderInline(text, keyPrefix) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${keyPrefix}-b-${index}`}>{part.slice(2, -2)}</strong>
    }
    return <span key={`${keyPrefix}-t-${index}`}>{part}</span>
  })
}

export default function RichText({ text, className = '' }) {
  if (!text) return null
  const lines = String(text).split(/\n+/)
  const blocks = []
  let list = null
  let ordered = false

  const flushList = () => {
    if (!list) return
    const items = list
    blocks.push(
      ordered
        ? <ol key={`ol-${blocks.length}`}>{items.map((item, index) => <li key={index}>{renderInline(item, `li-${index}`)}</li>)}</ol>
        : <ul key={`ul-${blocks.length}`}>{items.map((item, index) => <li key={index}>{renderInline(item, `li-${index}`)}</li>)}</ul>,
    )
    list = null
    ordered = false
  }

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim()
    if (!line) {
      flushList()
      return
    }
    const bullet = line.match(/^[-•*]\s+(.+)$/)
    if (bullet) {
      if (list && ordered) flushList()
      if (!list) list = []
      list.push(bullet[1])
      return
    }
    const numbered = line.match(/^\d+[.)]\s+(.+)$/)
    if (numbered) {
      if (list && !ordered) flushList()
      if (!list) list = []
      ordered = true
      list.push(numbered[1])
      return
    }
    flushList()
    const heading = line.match(/^#{1,3}\s+(.+)$/)
    if (heading) {
      blocks.push(<h4 key={`h-${index}`}>{renderInline(heading[1], `h-${index}`)}</h4>)
      return
    }
    blocks.push(<p key={`p-${index}`}>{renderInline(line, `p-${index}`)}</p>)
  })
  flushList()

  return <div className={`rich-text ${className}`}>{blocks}</div>
}
