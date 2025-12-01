'use client'

import { useState, useRef } from 'react'
import { BottomSheet } from '@/components/mobile/bottom-sheet'
import { Button } from '@/components/ui/button'
import { useAppTranslations } from '@/lib/hooks/use-translations'
import { uploadDeliveryProof } from '@/lib/api/donations'
import { Camera, Upload, X } from 'lucide-react'
import Image from 'next/image'

interface DeliveryProofUploadProps {
  isOpen: boolean
  onClose: () => void
  donationId: number
  onSuccess?: () => void
}

export function DeliveryProofUpload({
  isOpen,
  onClose,
  donationId,
  onSuccess,
}: DeliveryProofUploadProps) {
  const t = useAppTranslations()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      setError(t.errors('invalidFileType'))
      return
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setError(t.errors('fileTooLarge'))
      return
    }

    setSelectedFile(file)
    setError(null)

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string)
      }
      reader.readAsDataURL(file)
    } else {
      setPreviewUrl(null)
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleCameraCapture = () => {
    cameraInputRef.current?.click()
  }

  const handleChooseFile = () => {
    fileInputRef.current?.click()
  }

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (cameraInputRef.current) cameraInputRef.current.value = ''
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      setError(t.errors('required'))
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      await uploadDeliveryProof(donationId, selectedFile)
      
      // Success
      handleRemoveFile()
      onSuccess?.()
      onClose()
    } catch (err) {
      console.error('Failed to upload delivery proof:', err)
      setError(t.donation('uploadError'))
    } finally {
      setIsUploading(false)
    }
  }

  const handleClose = () => {
    if (!isUploading) {
      handleRemoveFile()
      onClose()
    }
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={handleClose}
      title={t.donation('deliveryProof')}
      snapPoints={[80]}
    >
      <div className="space-y-6">
        {/* Hidden file inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp,application/pdf"
          onChange={handleFileInputChange}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileInputChange}
          className="hidden"
        />

        {/* Upload buttons */}
        {!selectedFile && (
          <div className="space-y-3">
            <Button
              type="button"
              variant="outline"
              className="w-full h-14 flex items-center justify-center gap-3"
              onClick={handleCameraCapture}
            >
              <Camera className="h-5 w-5" />
              <span>{t.donation('takePhoto')}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full h-14 flex items-center justify-center gap-3"
              onClick={handleChooseFile}
            >
              <Upload className="h-5 w-5" />
              <span>{t.donation('chooseFile')}</span>
            </Button>
          </div>
        )}

        {/* Preview */}
        {selectedFile && (
          <div className="space-y-4">
            <div className="relative">
              {previewUrl ? (
                <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    className="object-contain"
                  />
                </div>
              ) : (
                <div className="w-full aspect-video rounded-lg bg-muted flex items-center justify-center">
                  <div className="text-center">
                    <Upload className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{selectedFile.name}</p>
                  </div>
                </div>
              )}

              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2"
                onClick={handleRemoveFile}
                disabled={isUploading}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>{selectedFile.name}</p>
              <p>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="rounded-md bg-destructive/10 p-3">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {/* Upload button */}
        {selectedFile && (
          <Button
            type="button"
            className="w-full h-12"
            onClick={handleUpload}
            disabled={isUploading}
          >
            {isUploading ? t.donation('uploading') : t.donation('uploadProof')}
          </Button>
        )}
      </div>
    </BottomSheet>
  )
}
