import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Image, X, Circle, Square } from "@phosphor-icons/react"
import { useRef } from "react"

interface LogoUploadProps {
  logo: string | null
  onLogoChange: (logo: string | null) => void
  logoSize?: number
  onLogoSizeChange?: (size: number) => void
  logoPadding?: number
  onLogoPaddingChange?: (padding: number) => void
  logoShape?: "square" | "circle"
  onLogoShapeChange?: (shape: "square" | "circle") => void
}

export function LogoUpload({ 
  logo, 
  onLogoChange,
  logoSize = 20,
  onLogoSizeChange,
  logoPadding = 10,
  onLogoPaddingChange,
  logoShape = "square",
  onLogoShapeChange
}: LogoUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      if (event.target?.result) {
        onLogoChange(event.target.result as string)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-4">
      <div>
        <Label>Logo (Optional)</Label>
        <p className="text-xs text-muted-foreground mt-1">Add your brand or custom image to the center</p>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {logo ? (
        <div className="space-y-4">
          <div className="relative group">
            <div className="border-2 border-border rounded-lg p-6 bg-card/50">
              <img
                src={logo}
                alt="Logo preview"
                className="w-full h-32 object-contain"
              />
            </div>
            <Button
              size="sm"
              variant="destructive"
              className="absolute top-2 right-2 gap-1.5"
              onClick={() => onLogoChange(null)}
              type="button"
            >
              <X size={16} weight="bold" />
              Remove
            </Button>
          </div>

          {onLogoSizeChange && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Logo Size</Label>
                <span className="text-xs text-muted-foreground">{logoSize}%</span>
              </div>
              <Slider
                value={[logoSize]}
                onValueChange={(value) => onLogoSizeChange(value[0])}
                min={10}
                max={35}
                step={1}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">Adjust relative to QR code size</p>
            </div>
          )}

          {onLogoPaddingChange && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Background Padding</Label>
                <span className="text-xs text-muted-foreground">{logoPadding}px</span>
              </div>
              <Slider
                value={[logoPadding]}
                onValueChange={(value) => onLogoPaddingChange(value[0])}
                min={0}
                max={30}
                step={2}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">Space around logo</p>
            </div>
          )}

          {onLogoShapeChange && (
            <div className="space-y-2">
              <Label className="text-sm">Background Shape</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={logoShape === "square" ? "default" : "outline"}
                  size="sm"
                  onClick={() => onLogoShapeChange("square")}
                  className="flex-1 gap-2"
                >
                  <Square size={16} weight="bold" />
                  Square
                </Button>
                <Button
                  type="button"
                  variant={logoShape === "circle" ? "default" : "outline"}
                  size="sm"
                  onClick={() => onLogoShapeChange("circle")}
                  className="flex-1 gap-2"
                >
                  <Circle size={16} weight="bold" />
                  Circle
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full border-2 border-dashed border-input rounded-lg p-8 hover:border-primary hover:bg-accent/20 transition-all duration-200 flex flex-col items-center gap-3 group"
        >
          <div className="p-3 rounded-full bg-accent/10 group-hover:bg-accent/20 transition-colors">
            <Image size={32} weight="duotone" className="text-primary" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium">Click to upload logo</p>
            <p className="text-xs text-muted-foreground mt-1">PNG, JPG, SVG recommended</p>
          </div>
        </button>
      )}
    </div>
  )
}
