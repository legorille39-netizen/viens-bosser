import { useMemo, useRef, useState } from 'react'
import { Hand, Maximize2, Network, ZoomIn, ZoomOut } from 'lucide-react'
import { clamp, isLightColor, withAlpha } from '../lib/utils'
import EmptyState from './EmptyState'

const PALETTE = ['#8b5cf6', '#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#fb923c']

function splitLines(text, maxChars, maxLines = 2) {
  const words = String(text || '').split(/\s+/).filter(Boolean)
  const lines = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (next.length <= maxChars) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length >= maxLines) break
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (!lines.length) lines.push('…')
  if (words.join(' ').length > lines.join(' ').length) {
    lines[lines.length - 1] = `${lines[lines.length - 1].replace(/…$/, '')}…`
  }
  return lines.slice(0, maxLines)
}

function buildLayout(mindmap, accentColor) {
  const branches = (mindmap?.branches || []).map((branch, index) => ({
    ...branch,
    color: PALETTE[index % PALETTE.length] === accentColor ? accentColor : PALETTE[index % PALETTE.length],
    children: (branch.children || []).slice(0, 7),
  }))

  const rootWidth = 208
  const rootHeight = 136
  const rootX = 28
  const branchX = 298
  const branchWidth = 210
  const leafX = 558
  const leafWidth = 300
  const leafGap = 52
  const branchGap = 30

  let cursorY = 24
  const layoutBranches = branches.map((branch, index) => {
    const leafCount = branch.children.length
    const blockHeight = Math.max(66, leafCount * leafGap)
    const centerY = cursorY + blockHeight / 2
    const leaves = branch.children.map((child, childIndex) => {
      const startY = centerY - ((leafCount - 1) * leafGap) / 2
      return {
        text: child,
        x: leafX,
        y: startY + childIndex * leafGap - 22,
        width: leafWidth,
        height: 44,
        color: branch.color,
      }
    })
    const node = {
      ...branch,
      index,
      x: branchX,
      y: centerY - 33,
      width: branchWidth,
      height: 66,
      centerY,
      leaves,
      blockHeight,
    }
    cursorY += blockHeight + branchGap
    return node
  })

  const totalHeight = Math.max(440, cursorY + 12)
  const rootY = totalHeight / 2 - rootHeight / 2
  return {
    branches: layoutBranches,
    width: 900,
    height: Math.round(totalHeight),
    root: {
      x: rootX,
      y: rootY,
      width: rootWidth,
      height: rootHeight,
      centerY: rootY + rootHeight / 2,
    },
  }
}

function NodeLines({ lines, x, y, lineHeight, fontSize, fill, weight = 600, anchor = 'start', className = '' }) {
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      fontSize={fontSize}
      fontWeight={weight}
      textAnchor={anchor}
      className={`mindmap-text ${className}`}
    >
      {lines.map((line, index) => (
        <tspan key={index} x={x} dy={index === 0 ? 0 : lineHeight}>{line}</tspan>
      ))}
    </text>
  )
}

