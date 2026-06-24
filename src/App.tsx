import { useState, useCallback, useEffect } from "react"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Link, TextAa, WifiHigh, IdentificationCard, QrCode, DownloadSimple, GithubLogo, Globe, Sparkle, Stack } from "@phosphor-icons/react"
import { toast } from "sonner"
import QRCodeLib from "qrcode"
import { motion, AnimatePresence } from "framer-motion"
import confetti from "canvas-confetti"

import { UrlInput } from "@/components/UrlInput"
import { TextInput } from "@/components/TextInput"
import { WifiInput } from "@/components/WifiInput"
import { ContactInput } from "@/components/ContactInput"
import { BulkUrlInput } from "@/components/BulkUrlInput"
import { FillPicker, type FillConfig } from "@/components/FillPicker"
import { LogoUpload } from "@/components/LogoUpload"
import { QRPreview } from "@/components/QRPreview"
import { DownloadDialog } from "@/components/DownloadDialog"
import { BulkDownloadDialog } from "@/components/BulkDownloadDialog"
import { FloatingShapes } from "@/components/FloatingShapes"
import { CursorFollower } from "@/components/CursorFollower"

type DataType = "url" | "text" | "wifi" | "contact" | "bulk"

function App() {
  const [dataType, setDataType] = useLocalStorage<DataType>("qr-data-type", "url")
  
  const [urlData, setUrlData] = useLocalStorage<string>("qr-url", "")
  const [textData, setTextData] = useLocalStorage<string>("qr-text", "")
  const [bulkUrls, setBulkUrls] = useLocalStorage<string>("qr-bulk-urls", "")
  
  const [wifiSsid, setWifiSsid] = useLocalStorage<string>("qr-wifi-ssid", "")
  const [wifiPassword, setWifiPassword] = useState<string>("")
  const [wifiEncryption, setWifiEncryption] = useLocalStorage<string>("qr-wifi-encryption", "WPA")

  // SECURITY: Clean up any previously stored WiFi passwords from local storage
  useEffect(() => {
    localStorage.removeItem("qr-wifi-password")
  }, [])
  
  const [contactFirstName, setContactFirstName] = useLocalStorage<string>("qr-contact-first-name", "")
  const [contactLastName, setContactLastName] = useLocalStorage<string>("qr-contact-last-name", "")
  const [contactEmail, setContactEmail] = useLocalStorage<string>("qr-contact-email", "")
  const [contactPhone, setContactPhone] = useLocalStorage<string>("qr-contact-phone", "")
  const [contactOrganization, setContactOrganization] = useLocalStorage<string>("qr-contact-org", "")
  
  const [foregroundFill, setForegroundFill] = useLocalStorage<FillConfig>("qr-fg-fill", { 
    type: "solid", 
    solid: "#000000" 
  })
  const [backgroundFill, setBackgroundFill] = useLocalStorage<FillConfig>("qr-bg-fill", { 
    type: "solid", 
    solid: "#FFFFFF" 
  })
  const [logo, setLogo] = useLocalStorage<string | null>("qr-logo", null)
  const [logoSize, setLogoSize] = useLocalStorage<number>("qr-logo-size", 20)
  const [logoPadding, setLogoPadding] = useLocalStorage<number>("qr-logo-padding", 10)
  const [logoShape, setLogoShape] = useLocalStorage<"square" | "circle">("qr-logo-shape", "square")
  
  const [urlError, setUrlError] = useState("")
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false)
  const [bulkDownloadDialogOpen, setBulkDownloadDialogOpen] = useState(false)
  const [currentCanvas, setCurrentCanvas] = useState<HTMLCanvasElement | null>(null)
  const [showSparkle, setShowSparkle] = useState(false)

  const validateUrl = (url: string): boolean => {
    if (!url) {
      setUrlError("URL is required")
      return false
    }
    try {
      new URL(url)
      setUrlError("")
      return true
    } catch {
      setUrlError("Please enter a valid URL (e.g., https://example.com)")
      return false
    }
  }

  const getQRData = (): string => {
    switch (dataType) {
      case "url":
        return urlData || ""
      case "text":
        return textData || ""
      case "bulk":
        return ""
      case "wifi":
        const encType = wifiEncryption === "nopass" ? "nopass" : wifiEncryption
        return `WIFI:T:${encType};S:${wifiSsid || ""};P:${wifiPassword || ""};;`
      case "contact":
        return `BEGIN:VCARD
VERSION:3.0
FN:${contactFirstName || ""} ${contactLastName || ""}
N:${contactLastName || ""};${contactFirstName || ""};;;
EMAIL:${contactEmail || ""}
TEL:${contactPhone || ""}
ORG:${contactOrganization || ""}
END:VCARD`
      default:
        return ""
    }
  }

  const qrData = getQRData()
  const canGenerate = qrData.trim().length > 0 && (dataType !== "url" || !urlError)
  
  const getBulkUrls = (): string[] => {
    return (bulkUrls || "").split('\n').filter(line => {
      const trimmed = line.trim()
      if (!trimmed) return false
      try {
        new URL(trimmed)
        return true
      } catch {
        return false
      }
    })
  }

  const validBulkUrls = getBulkUrls()
  const canBulkGenerate = dataType === "bulk" && validBulkUrls.length > 0

  useEffect(() => {
    if (canGenerate && qrData) {
      setShowSparkle(true)
      const timer = setTimeout(() => setShowSparkle(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [qrData, canGenerate])

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement) => {
    setCurrentCanvas(canvas)
  }, [])

  const getFillColor = (fill: FillConfig | undefined): string => {
    if (!fill) return "#000000"
    return fill.solid
  }

  const getBackgroundColor = (fill: FillConfig | undefined): string => {
    if (!fill) return "#ffffff"
    return fill.solid
  }

  const handleDownload = async (format: string, size: number) => {
    if (!currentCanvas && format !== 'svg') {
      toast.error("QR code not ready. Please wait a moment.")
      return
    }

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#5BC5C5', '#75D8D8', '#4AB3B3', '#3AA3A3']
    })

    try {
      if (format === 'svg') {
        const svgString = await QRCodeLib.toString(qrData, {
          type: 'svg',
          color: {
            dark: getFillColor(foregroundFill),
            light: getBackgroundColor(backgroundFill)
          },
          errorCorrectionLevel: 'H',
          margin: 2
        })

        const blob = new Blob([svgString], { type: 'image/svg+xml' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `qrcode.svg`
        a.click()
        URL.revokeObjectURL(url)
      } else {
        const tempCanvas = document.createElement('canvas')
        tempCanvas.width = size
        tempCanvas.height = size
        const ctx = tempCanvas.getContext('2d')
        
        if (!ctx || !currentCanvas) return

        await QRCodeLib.toCanvas(tempCanvas, qrData, {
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

          const calculatedLogoSize = size * ((logoSize || 20) / 100)
          const x = (size - calculatedLogoSize) / 2
          const y = (size - calculatedLogoSize) / 2

          const bgSize = calculatedLogoSize + ((logoPadding || 10) * 2)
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

        tempCanvas.toBlob((blob) => {
          if (!blob) return
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `qrcode.${format}`
          a.click()
          URL.revokeObjectURL(url)
          toast.success(`QR code downloaded as ${format.toUpperCase()}`)
        }, `image/${format}`)
      }
    } catch (error) {
      console.error('Download error:', error)
      toast.error("Failed to download QR code")
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8 relative overflow-hidden">
      <CursorFollower />
      <FloatingShapes />
      
      <div className="max-w-7xl mx-auto space-y-6 md:space-y-8 relative z-10">
        <motion.header 
          className="space-y-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <motion.div
              animate={{ 
                rotate: showSparkle ? [0, -10, 10, -10, 0] : 0,
                scale: showSparkle ? [1, 1.1, 1] : 1
              }}
              transition={{ duration: 0.5 }}
            >
              <QrCode size={32} weight="duotone" className="text-primary sm:w-10 sm:h-10" />
            </motion.div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
              QR Code Generator
            </h1>
            <AnimatePresence>
              {showSparkle && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 180 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                  <Sparkle size={20} weight="fill" className="text-accent sm:w-6 sm:h-6" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg">
            Create customized QR codes for URLs, text, Wi-Fi, and contact information
          </p>
        </motion.header>

        <div className="grid lg:grid-cols-2 gap-6 md:gap-8">
          <motion.div 
            className="space-y-4 md:space-y-6"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="backdrop-blur-sm bg-card/80 border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10">
              <CardHeader>
                <CardTitle>Data Input</CardTitle>
                <CardDescription>Choose a type and enter your data</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={dataType} onValueChange={(v) => setDataType(v as DataType)}>
                  <TabsList className="grid w-full grid-cols-5 mb-4 md:mb-6 h-auto">
                    <TabsTrigger value="url" className="gap-1 sm:gap-2 flex-col sm:flex-row py-2 px-1 sm:px-3">
                      <Link size={16} weight="bold" className="shrink-0" />
                      <span className="text-xs sm:text-sm">URL</span>
                    </TabsTrigger>
                    <TabsTrigger value="text" className="gap-1 sm:gap-2 flex-col sm:flex-row py-2 px-1 sm:px-3">
                      <TextAa size={16} weight="bold" className="shrink-0" />
                      <span className="text-xs sm:text-sm">Text</span>
                    </TabsTrigger>
                    <TabsTrigger value="wifi" className="gap-1 sm:gap-2 flex-col sm:flex-row py-2 px-1 sm:px-3">
                      <WifiHigh size={16} weight="bold" className="shrink-0" />
                      <span className="text-xs sm:text-sm">Wi-Fi</span>
                    </TabsTrigger>
                    <TabsTrigger value="contact" className="gap-1 sm:gap-2 flex-col sm:flex-row py-2 px-1 sm:px-3">
                      <IdentificationCard size={16} weight="bold" className="shrink-0" />
                      <span className="text-xs sm:text-sm">Contact</span>
                    </TabsTrigger>
                    <TabsTrigger value="bulk" className="gap-1 sm:gap-2 flex-col sm:flex-row py-2 px-1 sm:px-3">
                      <Stack size={16} weight="bold" className="shrink-0" />
                      <span className="text-xs sm:text-sm">Bulk</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="url">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <UrlInput
                        value={urlData || ""}
                        onChange={(v) => {
                          setUrlData(v)
                          if (v) validateUrl(v)
                        }}
                        error={urlError}
                      />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="text">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <TextInput value={textData || ""} onChange={setTextData} />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="wifi">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <WifiInput
                        ssid={wifiSsid || ""}
                        password={wifiPassword || ""}
                        encryption={wifiEncryption || "WPA"}
                        onSsidChange={setWifiSsid}
                        onPasswordChange={setWifiPassword}
                        onEncryptionChange={setWifiEncryption}
                      />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="contact">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ContactInput
                        firstName={contactFirstName || ""}
                        lastName={contactLastName || ""}
                        email={contactEmail || ""}
                        phone={contactPhone || ""}
                        organization={contactOrganization || ""}
                        onFirstNameChange={setContactFirstName}
                        onLastNameChange={setContactLastName}
                        onEmailChange={setContactEmail}
                        onPhoneChange={setContactPhone}
                        onOrganizationChange={setContactOrganization}
                      />
                    </motion.div>
                  </TabsContent>

                  <TabsContent value="bulk">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <BulkUrlInput
                        value={bulkUrls || ""}
                        onChange={setBulkUrls}
                      />
                    </motion.div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="backdrop-blur-sm bg-card/80 border-border/50 hover:border-accent/30 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
              <CardHeader>
                <CardTitle>Customization</CardTitle>
                <CardDescription>Personalize colors and add a logo</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <FillPicker
                    label="Foreground Fill"
                    value={foregroundFill || { type: "solid", solid: "#000000" }}
                    onChange={setForegroundFill}
                  />
                  <FillPicker
                    label="Background Fill"
                    value={backgroundFill || { type: "solid", solid: "#FFFFFF" }}
                    onChange={setBackgroundFill}
                  />
                </div>
                
                <Separator />
                
                <LogoUpload 
                  logo={logo || null} 
                  onLogoChange={setLogo}
                  logoSize={logoSize || 20}
                  onLogoSizeChange={setLogoSize}
                  logoPadding={logoPadding || 10}
                  onLogoPaddingChange={setLogoPadding}
                  logoShape={logoShape || "square"}
                  onLogoShapeChange={setLogoShape}
                />
              </CardContent>
            </Card>
            </motion.div>
          </motion.div>

          <motion.div 
            className="space-y-4 md:space-y-6"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            {dataType === "bulk" ? (
              <motion.div
                whileHover={{ scale: 1.02, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Card className="backdrop-blur-sm bg-card/80 border-border/50 hover:border-accent/30 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
                  <CardHeader>
                    <CardTitle>Bulk Generation</CardTitle>
                    <CardDescription>Generate multiple QR codes at once</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-center py-12 sm:py-16 border-2 border-dashed border-border rounded-lg bg-muted/30">
                      <div className="text-center space-y-3 px-4">
                        <motion.div
                          animate={{ 
                            scale: [1, 1.1, 1],
                            rotate: [0, 5, -5, 0]
                          }}
                          transition={{ 
                            duration: 2,
                            repeat: Infinity,
                            repeatDelay: 1
                          }}
                        >
                          <Stack size={48} weight="duotone" className="text-primary mx-auto sm:w-16 sm:h-16" />
                        </motion.div>
                        <div className="space-y-1">
                          <p className="font-semibold text-foreground text-sm sm:text-base">
                            {validBulkUrls.length > 0 
                              ? `${validBulkUrls.length} URL${validBulkUrls.length > 1 ? 's' : ''} Ready`
                              : "Enter URLs to Generate"
                            }
                          </p>
                          <p className="text-xs sm:text-sm text-muted-foreground max-w-xs mx-auto">
                            {validBulkUrls.length > 0
                              ? "Click the button below to generate all QR codes"
                              : "Add URLs in the input field to get started"
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.02, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Card className="backdrop-blur-sm bg-card/80 border-border/50 hover:border-accent/30 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
                  <CardHeader>
                    <CardTitle>Preview</CardTitle>
                    <CardDescription>Your QR code will appear here</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <QRPreview
                      data={qrData}
                      foregroundFill={foregroundFill || { type: "solid", solid: "#000000" }}
                      backgroundFill={backgroundFill || { type: "solid", solid: "#FFFFFF" }}
                      logo={logo || null}
                      logoSize={logoSize || 20}
                      logoPadding={logoPadding || 10}
                      logoShape={logoShape || "square"}
                      onCanvasReady={handleCanvasReady}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            )}

            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Button
                size="lg"
                className="w-full gap-2 relative overflow-hidden group"
                disabled={dataType === "bulk" ? !canBulkGenerate : !canGenerate}
                onClick={() => {
                  if (dataType === "bulk") {
                    setBulkDownloadDialogOpen(true)
                  } else {
                    setDownloadDialogOpen(true)
                  }
                }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-accent/20 to-primary/20"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
                {dataType === "bulk" ? (
                  <>
                    <Stack size={20} weight="bold" className="relative z-10" />
                    <span className="relative z-10">
                      Generate {validBulkUrls.length > 0 ? `${validBulkUrls.length} ` : ""}QR Codes
                    </span>
                  </>
                ) : (
                  <>
                    <DownloadSimple size={20} weight="bold" className="relative z-10" />
                    <span className="relative z-10">Download QR Code</span>
                  </>
                )}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <DownloadDialog
        open={downloadDialogOpen}
        onOpenChange={setDownloadDialogOpen}
        onDownload={handleDownload}
      />

      <BulkDownloadDialog
        open={bulkDownloadDialogOpen}
        onOpenChange={setBulkDownloadDialogOpen}
        urls={validBulkUrls}
        foregroundFill={foregroundFill || { type: "solid", solid: "#000000" }}
        backgroundFill={backgroundFill || { type: "solid", solid: "#FFFFFF" }}
        logo={logo || null}
        logoSize={logoSize || 20}
        logoPadding={logoPadding || 10}
        logoShape={logoShape || "square"}
      />

      <motion.footer 
        className="mt-12 md:mt-16 pb-6 md:pb-8 relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-muted-foreground text-xs sm:text-sm">
          <span>Made by</span>
          <motion.a 
            href="https://ranjansharma.info.np/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:text-accent transition-colors inline-flex items-center gap-1 group"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Globe size={16} weight="duotone" className="group-hover:scale-110 group-hover:rotate-12 transition-all" />
            Konsept
          </motion.a>
          <span className="text-muted-foreground/50 hidden sm:inline">•</span>
          <motion.a 
            href="https://github.com/Konseptt" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-foreground/60 hover:text-primary transition-colors inline-flex items-center gap-1 group"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <GithubLogo size={16} weight="duotone" className="group-hover:scale-110 group-hover:-rotate-12 transition-all" />
            <span>GitHub</span>
          </motion.a>
        </div>
      </motion.footer>
    </div>
  )
}

export default App