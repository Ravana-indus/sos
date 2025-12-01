'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/lib/hooks/use-toast'
import { useAuth } from '@/lib/contexts/auth-context'

export function LoginForm() {
  const router = useRouter()
  const t = useAppTranslations()
  const { toast } = useToast()
  const { signIn } = useAuth()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
  }>({})

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {}

    if (!email) {
      newErrors.email = t.errors('required')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = t.errors('invalidEmail')
    }

    if (!password) {
      newErrors.password = t.errors('required')
    } else if (password.length < 6) {
      newErrors.password = t.errors('minLength').replace('{min}', '6')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      await signIn(email, password)
      
      toast({
        title: t.common('success'),
        description: t.auth('loginSuccess'),
      })

      // Redirect to coordinator dashboard
      router.push('/coordinator/dashboard')
      router.refresh()
    } catch (error: unknown) {
      console.error('Login error:', error)
      
      toast({
        title: t.common('error'),
        description: error instanceof Error ? error.message : t.auth('loginError'),
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <div className="space-y-4">
        {/* Email Input */}
        <div>
          <Label htmlFor="email" className="text-base font-medium">
            {t.auth('email')}
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 h-12 text-base"
            placeholder="coordinator@example.com"
            disabled={isLoading}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <p id="email-error" className="mt-1 text-sm text-red-600">
              {errors.email}
            </p>
          )}
        </div>

        {/* Password Input */}
        <div>
          <Label htmlFor="password" className="text-base font-medium">
            {t.auth('password')}
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 h-12 text-base"
            placeholder="••••••••"
            disabled={isLoading}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          {errors.password && (
            <p id="password-error" className="mt-1 text-sm text-red-600">
              {errors.password}
            </p>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full h-12 text-base font-medium"
        disabled={isLoading}
      >
        {isLoading ? t.common('loading') : t.auth('login')}
      </Button>
    </form>
  )
}
