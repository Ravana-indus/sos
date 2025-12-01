'use client'

import { ReactNode, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, X } from 'lucide-react'

interface FABAction {
  icon: ReactNode
  label: string
  onClick: () => void
}

interface FloatingActionButtonProps {
  actions?: FABAction[]
  onClick?: () => void
  icon?: ReactNode
  label?: string
  position?: 'bottom-right' | 'bottom-left'
}

export function FloatingActionButton({
  actions,
  onClick,
  icon = <Plus className="h-6 w-6" />,
  label,
  position = 'bottom-right',
}: FloatingActionButtonProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const handleMainClick = () => {
    if (actions && actions.length > 0) {
      setIsExpanded(!isExpanded)
    } else if (onClick) {
      onClick()
    }
  }

  const handleActionClick = (action: FABAction) => {
    action.onClick()
    setIsExpanded(false)
  }

  const positionClasses = {
    'bottom-right': 'bottom-20 right-4 lg:bottom-6 lg:right-6',
    'bottom-left': 'bottom-20 left-4 lg:bottom-6 lg:left-6',
  }

  return (
    <div className={`fixed z-40 ${positionClasses[position]}`}>
      {/* Expanded actions */}
      {isExpanded && actions && actions.length > 0 && (
        <div className="mb-4 flex flex-col gap-3">
          {actions.map((action, index) => (
            <Button
              key={index}
              onClick={() => handleActionClick(action)}
              className="h-12 min-w-[48px] gap-2 rounded-full shadow-lg"
              size="lg"
            >
              {action.icon}
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          ))}
        </div>
      )}

      {/* Main FAB */}
      <Button
        onClick={handleMainClick}
        className="h-14 w-14 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95"
        size="icon"
        aria-label={label || 'Action button'}
      >
        {isExpanded ? <X className="h-6 w-6" /> : icon}
      </Button>
    </div>
  )
}
