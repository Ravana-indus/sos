'use client'

import { useState, useEffect } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useToast } from '@/lib/hooks/use-toast'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import {
  CheckCircle,
  Clock,
  XCircle,
  MapPin,
  Phone,
  Package,
  MessageSquare,
  Mic,
} from 'lucide-react'

interface Request {
  id: number
  gs_division_id: number
  tracking_code: string
  display_name: string
  phone?: string
  address: string
  situation_description: string
  items_needed: Record<string, number>
  status: 'pending' | 'in-progress' | 'fulfilled' | 'closed'
  closure_reason?: string
  assigned_to?: string
  created_at: string
  updated_at: string
  gs_division?: {
    id: number
    name_en: string
    ds_division?: {
      id: number
      name_en: string
      district?: {
        id: number
        name_en: string
      }
    }
  }
}

interface Note {
  id: number
  request_id: number
  content: string
  coordinator_id: string
  created_at: string
}

interface RequestDetailSheetProps {
  isOpen: boolean
  onClose: () => void
  request: Request
  onUpdateStatus: (requestId: number, status: Request['status']) => void
  onCloseRequest: (requestId: number, closureReason: string) => void
}

export function RequestDetailSheet({
  isOpen,
  onClose,
  request,
  onUpdateStatus,
  onCloseRequest,
}: RequestDetailSheetProps) {
  const t = useAppTranslations()
  const { toast } = useToast()
  
  const [notes, setNotes] = useState<Note[]>([])
  const [newNote, setNewNote] = useState('')
  const [isAddingNote, setIsAddingNote] = useState(false)
  const [isLoadingNotes, setIsLoadingNotes] = useState(false)
  const [closureReason, setClosureReason] = useState('')
  const [showCloseForm, setShowCloseForm] = useState(false)
  const [isVoiceInputSupported, setIsVoiceInputSupported] = useState(false)

  // Check if voice input is supported
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsVoiceInputSupported('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
    }
  }, [])

  // Fetch notes when sheet opens
  useEffect(() => {
    if (isOpen && request) {
      fetchNotes()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, request])

  const fetchNotes = async () => {
    try {
      setIsLoadingNotes(true)
      const response = await fetch(`/api/coordinator/requests/${request.id}/notes`)
      if (!response.ok) throw new Error('Failed to fetch notes')
      const result = await response.json()
      setNotes(result.data || [])
    } catch (error) {
      console.error('Error fetching notes:', error)
    } finally {
      setIsLoadingNotes(false)
    }
  }

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      toast({
        title: t.common('error'),
        description: 'Note content cannot be empty',
        variant: 'destructive',
      })
      return
    }

    try {
      setIsAddingNote(true)
      const response = await fetch(`/api/coordinator/requests/${request.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newNote }),
      })

      if (!response.ok) throw new Error('Failed to add note')

      const result = await response.json()
      setNotes((prev) => [result.data, ...prev])
      setNewNote('')
      
      toast({
        title: t.common('success'),
        description: 'Note added successfully',
      })
    } catch (error) {
      console.error('Error adding note:', error)
      toast({
        title: t.common('error'),
        description: t.errors('generic'),
        variant: 'destructive',
      })
    } finally {
      setIsAddingNote(false)
    }
  }

  const handleVoiceInput = () => {
    if (!isVoiceInputSupported) {
      toast({
        title: t.common('error'),
        description: 'Voice input is not supported in your browser',
        variant: 'destructive',
      })
      return
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    
    if (!SpeechRecognition) return
    
    const recognition = new SpeechRecognition()
    
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setNewNote((prev) => (prev ? `${prev} ${transcript}` : transcript))
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error)
      toast({
        title: t.common('error'),
        description: 'Voice input failed. Please try again.',
        variant: 'destructive',
      })
    }

    recognition.start()
  }

  const handleCloseRequest = async () => {
    if (!closureReason.trim()) {
      toast({
        title: t.common('error'),
        description: 'Closure reason is required',
        variant: 'destructive',
      })
      return
    }

    onCloseRequest(request.id, closureReason)
    setShowCloseForm(false)
    setClosureReason('')
    onClose()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-50'
      case 'in-progress':
        return 'text-blue-600 bg-blue-50'
      case 'fulfilled':
        return 'text-green-600 bg-green-50'
      case 'closed':
        return 'text-gray-600 bg-gray-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-5 w-5" />
      case 'in-progress':
        return <Clock className="h-5 w-5" />
      case 'fulfilled':
        return <CheckCircle className="h-5 w-5" />
      case 'closed':
        return <XCircle className="h-5 w-5" />
      default:
        return null
    }
  }

  const getLocationText = () => {
    if (request.gs_division) {
      const parts = [request.gs_division.name_en]
      if (request.gs_division.ds_division) {
        parts.push(request.gs_division.ds_division.name_en)
        if (request.gs_division.ds_division.district) {
          parts.push(request.gs_division.ds_division.district.name_en)
        }
      }
      return parts.join(', ')
    }
    return 'Unknown'
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Request Details</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {/* Status Badge */}
          <div className="flex items-center justify-between">
            <span
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${getStatusColor(request.status)}`}
            >
              {getStatusIcon(request.status)}
              {request.status}
            </span>
            <span className="text-xs text-gray-400 font-mono">
              {request.tracking_code}
            </span>
          </div>

          {/* Requester Info */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Requester Information</h3>
            <div className="space-y-2">
              <div className="flex items-start gap-3">
                <div className="text-gray-600">Name:</div>
                <div className="font-medium text-gray-900">{request.display_name}</div>
              </div>
              {request.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-gray-400 mt-0.5" />
                  <div className="font-medium text-gray-900">{request.phone}</div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{request.address}</div>
                  <div className="text-sm text-gray-500 mt-1">{getLocationText()}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Situation Description */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900">Situation</h3>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {request.situation_description}
            </p>
          </div>

          {/* Items Needed */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Package className="h-5 w-5" />
              Items Needed
            </h3>
            <div className="space-y-2">
              {Object.entries(request.items_needed).map(([item, quantity]) => (
                <div
                  key={item}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <span className="text-sm font-medium text-gray-900">{item}</span>
                  <span className="text-sm text-gray-600">Qty: {quantity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Closure Reason */}
          {request.closure_reason && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">Closure Reason</h3>
              <p className="text-sm text-gray-700">{request.closure_reason}</p>
            </div>
          )}

          {/* Notes Section */}
          <div className="space-y-3">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Notes
            </h3>

            {/* Add Note Form */}
            <div className="space-y-2">
              <div className="relative">
                <Textarea
                  placeholder="Add a note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={3}
                  className="pr-12"
                />
                {isVoiceInputSupported && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="absolute right-2 top-2"
                    onClick={handleVoiceInput}
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Button
                onClick={handleAddNote}
                disabled={isAddingNote || !newNote.trim()}
                className="w-full"
              >
                {isAddingNote ? 'Adding...' : 'Add Note'}
              </Button>
            </div>

            {/* Notes Timeline */}
            <div className="space-y-3 mt-4">
              {isLoadingNotes ? (
                <div className="text-center py-4 text-sm text-gray-500">
                  Loading notes...
                </div>
              ) : notes.length === 0 ? (
                <div className="text-center py-4 text-sm text-gray-500">
                  No notes yet
                </div>
              ) : (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500"
                  >
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">
                      {note.content}
                    </p>
                    <div className="mt-2 text-xs text-gray-500">
                      {new Date(note.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Action Buttons */}
          {!showCloseForm && request.status !== 'closed' && request.status !== 'fulfilled' && (
            <div className="space-y-2 pt-4 border-t">
              {request.status === 'pending' && (
                <Button
                  onClick={() => {
                    onUpdateStatus(request.id, 'in-progress')
                    onClose()
                  }}
                  className="w-full"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Start Working on Request
                </Button>
              )}
              {request.status === 'in-progress' && (
                <Button
                  onClick={() => {
                    onUpdateStatus(request.id, 'fulfilled')
                    onClose()
                  }}
                  className="w-full"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Fulfilled
                </Button>
              )}
              <Button
                variant="outline"
                onClick={() => setShowCloseForm(true)}
                className="w-full"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Close Request
              </Button>
            </div>
          )}

          {/* Close Request Form */}
          {showCloseForm && (
            <div className="space-y-3 p-4 bg-red-50 rounded-lg border border-red-200">
              <h3 className="font-semibold text-gray-900">Close Request</h3>
              <div className="space-y-2">
                <Label htmlFor="closure-reason">Closure Reason *</Label>
                <Textarea
                  id="closure-reason"
                  placeholder="Explain why this request is being closed..."
                  value={closureReason}
                  onChange={(e) => setClosureReason(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowCloseForm(false)
                    setClosureReason('')
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleCloseRequest}
                  disabled={!closureReason.trim()}
                  className="flex-1"
                >
                  Close Request
                </Button>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="pt-4 border-t text-xs text-gray-500 space-y-1">
            <div>Created: {new Date(request.created_at).toLocaleString()}</div>
            <div>Updated: {new Date(request.updated_at).toLocaleString()}</div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
