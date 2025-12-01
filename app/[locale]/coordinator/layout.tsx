import { CoordinatorLayout } from '@/components/coordinator/coordinator-layout'

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CoordinatorLayout>{children}</CoordinatorLayout>
}
