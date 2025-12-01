import { Metadata } from 'next'
import { WifiOff } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Offline - Flood Relief Platform',
  description: 'You are currently offline',
}

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-gray-200 p-6">
            <WifiOff className="h-16 w-16 text-gray-600" />
          </div>
        </div>
        
        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          You&apos;re Offline
        </h1>
        
        <p className="mb-8 text-lg text-gray-600">
          It looks like you&apos;ve lost your internet connection.
          <br />
          Some features may not be available until you&apos;re back online.
        </p>
        
        <div className="rounded-lg bg-blue-50 p-6 text-left">
          <h2 className="mb-3 text-lg font-semibold text-blue-900">
            What you can do:
          </h2>
          <ul className="space-y-2 text-blue-800">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>View previously loaded dashboard data</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Browse cached relief information</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>
                Submit donations and requests (they&apos;ll be sent when you&apos;re back online)
              </span>
            </li>
          </ul>
        </div>
        
        <button
          onClick={() => window.location.reload()}
          className="mt-8 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Try Again
        </button>
      </div>
    </div>
  )
}