export default function MindMapSvg({ mindmap, accentColor = '#8b5cf6', height = 430 }) {
  const layout = useMemo(() => buildLayout(mindmap, accentColor), [mindmap, accentColor])
  const layoutRef = useRef(layout)
  layoutRef.current = layout
  const svgRef = useRef(null)
  const viewportRef = useRef(null)
  const pointersRef = useRef(new Map())
  const gestureRef = useRef(null)
  const transformRef = useRef({ scale: 1, x: 0, y: 0 })
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 })

  const applyTransform = (next) => {
    transformRef.current = next
    setTransform(next)
  }

  const toViewBoxPoint = (clientX, clientY) => {
    const rect = svgRef.current?.getBoundingClientRect()
    const currentLayout = layoutRef.current
    if (!rect) return { x: 0, y: 0 }
    return {
      x: ((clientX - rect.left) / rect.width) * currentLayout.width,
      y: ((clientY - rect.top) / rect.width) * currentLayout.width,
    }
  }

  const zoomAround = (focal, factor) => {
    const current = transformRef.current
    const newScale = clamp(current.scale * factor, 0.65, 4)
    const point = {
      x: (focal.x - current.x) / current.scale,
      y: (focal.y - current.y) / current.scale,
    }
    applyTransform({
      scale: newScale,
      x: focal.x - point.x * newScale,
      y: focal.y - point.y * newScale,
    })
  }

  const zoomCenter = (factor) => {
    const currentLayout = layoutRef.current
    zoomAround({ x: currentLayout.width / 2, y: currentLayout.height / 2 }, factor)
  }

  const resetZoom = () => applyTransform({ scale: 1, x: 0, y: 0 })

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const pointers = [...pointersRef.current.values()]
    if (pointers.length === 1) {
      gestureRef.current = {
        mode: 'pan',
        id: event.pointerId,
        startX: pointers[0].x,
        startY: pointers[0].y,
        origin: { ...transformRef.current },
      }
    } else if (pointers.length === 2) {
      const [first, second] = pointers
      const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
      const focal = toViewBoxPoint(midpoint.x, midpoint.y)
      const current = transformRef.current
      const distance = Math.hypot(second.x - first.x, second.y - first.y)
      const point = {
        x: (focal.x - current.x) / current.scale,
        y: (focal.y - current.y) / current.scale,
      }
      gestureRef.current = {
        mode: 'pinch',
        startDistance: Math.max(20, distance),
        startScale: current.scale,
        focalPoint: point,
      }
    } else {
      gestureRef.current = null
    }
    event.preventDefault()
  }

  const onPointerMove = (event) => {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const pointers = [...pointersRef.current.values()]
    const gesture = gestureRef.current
    if (!gesture) return

    if (gesture.mode === 'pan' && pointers.length === 1) {
      const scaleFactor = layoutRef.current.width / (svgRef.current?.getBoundingClientRect().width || 1)
      const point = pointers[0]
      applyTransform({
        scale: gesture.origin.scale,
        x: gesture.origin.x + (point.x - gesture.startX) * scaleFactor,
        y: gesture.origin.y + (point.y - gesture.startY) * scaleFactor,
      })
    } else if (gesture.mode === 'pinch' && pointers.length >= 2) {
      const [first, second] = pointers
      const distance = Math.max(20, Math.hypot(second.x - first.x, second.y - first.y))
      const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 }
      const focal = toViewBoxPoint(midpoint.x, midpoint.y)
      const newScale = clamp(gesture.startScale * (distance / gesture.startDistance), 0.65, 4)
      applyTransform({
        scale: newScale,
        x: focal.x - gesture.focalPoint.x * newScale,
        y: focal.y - gesture.focalPoint.y * newScale,
      })
    }
    event.preventDefault()
  }

  const endPointer = (event) => {
    pointersRef.current.delete(event.pointerId)
    const remaining = [...pointersRef.current.values()]
    if (remaining.length === 1) {
      gestureRef.current = {
        mode: 'pan',
        id: event.pointerId,
        startX: remaining[0].x,
        startY: remaining[0].y,
        origin: { ...transformRef.current },
      }
    } else {
      gestureRef.current = null
    }
  }

  const onWheel = (event) => {
    if (!event.ctrlKey && Math.abs(event.deltaY) < 2) return
    event.preventDefault()
    const focal = toViewBoxPoint(event.clientX, event.clientY)
    zoomAround(focal, event.deltaY < 0 ? 1.08 : 0.92)
  }

  if (!mindmap?.branches?.length) {
    return (
      <EmptyState
        icon={Network}
        title="Pas encore de carte mentale"
        text="Importe un cours pour générer une carte mentale visuelle."
      />
    )
  }

  const rootLines = splitLines(layout.root ? mindmap.title || 'Carte mentale' : '', 17, 3)
  const rootInk = isLightColor(accentColor) ? '#1a1029' : '#fff8ed'

  return (
    <div className="mindmap-wrap">
      <div className="mindmap-toolbar">
        <span className="mindmap-hint"><Hand size={15} /> Glisse et pince pour zoomer</span>
        <div className="mindmap-zoom-actions">
          <button type="button" className="icon-btn" onClick={() => zoomCenter(0.82)} aria-label="Dézoomer">
            <ZoomOut size={18} />
          </button>
          <span className="mindmap-scale">{Math.round(transform.scale * 100)} %</span>
          <button type="button" className="icon-btn" onClick={() => zoomCenter(1.22)} aria-label="Zoomer">
            <ZoomIn size={18} />
          </button>
          <button type="button" className="icon-btn" onClick={resetZoom} aria-label="Recentrer la carte">
            <Maximize2 size={18} />
          </button>
        </div>
      </div>
      <div
        ref={viewportRef}
        className="mindmap-viewport"
        style={{ height }}
        onWheel={onWheel}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="mindmap-svg"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endPointer}
          onPointerCancel={endPointer}
          onPointerLeave={endPointer}
          role="img"
          aria-label={`Carte mentale : ${mindmap.title || ''}`}
        >
          <defs>
            <linearGradient id="mindmap-root-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={accentColor} />
              <stop offset="100%" stopColor={withAlpha(accentColor, 0.58)} />
            </linearGradient>
            <filter id="mindmap-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#000" floodOpacity="0.25" />
            </filter>
            <pattern id="mindmap-dots" width="26" height="26" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1.2" fill="rgba(255,255,255,0.08)" />
            </pattern>
          </defs>

          <rect width={layout.width} height={layout.height} fill="url(#mindmap-dots)" opacity="0.65" />

          <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.scale})`}>
            {layout.branches.map((branch) => (
              <g key={`edges-${branch.index}`}>
                <path
                  d={`M ${layout.root.x + layout.root.width} ${layout.root.centerY} C ${layout.root.x + layout.root.width + 52} ${layout.root.centerY}, ${branch.x - 46} ${branch.centerY}, ${branch.x} ${branch.centerY}`}
                  fill="none"
                  stroke={branch.color}
                  strokeWidth="2.2"
                  strokeOpacity="0.55"
                />
                {branch.leaves.map((leaf, leafIndex) => (
                  <path
                    key={`leaf-edge-${leafIndex}`}
                    d={`M ${branch.x + branch.width} ${branch.centerY} C ${branch.x + branch.width + 24} ${branch.centerY}, ${leaf.x - 28} ${leaf.y + leaf.height / 2}, ${leaf.x} ${leaf.y + leaf.height / 2}`}
                    fill="none"
                    stroke={branch.color}
                    strokeWidth="1.4"
                    strokeOpacity="0.35"
                  />
                ))}
              </g>
            ))}

            <g filter="url(#mindmap-shadow)">
              <rect
                x={layout.root.x}
                y={layout.root.y}
                width={layout.root.width}
                height={layout.root.height}
                rx="28"
                fill="url(#mindmap-root-gradient)"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.2"
              />
            </g>
            <text x={layout.root.x + 24} y={layout.root.y + 30} fill={rootInk} opacity="0.72" fontSize="10" fontWeight="800" letterSpacing="1.8">
              CARTE MENTALE
            </text>
            <NodeLines
              lines={rootLines}
              x={layout.root.x + 24}
              y={layout.root.y + 60}
              lineHeight={22}
              fontSize={17}
              fill={rootInk}
              weight={800}
            />
            <text x={layout.root.x + 24} y={layout.root.y + layout.root.height - 22} fill={rootInk} opacity="0.65" fontSize="11">
              {layout.branches.length} branches
            </text>

            {layout.branches.map((branch) => {
              const branchLines = splitLines(branch.title, 22, 2)
              return (
                <g key={`branch-${branch.index}`}>
                  <title>{branch.title}</title>
                  <rect
                    x={branch.x}
                    y={branch.y}
                    width={branch.width}
                    height={branch.height}
                    rx="20"
                    fill={withAlpha(branch.color, 0.2)}
                    stroke={branch.color}
                    strokeOpacity="0.7"
                    strokeWidth="1.5"
                  />
                  <circle cx={branch.x + 22} cy={branch.centerY} r="6" fill={branch.color} />
                  <NodeLines
                    lines={branchLines}
                    x={branch.x + 40}
                    y={branch.centerY - (branchLines.length - 1) * 8 + 4}
                    lineHeight={17}
                    fontSize={13.5}
                    fill="#f8f4ff"
                    weight={700}
                  />
                </g>
              )
            })}

            {layout.branches.map((branch) => (
              branch.leaves.map((leaf, leafIndex) => {
                const lines = splitLines(leaf.text, 38, 2)
                return (
                  <g key={`leaf-${branch.index}-${leafIndex}`}>
                    <title>{leaf.text}</title>
                    <rect
                      x={leaf.x}
                      y={leaf.y}
                      width={leaf.width}
                      height={leaf.height}
                      rx="14"
                      fill="rgba(25, 15, 42, 0.94)"
                      stroke={withAlpha(branch.color, 0.35)}
                      strokeWidth="1"
                    />
                    <NodeLines
                      lines={lines}
                      x={leaf.x + 16}
                      y={leaf.y + leaf.height / 2 - (lines.length - 1) * 7 + 4}
                      lineHeight={14}
                      fontSize={11.5}
                      fill="#ded4f0"
                      weight={500}
                    />
                  </g>
                )
              })
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}
