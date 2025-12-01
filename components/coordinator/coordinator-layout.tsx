'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/contexts/auth-context'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { ProtectedRoute } from './protected-route'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  LayoutDashboard,
  Package,
  HandHeart,
  MapPin,
  Truck,
  MessageSquare,
  User,
  LogOut,
  Menu,
} from 'lucide-react'
import { useToast } from '@/lib/hooks/use-toast'

interface CoordinatorLayoutProps {
  children: React.ReactNode
}

export function CoordinatorLayout({ children }: CoordinatorLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, role, assignedAreas, signOut } = useAuth()
  const t = useAppTranslations()
  const { toast } = useToast()

  // Don't wrap login page with protected route
  if (pathname?.includes('/login')) {
    return <>{children}</>
  }

  const handleLogout = async () => {
    try {
      await signOut()
      toast({
        title: t.common('success'),
        description: t.auth('logoutSuccess'),
      })
      router.push('/coordinator/login')
    } catch (error) {
      console.error('Logout error:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    }
  }

  const navigation = [
    {
      name: t.coordinator('title'),
      href: '/coordinator/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: t.need('title'),
      href: '/coordinator/needs',
      icon: Package,
    },
    {
      name: t.donation('title'),
      href: '/coordinator/donations',
      icon: HandHeart,
    },
    {
      name: t.collectionPoint('title'),
      href: '/coordinator/collection-points',
      icon: MapPin,
    },
    {
      name: t.dispatch('title'),
      href: '/coordinator/dispatches',
      icon: Truck,
    },
    {
      name: t.request('title'),
      href: '/coordinator/requests',
      icon: MessageSquare,
    },
  ]

  const getAssignedAreasText = () => {
    if (!assignedAreas) return t.coordinator('assignedAreas')
    
    const areas = []
    if (assignedAreas.districts?.length) {
      areas.push(`${assignedAreas.districts.length} ${t.district('title')}`)
    }
    if (assignedAreas.ds_divisions?.length) {
      areas.push(`${assignedAreas.ds_divisions.length} ${t.dsDivision('dsDivisions')}`)
    }
    if (assignedAreas.gs_divisions?.length) {
      areas.push(`${assignedAreas.gs_divisions.length} ${t.gsDivision('title')}`)
    }
    
    return areas.join(', ') || t.coordinator('assignedAreas')
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Mobile Header */}
        <header className="sticky top-0 z-50 bg-white border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between px-4 h-16">
            <h1 className="text-lg font-semibold text-gray-900">
              {t.coordinator('title')}
            </h1>
            
            {/* Mobile Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user?.email}</p>
                    <p className="text-xs text-gray-500 capitalize">{role}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {navigation.map((item) => (
                  <DropdownMenuItem
                    key={item.href}
                    onClick={() => router.push(item.href)}
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.name}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  {t.auth('logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Desktop Sidebar */}
        <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
          <div className="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
            {/* Logo/Title */}
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-bold text-gray-900">
                {t.coordinator('title')}
              </h1>
            </div>

            {/* User Profile */}
            <div className="mt-5 px-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                    <User className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">
                    {user?.email}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">{role}</p>
                </div>
              </div>
              
              {/* Assigned Areas */}
              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  {t.coordinator('assignedAreas')}
                </p>
                <p className="mt-1 text-sm text-gray-900">
                  {getAssignedAreasText()}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="mt-5 flex-1 px-2 space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={`
                      w-full group flex items-center px-2 py-2 text-sm font-medium rounded-md
                      ${
                        isActive
                          ? 'bg-blue-50 text-blue-600'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <item.icon
                      className={`
                        mr-3 flex-shrink-0 h-5 w-5
                        ${isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'}
                      `}
                    />
                    {item.name}
                  </button>
                )
              })}
            </nav>

            {/* Logout Button */}
            <div className="flex-shrink-0 px-2 pb-2">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onClick={handleLogout}
              >
                <LogOut className="mr-3 h-5 w-5" />
                {t.auth('logout')}
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:pl-64">
          <div className="py-6 px-4 sm:px-6 lg:px-8">{children}</div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:hidden">
          <div className="grid grid-cols-4 gap-1 px-2 py-2">
            {navigation.slice(0, 4).map((item) => {
              const isActive = pathname === item.href
              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={`
                    flex flex-col items-center justify-center py-2 px-1 rounded-lg
                    ${isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-600'}
                  `}
                >
                  <item.icon className="h-6 w-6" />
                  <span className="text-xs mt-1 font-medium truncate w-full text-center">
                    {item.name.split(' ')[0]}
                  </span>
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </ProtectedRoute>
  )
}
