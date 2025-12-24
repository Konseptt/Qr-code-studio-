import { useEffect, useRef, useState } from "react"
import QRCode from "qrcode"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Warning, DeviceMobile } from "@phosphor-icons/react"
import { motion, AnimatePresence } from "framer-motion"
import type { FillConfig } from "@/components/FillPicker"
import { ScannerOverlay } from "@/components/ScannerOverlay"

interface QRPreviewProps {
  data: string
  foregroundFill: FillConfig
  backgroundFill: FillConfig
  logo: string | null
  logoSize?: number
  logoPadding?: number
  logoShape?: "square" | "circle"
  onCanvasReady?: (canvas: HTMLCanvasElement) => void
}

export function QRPreview({
  data,
  foregroundFill,
  backgroundFill,
  logo,
  logoSize = 20,
  logoPadding = 10,
  logoShape = "square",
  onCanvasReady
}: QRPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hasLowContrast = checkFillContrast(foregroundFill, backgroundFill)
  const [isGenerating, setIsGenerating] = useState(false)
  const [scannerActive, setScannerActive] = useState(false)

  useEffect(() => {
    if (!canvasRef.current || !data) return

    setIsGenerating(true)
    const canvas = canvasRef.current
    const size = 400

    QRCode.toCanvas(
      canvas,
      data,
      {
        width: size,
        margin: 2,
        color: {
          dark: foregroundFill.solid,
          light: backgroundFill.solid
        },
        errorCorrectionLevel: 'H'
      },
      (error) => {
        if (error) {
          console.error('QR Code generation error:', error)
          setIsGenerating(false)
          return
        }
        
        setIsGenerating(false)

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        if (logo) {
          const img = new window.Image()
          img.onload = () => {
            const calculatedLogoSize = size * (logoSize / 100)
            const x = (size - calculatedLogoSize) / 2
            const y = (size - calculatedLogoSize) / 2

            const bgSize = calculatedLogoSize + (logoPadding * 2)
            const bgX = (size - bgSize) / 2
            const bgY = (size - bgSize) / 2

            ctx.fillStyle = backgroundFill.solid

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

            if (onCanvasReady) {
              onCanvasReady(canvas)
            }
          }
          img.src = logo
        } else if (onCanvasReady) {
          onCanvasReady(canvas)
        }
      }
    )
  }, [data, foregroundFill, backgroundFill, logo, logoSize, logoPadding, logoShape, onCanvasReady])

  if (!data) {
    return (
      <div className="flex items-center justify-center h-[250px] sm:h-[300px] md:h-[400px] border-2 border-dashed border-border rounded-lg bg-card/50">
        <p className="text-muted-foreground text-sm sm:text-base px-4 text-center">Enter data to generate QR code</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {hasLowContrast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Alert variant="destructive">
              <Warning className="h-4 w-4" />
              <AlertDescription>
                Low contrast between colors may affect scannability. Consider using darker foreground or lighter background colors.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="relative flex items-center justify-center p-4 sm:p-6 md:p-8 border border-border rounded-lg bg-card overflow-hidden">
        <AnimatePresence mode="wait">
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center bg-card/80 backdrop-blur-sm z-10"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-6 h-6 sm:w-8 sm:h-8 border-4 border-primary border-t-transparent rounded-full"
              />
            </motion.div>
          )}
        </AnimatePresence>
        
        <motion.canvas
          ref={canvasRef}
          className="max-w-full h-auto w-full"
          style={{
            imageRendering: 'pixelated',
            maxHeight: '400px'
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          key={data}
        />

        <AnimatePresence>
          {scannerActive && (
            <ScannerOverlay 
              isActive={scannerActive} 
              onScanComplete={() => {
                setTimeout(() => setScannerActive(false), 1500)
              }}
            />
          )}
        </AnimatePresence>
      </div>

      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button
          variant={scannerActive ? "default" : "outline"}
          className="w-full gap-2 text-sm"
          onClick={() => setScannerActive(!scannerActive)}
          disabled={isGenerating}
        >
          <DeviceMobile size={18} weight="duotone" className="shrink-0" />
          <span className="truncate">{scannerActive ? "Scanning..." : "Preview Scanner Animation"}</span>
        </Button>
      </motion.div>
    </div>
  )
}

function checkFillContrast(fg: FillConfig, bg: FillConfig): boolean {
  return checkContrast(fg.solid, bg.solid)
}

function checkContrast(fg: string, bg: string): boolean {
  const fgLum = getLuminance(fg)
  const bgLum = getLuminance(bg)
  const contrast = (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05)
  return contrast < 3
}

function getLuminance(color: string): number {
  const hex = color.replace('#', '')
  const r = parseInt(hex.substr(0, 2), 16) / 255
  const g = parseInt(hex.substr(2, 2), 16) / 255
  const b = parseInt(hex.substr(4, 2), 16) / 255

  const [rs, gs, bs] = [r, g, b].map(c => {
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}
