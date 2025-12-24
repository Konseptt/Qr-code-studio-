import { useEffect, useRef } from "react"
import QRCode from "qrcode"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Warning } from "@phosphor-icons/react"
import type { FillConfig } from "@/components/FillPicker"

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

  const getFillColor = (fill: FillConfig): string => {
    if (fill.type === "solid" && fill.solid) return fill.solid
    if (fill.type === "gradient" && fill.gradient) return fill.gradient.colors[0]
    if (fill.type === "pattern" && fill.pattern) return fill.pattern.color
    return "#000000"
  }

  const getBackgroundColor = (fill: FillConfig): string => {
    if (fill.type === "solid" && fill.solid) return fill.solid
    if (fill.type === "gradient" && fill.gradient) return fill.gradient.colors[1]
    if (fill.type === "pattern" && fill.pattern) return fill.pattern.backgroundColor
    return "#ffffff"
  }

  const applyFillToCanvas = (
    canvas: HTMLCanvasElement, 
    ctx: CanvasRenderingContext2D,
    fill: FillConfig,
    isForeground: boolean
  ) => {
    const size = canvas.width

    if (fill.type === "gradient" && fill.gradient) {
      let gradient: CanvasGradient
      
      if (fill.gradient.type === "linear") {
        const angle = (fill.gradient.angle || 90) * Math.PI / 180
        const x1 = size / 2 - Math.cos(angle) * size / 2
        const y1 = size / 2 - Math.sin(angle) * size / 2
        const x2 = size / 2 + Math.cos(angle) * size / 2
        const y2 = size / 2 + Math.sin(angle) * size / 2
        gradient = ctx.createLinearGradient(x1, y1, x2, y2)
      } else {
        gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      }

      fill.gradient.colors.forEach((color, index) => {
        gradient.addColorStop(index / (fill.gradient!.colors.length - 1), color)
      })

      return gradient
    }

    if (fill.type === "pattern" && fill.pattern) {
      const patternCanvas = document.createElement('canvas')
      const { type, color, backgroundColor, scale } = fill.pattern
      const patternSize = 20 * scale

      patternCanvas.width = patternSize
      patternCanvas.height = patternSize
      const patternCtx = patternCanvas.getContext('2d')
      if (!patternCtx) return color

      patternCtx.fillStyle = backgroundColor
      patternCtx.fillRect(0, 0, patternSize, patternSize)
      patternCtx.fillStyle = color

      switch (type) {
        case "dots":
          patternCtx.beginPath()
          patternCtx.arc(patternSize / 2, patternSize / 2, patternSize * 0.15, 0, Math.PI * 2)
          patternCtx.fill()
          break
        case "grid":
          patternCtx.fillRect(0, 0, patternSize, patternSize * 0.05)
          patternCtx.fillRect(0, 0, patternSize * 0.05, patternSize)
          break
        case "stripes":
          patternCtx.save()
          patternCtx.translate(patternSize / 2, patternSize / 2)
          patternCtx.rotate(45 * Math.PI / 180)
          patternCtx.fillRect(-patternSize, -patternSize / 4, patternSize * 2, patternSize / 2)
          patternCtx.restore()
          break
        case "zigzag":
          for (let i = 0; i < 4; i++) {
            patternCtx.beginPath()
            patternCtx.moveTo((i % 2) * patternSize / 2, 0)
            patternCtx.lineTo(((i % 2) + 1) * patternSize / 2, patternSize / 2)
            patternCtx.lineTo((i % 2) * patternSize / 2, patternSize)
            patternCtx.lineTo(((i % 2) + 1) * patternSize / 2, patternSize / 2)
            patternCtx.fill()
          }
          break
        case "waves":
          for (let i = 0; i < patternSize; i += 2) {
            const y = Math.sin(i / patternSize * Math.PI * 4) * patternSize * 0.2 + patternSize / 2
            patternCtx.fillRect(i, y - 1, 2, 2)
          }
          break
      }

      const pattern = ctx.createPattern(patternCanvas, 'repeat')
      return pattern || color
    }

    return fill.solid || "#000000"
  }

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
          dark: getFillColor(foregroundFill),
          light: getBackgroundColor(backgroundFill)
        },
        errorCorrectionLevel: 'H'
      },
      (error) => {
        if (error) {
          console.error('QR Code generation error:', error)
          return
        }

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const imageData = ctx.getImageData(0, 0, size, size)
        const data = imageData.data

        const darkColor = getFillColor(foregroundFill)
        const lightColor = getBackgroundColor(backgroundFill)

        if (foregroundFill.type !== "solid" || backgroundFill.type !== "solid") {
          const darkFill = applyFillToCanvas(canvas, ctx, foregroundFill, true)
          const lightFill = applyFillToCanvas(canvas, ctx, backgroundFill, false)

          for (let i = 0; i < data.length; i += 4) {
            const isDark = data[i] < 128
            
            if (isDark) {
              if (typeof darkFill === 'string') {
                const rgb = hexToRgb(darkFill)
                data[i] = rgb.r
                data[i + 1] = rgb.g
                data[i + 2] = rgb.b
              }
            } else {
              if (typeof lightFill === 'string') {
                const rgb = hexToRgb(lightFill)
                data[i] = rgb.r
                data[i + 1] = rgb.g
                data[i + 2] = rgb.b
              }
            }
          }

          ctx.putImageData(imageData, 0, 0)

          if (typeof darkFill !== 'string' || typeof lightFill !== 'string') {
            ctx.globalCompositeOperation = 'source-in'
            
            if (typeof darkFill !== 'string') {
              ctx.fillStyle = darkFill
              ctx.fillRect(0, 0, size, size)
            }
            
            ctx.globalCompositeOperation = 'destination-over'
            
            if (typeof lightFill !== 'string') {
              ctx.fillStyle = lightFill
              ctx.fillRect(0, 0, size, size)
            }
            
            ctx.globalCompositeOperation = 'source-over'
          }
        }

        if (logo) {
          const img = new window.Image()
          img.onload = () => {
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

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : { r: 0, g: 0, b: 0 }
}

function checkFillContrast(fg: FillConfig, bg: FillConfig): boolean {
  const getFillColor = (fill: FillConfig): string => {
    if (fill.type === "solid" && fill.solid) return fill.solid
    if (fill.type === "gradient" && fill.gradient) return fill.gradient.colors[0]
    if (fill.type === "pattern" && fill.pattern) return fill.pattern.color
    return "#000000"
  }

  const fgColor = getFillColor(fg)
  const bgColor = getFillColor(bg)
  
  return checkContrast(fgColor, bgColor)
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
