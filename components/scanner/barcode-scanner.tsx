"use client"

import { useEffect, useRef, useState } from "react"
import { BrowserMultiFormatReader, NotFoundException } from "@zxing/library"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Camera, Loader2 } from "lucide-react"

interface BarcodeScannerProps {
  onScan: (isbn: string) => void
  onClose: () => void
}

export function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [error, setError] = useState("")
  const [codeReader, setCodeReader] = useState<BrowserMultiFormatReader | null>(null)

  useEffect(() => {
    const reader = new BrowserMultiFormatReader()
    setCodeReader(reader)

    return () => {
      reader.reset()
    }
  }, [])

  const startScanning = async () => {
    if (!codeReader || !videoRef.current) return

    try {
      setIsScanning(true)
      setError("")

      // Get available video devices
      const videoInputDevices = await codeReader.listVideoInputDevices()

      if (videoInputDevices.length === 0) {
        throw new Error("No camera devices found")
      }

      let selectedDeviceId = videoInputDevices[0].deviceId // Default to first device

      // Try to find a back camera
      const backCamera = videoInputDevices.find((device) =>
        device.label.toLowerCase().includes("back") || device.label.toLowerCase().includes("environment")
      )

      if (backCamera) {
        selectedDeviceId = backCamera.deviceId
      } else if (videoInputDevices.length > 1) {
        // If no explicit back camera found, and more than one device, try the last one
        selectedDeviceId = videoInputDevices[videoInputDevices.length - 1].deviceId
      }

      // Start decoding from video device
      codeReader.decodeFromVideoDevice(selectedDeviceId, videoRef.current, (result, error) => {
        if (result) {
          const scannedText = result.getText()
          // Check if it's a valid ISBN (10 or 13 digits)
          const cleanISBN = scannedText.replace(/[-\s]/g, "")
          if (/^\d{10}(\d{3})?$/.test(cleanISBN)) {
            onScan(cleanISBN)
            stopScanning()
          }
        }
        if (error && !(error instanceof NotFoundException)) {
          console.error("Scanning error:", error)
        }
      })
    } catch (err) {
      console.error("Camera error:", err)
      setError("Failed to access camera. Please check permissions.")
      setIsScanning(false)
    }
  }

  const stopScanning = () => {
    if (codeReader) {
      codeReader.reset()
    }
    setIsScanning(false)
  }

  const handleClose = () => {
    stopScanning()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              Scan Book Barcode
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <video ref={videoRef} className="w-full h-64 bg-gray-100 rounded-lg object-cover" playsInline muted />
            {!isScanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                <div className="text-center">
                  <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Camera preview will appear here</p>
                </div>
              </div>
            )}
          </div>

          {error && <div className="text-red-600 text-sm text-center">{error}</div>}

          <div className="text-center text-sm text-gray-600">
            Position the barcode or QR code within the camera view
          </div>

          <div className="flex gap-2">
            {!isScanning ? (
              <Button onClick={startScanning} className="flex-1">
                <Camera className="w-4 h-4 mr-2" />
                Start Scanning
              </Button>
            ) : (
              <Button onClick={stopScanning} variant="outline" className="flex-1 bg-transparent">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Stop Scanning
              </Button>
            )}
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
