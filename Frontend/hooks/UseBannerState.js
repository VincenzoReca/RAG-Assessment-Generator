import { useState } from 'react'

export function useBannerState() {
  const [isExpanded, setIsExpanded] = useState(false)
  const toggle = () => setIsExpanded(prev => !prev)
  const expand = () => setIsExpanded(true)
  const collapse = () => setIsExpanded(false)
  
  return { isExpanded, toggle, expand, collapse }
}