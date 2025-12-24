import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, DownloadSimple, Package, Warning } from "@phosphor-icons/react"
import { motion, AnimatePresence } from "framer-motion"
import QRCodeLib from "qrcode"
import JSZip from "jszip"
import { toast } from "sonner"
import confetti from "canvas-confetti"
import type { FillConfig } from "@/components/FillPicker"

interface BulkDownloadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  urls: string[]
  foregroundFill: FillConfig
  backgroundFill: FillConfig
  logo: string | null
  logoSize: number
  logoPadding: number
  logoShape: "square" | "circle"
}

export function BulkDownloadDialog({
  open,
  onOpenChange,
  urls,
  foregroundFill,
  backgroundFill,
  logo,
  logoSize,
  logoPadding,
  logoShape
}: BulkDownloadDialogProps) {
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentUrl, setCurrentUrl] = useState("")
  const [isComplete, setIsComplete] = useState(false)

  const getFillColor = (fill: FillConfig): string => {
    return fill.solid
  }

  const getBackgroundColor = (fill: FillConfig): string => {
    return fill.solid
  }

  const generateQRCode = async (url: string, size: number = 1024): Promise<Blob> => {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    
    if (!ctx) throw new Error("Canvas not supported")

    await QRCodeLib.toCanvas(canvas, url, {
      width: size,
      margin: 2,
      color: {
        dark: getFillColor(foregroundFill),
        light: getBackgroundColor(backgroundFill)
      },
      errorCorrectionLevel: 'H'
    })

    if (logo) {
      const img = new window.Image()
      await new Promise((resolve) => {
        img.onload = resolve
        img.src = logo
      })

      const calculatedLogoSize = size * (logoSize / 100)
      const x = (size - calculatedLogoSize) / 2
      const y = (size - calculatedLogoSize) / 2

      const bgSize = calculatedLogoSize + (logoPadding * 2)
      const bgX = (size - bgSize) / 2
      const bgY = (size - bgSize) / 2

      ctx.fillStyle = getBackgroundColor(backgroundFill)

      if (logoShape === "circle") {
        ctx.beginPath()
        ctx.arc(size / 2, size / 2, bgSize / 2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(bgX, bgY, bgSize, bgSize)
      }

      if (logoShape === "circle") {
        ctx.save()
        ctx.beginPath()
        ctx.arc(size / 2, size / 2, calculatedLogoSize / 2, 0, Math.PI * 2)
        ctx.clip()
        ctx.drawImage(img, x, y, calculatedLogoSize, calculatedLogoSize)
        ctx.restore()
      } else {
        ctx.drawImage(img, x, y, calculatedLogoSize, calculatedLogoSize)
      }
    }

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
      }, 'image/png')
    })
  }

  const handleGenerate = async () => {
    setIsGenerating(true)
    setProgress(0)
    setIsComplete(false)

    try {
      const zip = new JSZip()
      const qrFolder = zip.folder("qr-codes")

      if (!qrFolder) throw new Error("Failed to create folder")

      for (let i = 0; i < urls.length; i++) {
        const url = urls[i].trim()
        setCurrentUrl(url)
        
        try {
          const blob = await generateQRCode(url)
          const sanitizedUrl = url
            .replace(/^https?:\/\//, '')
            .replace(/[^a-z0-9]/gi, '_')
            .substring(0, 50)
          
          qrFolder.file(`qr_${i + 1}_${sanitizedUrl}.png`, blob)
        } catch (error) {
          console.error(`Failed to generate QR for ${url}:`, error)
        }
        
        setProgress(((i + 1) / urls.length) * 100)
      }

      const content = await zip.generateAsync({ type: "blob" })
      const downloadUrl = URL.createObjectURL(content)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = `qr-codes-bulk-${Date.now()}.zip`
      a.click()
      URL.revokeObjectURL(downloadUrl)

      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#5BC5C5', '#75D8D8', '#4AB3B3', '#3AA3A3']
      })

      setIsComplete(true)
      toast.success(`Successfully generated ${urls.length} QR codes!`)
      
      setTimeout(() => {
        onOpenChange(false)
        setTimeout(() => {
          setIsGenerating(false)
          setProgress(0)
          setIsComplete(false)
          setCurrentUrl("")
        }, 300)
      }, 2000)
    } catch (error) {
      console.error('Bulk generation error:', error)
      toast.error("Failed to generate QR codes")
      setIsGenerating(false)
      setProgress(0)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Package size={20} weight="duotone" className="text-primary sm:w-6 sm:h-6" />
            <span className="truncate">Bulk QR Code Generation</span>
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            {isComplete 
              ? "Your QR codes have been generated successfully!"
              : isGenerating
              ? "Generating QR codes..."
              : `Generate ${urls.length} QR code${urls.length > 1 ? 's' : ''} and download as ZIP`
            }
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!isGenerating && !isComplete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="bg-muted/50 border border-border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total URLs:</span>
                  <span className="font-semibold text-foreground">{urls.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Output format:</span>
                  <span className="font-semibold text-foreground">PNG (1024x1024)</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Package format:</span>
                  <span className="font-semibold text-foreground">ZIP archive</span>
                </div>
              </div>

              {urls.length > 50 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-start gap-2 bg-accent/10 border border-accent/30 rounded-lg p-3"
                >
                  <Warning size={18} weight="bold" className="text-accent shrink-0 mt-0.5" />
                  <p className="text-xs text-foreground">
                    Generating {urls.length} QR codes may take a few moments. Please be patient.
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}

          {isGenerating && !isComplete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-semibold text-primary">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>

              {currentUrl && (
                <motion.div
                  key={currentUrl}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-muted/50 border border-border rounded-lg p-3"
                >
                  <p className="text-xs text-muted-foreground mb-1">Currently processing:</p>
                  <p className="text-xs font-mono text-foreground truncate">{currentUrl}</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {isComplete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex flex-col items-center justify-center py-6 sm:py-8 space-y-3 sm:space-y-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: 360 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
              >
                <CheckCircle size={48} weight="duotone" className="text-primary sm:w-16 sm:h-16" />
              </motion.div>
              <div className="text-center space-y-1">
                <p className="font-semibold text-foreground text-sm sm:text-base">Generation Complete!</p>
                <p className="text-xs sm:text-sm text-muted-foreground px-4">
                  {urls.length} QR code{urls.length > 1 ? 's' : ''} downloaded successfully
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isComplete && (
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isGenerating}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="gap-2 w-full sm:w-auto"
            >
              {isGenerating ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Package size={16} weight="bold" className="sm:w-[18px] sm:h-[18px]" />
                  </motion.div>
                  <span className="text-sm sm:text-base">Generating...</span>
                </>
              ) : (
                <>
                  <DownloadSimple size={16} weight="bold" className="sm:w-[18px] sm:h-[18px]" />
                  <span className="text-sm sm:text-base">Generate & Download</span>
                </>
              )}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
