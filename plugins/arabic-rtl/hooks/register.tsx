import type { Register } from 'claude-code'

/**
 * The desktop app already lays each paragraph, list item and table out by its first letter.
 * An Arabic line that opens with an English word ("**Sentry:** كل خطأ…") is therefore laid out
 * left-to-right. This mod opens every mostly-Arabic line with a right-to-left mark, invisible,
 * so the app reads it as Arabic: right-aligned, wrapped from the right, English words in place.
 * The reply is still drawn by the app's own markdown, so links, bold, code and tables all work.
 */

const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/g
const HAS_ARABIC = new RegExp(ARABIC.source)
const LATIN = /[A-Za-z]/g
const RLM = '‏'

const count = (s: string, re: RegExp): number => (s.match(re) ?? []).length

/** A line reads right-to-left when it holds at least as many Arabic letters as Latin ones. */
const isMostlyArabic = (s: string): boolean => {
  const ar = count(s, ARABIC)
  return ar > 0 && ar >= count(s, LATIN)
}

/** Puts the mark after the line's markdown openers (indent, quote, list, heading, **, `), so markdown still parses. */
const markText = (s: string): string => {
  const lead = s.match(/^(\s*(?:>\s*)*(?:[-*+]\s+|\d+[.)]\s+|#{1,6}\s+)?(?:\*\*|\*|_|`+)?)/)?.[0] ?? ''
  return lead + RLM + s.slice(lead.length)
}

/**
 * Marks each text cell of a table row; the separator row is left alone. The desktop app turns a table
 * whose first cell reads right-to-left into a right-to-left table by itself; VS Code does not, so there
 * (`flip`) the cells are also put in the opposite order to bring the first column to the right.
 */
const markRow = (row: string, flip: boolean): string => {
  const cells = row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|')
  const isRule = cells.every(c => /^\s*:?-+:?\s*$/.test(c))
  const out = isRule ? cells : cells.map(c => (c.trim() ? ` ${markText(c.trim())} ` : c))
  return '|' + (flip ? out.reverse() : out).join('|') + '|'
}

const rewrite = (text: string, flip: boolean): string => {
  const lines = text.split('\n')
  const out: string[] = []
  let inFence = false
  let i = 0
  while (i < lines.length) {
    const line = lines[i] ?? ''
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      out.push(line)
      i++
      continue
    }
    if (inFence || !line.trim()) {
      out.push(line)
      i++
      continue
    }
    if (/^\s*\|/.test(line)) {
      const table: string[] = []
      while (i < lines.length && /^\s*\|/.test(lines[i] ?? '')) table.push(lines[i++] ?? '')
      out.push(...(isMostlyArabic(table.join(' ')) ? table.map(r => markRow(r, flip)) : table))
      continue
    }
    out.push(isMostlyArabic(line) ? markText(line) : line)
    i++
  }
  return out.join('\n')
}

export const register: Register = on => {
  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    const text: string = e.props.text
    if (e.surface === 'terminal' || e.props.isSummary || !HAS_ARABIC.test(text)) return next(e)
    return next({ ...e, props: { ...e.props, text: rewrite(text, e.surface === 'vscode') } })
  })
}
