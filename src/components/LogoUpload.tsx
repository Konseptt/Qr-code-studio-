import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Image, X, Circle, Square } from "@phosphor-icons/react"
import { useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"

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
        <p className="text-xs text-muted-foreground mt-1">Add your brand or custom image</p>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <AnimatePresence mode="wait">
        {logo ? (
          <motion.div 
            className="space-y-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative group">
              <motion.div 
                className="border-2 border-border rounded-lg p-4 sm:p-6 bg-card/50 overflow-hidden"
                whileHover={{ borderColor: "rgba(91, 197, 197, 0.5)" }}
              >
                <motion.img
                  src={logo}
                  alt="Logo preview"
                  className="w-full h-24 sm:h-32 object-contain"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Button
                  size="sm"
                  variant="destructive"
                  className="absolute top-2 right-2 gap-1 sm:gap-1.5 text-xs sm:text-sm"
                  onClick={() => onLogoChange(null)}
                  type="button"
                >
                  <X size={14} weight="bold" className="sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline">Remove</span>
                  <span className="xs:hidden">×</span>
                </Button>
              </motion.div>
            </div>

            {onLogoSizeChange && (
              <motion.div 
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
              >
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Logo Size</Label>
                  <motion.span 
                    className="text-xs text-muted-foreground font-mono"
                    key={logoSize}
                    initial={{ scale: 1.3 }}
                    animate={{ scale: 1 }}
                  >
                    {logoSize}%
                  </motion.span>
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
              </motion.div>
            )}

            {onLogoPaddingChange && (
              <motion.div 
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between">
                  <Label className="text-sm">Background Padding</Label>
                  <motion.span 
                    className="text-xs text-muted-foreground font-mono"
                    key={logoPadding}
                    initial={{ scale: 1.3 }}
                    animate={{ scale: 1 }}
                  >
                    {logoPadding}px
                  </motion.span>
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
              </motion.div>
            )}

            {onLogoShapeChange && (
              <motion.div 
                className="space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Label className="text-sm">Background Shape</Label>
                <div className="flex gap-2">
                  <motion.div className="flex-1" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      type="button"
                      variant={logoShape === "square" ? "default" : "outline"}
                      size="sm"
                      onClick={() => onLogoShapeChange("square")}
                      className="w-full gap-2"
                    >
                      <Square size={16} weight="bold" />
                      Square
                    </Button>
                  </motion.div>
                  <motion.div className="flex-1" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      type="button"
                      variant={logoShape === "circle" ? "default" : "outline"}
                      size="sm"
                      onClick={() => onLogoShapeChange("circle")}
                      className="w-full gap-2"
                    >
                      <Circle size={16} weight="bold" />
                      Circle
                    </Button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          <motion.button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-input rounded-lg p-6 sm:p-8 hover:border-primary hover:bg-accent/20 transition-all duration-200 flex flex-col items-center gap-2 sm:gap-3 group relative overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity"
              initial={false}
            />
            <motion.div 
              className="p-2 sm:p-3 rounded-full bg-accent/10 group-hover:bg-accent/20 transition-colors relative z-10"
              whileHover={{ rotate: [0, -10, 10, -10, 0] }}
              transition={{ duration: 0.5 }}
            >
              <Image size={24} weight="duotone" className="text-primary sm:w-8 sm:h-8" />
            </motion.div>
            <div className="text-center relative z-10">
              <p className="text-xs sm:text-sm font-medium">Click to upload logo</p>
              <p className="text-xs text-muted-foreground mt-1 hidden sm:block">PNG, JPG, SVG recommended</p>
            </div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
