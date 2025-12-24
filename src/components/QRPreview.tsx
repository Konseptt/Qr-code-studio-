import { useEffect, useRef } from "react"
import QRCode from "qrcode"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Warning } from "@phosphor-icons/react"

interface QRPreviewProps {
  data: string
  foregroundColor: string
  backgroundColor: string
  logo: string | null
  onCanvasReady?: (canvas: HTMLCanvasElement) => void
}

export function QRPreview({
  data,
  foregroundColor,
  backgroundColor,
  logo,
  onCanvasReady
}: QRPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hasLowContrast = checkContrast(foregroundColor, backgroundColor)

  useEffect(() => {
    if (!canvasRef.current || !data) return

    const canvas = canvasRef.current
    const size = 400

    QRCode.toCanvas(
      canvas,
      data,
      {
        width: size,
        margin: 2,
        color: {
          dark: foregroundColor,
          light: backgroundColor
        },
        errorCorrectionLevel: 'H'
      },
      (error) => {
        if (error) {
          console.error('QR Code generation error:', error)
          return
        }

        if (logo) {
          const ctx = canvas.getContext('2d')
          if (!ctx) return

          const img = new window.Image()
          img.onload = () => {
            const logoSize = size * 0.2
            const x = (size - logoSize) / 2
            const y = (size - logoSize) / 2

            ctx.fillStyle = backgroundColor
            ctx.fillRect(x - 10, y - 10, logoSize + 20, logoSize + 20)

            ctx.drawImage(img, x, y, logoSize, logoSize)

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
  }, [data, foregroundColor, backgroundColor, logo, onCanvasReady])

  if (!data) {
    return (
      <div className="flex items-center justify-center h-[400px] border-2 border-dashed border-border rounded-lg bg-card/50">
        <p className="text-muted-foreground">Enter data to generate QR code</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {hasLowContrast && (
        <Alert variant="destructive">
          <Warning className="h-4 w-4" />
          <AlertDescription>
            Low contrast between colors may affect scannability. Consider using darker foreground or lighter background colors.
          </AlertDescription>
        </Alert>
      )}
      <div className="flex items-center justify-center p-8 border border-border rounded-lg bg-card">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto"
          style={{
            imageRendering: 'pixelated'
          }}
        />
      </div>
    </div>
  )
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
