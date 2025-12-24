import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Image, X } from "@phosphor-icons/react"
import { useRef } from "react"

interface LogoUploadProps {
  logo: string | null
  onLogoChange: (logo: string | null) => void
}

export function LogoUpload({ logo, onLogoChange }: LogoUploadProps) {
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
    <div className="space-y-2">
      <Label>Logo (Optional)</Label>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {logo ? (
        <div className="relative group">
          <div className="border-2 border-dashed border-input rounded-lg p-4 bg-card">
            <img
              src={logo}
              alt="Logo preview"
              className="w-full h-32 object-contain"
            />
          </div>
          <Button
            size="sm"
            variant="destructive"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => onLogoChange(null)}
            type="button"
          >
            <X size={16} weight="bold" />
            Remove
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full border-2 border-dashed border-input rounded-lg p-8 hover:border-primary hover:bg-secondary/50 transition-colors flex flex-col items-center gap-3"
        >
          <Image size={48} weight="duotone" className="text-muted-foreground" />
          <div className="text-center">
            <p className="text-sm font-medium">Click to upload logo</p>
            <p className="text-xs text-muted-foreground mt-1">PNG, JPG, SVG up to 10MB</p>
          </div>
        </button>
      )}
    </div>
  )
}
