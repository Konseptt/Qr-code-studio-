import { useState, useCallback } from "react"
import { useKV } from "@github/spark/hooks"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Link, TextAa, WifiHigh, IdentificationCard, QrCode, DownloadSimple, GithubLogo, Globe } from "@phosphor-icons/react"
import { toast } from "sonner"
import QRCodeLib from "qrcode"

import { UrlInput } from "@/components/UrlInput"
import { TextInput } from "@/components/TextInput"
import { WifiInput } from "@/components/WifiInput"
import { ContactInput } from "@/components/ContactInput"
import { FillPicker, type FillConfig } from "@/components/FillPicker"
import { LogoUpload } from "@/components/LogoUpload"
import { QRPreview } from "@/components/QRPreview"
import { DownloadDialog } from "@/components/DownloadDialog"

type DataType = "url" | "text" | "wifi" | "contact"

function App() {
  const [dataType, setDataType] = useKV<DataType>("qr-data-type", "url")
  
  const [urlData, setUrlData] = useKV<string>("qr-url", "")
  const [textData, setTextData] = useKV<string>("qr-text", "")
  
  const [wifiSsid, setWifiSsid] = useKV<string>("qr-wifi-ssid", "")
  const [wifiPassword, setWifiPassword] = useKV<string>("qr-wifi-password", "")
  const [wifiEncryption, setWifiEncryption] = useKV<string>("qr-wifi-encryption", "WPA")
  
  const [contactFirstName, setContactFirstName] = useKV<string>("qr-contact-first-name", "")
  const [contactLastName, setContactLastName] = useKV<string>("qr-contact-last-name", "")
  const [contactEmail, setContactEmail] = useKV<string>("qr-contact-email", "")
  const [contactPhone, setContactPhone] = useKV<string>("qr-contact-phone", "")
  const [contactOrganization, setContactOrganization] = useKV<string>("qr-contact-org", "")
  
  const [foregroundFill, setForegroundFill] = useKV<FillConfig>("qr-fg-fill", { 
    type: "solid", 
    solid: "#000000" 
  })
  const [backgroundFill, setBackgroundFill] = useKV<FillConfig>("qr-bg-fill", { 
    type: "solid", 
    solid: "#FFFFFF" 
  })
  const [logo, setLogo] = useKV<string | null>("qr-logo", null)
  const [logoSize, setLogoSize] = useKV<number>("qr-logo-size", 20)
  const [logoPadding, setLogoPadding] = useKV<number>("qr-logo-padding", 10)
  const [logoShape, setLogoShape] = useKV<"square" | "circle">("qr-logo-shape", "square")
  
  const [urlError, setUrlError] = useState("")
  const [downloadDialogOpen, setDownloadDialogOpen] = useState(false)
  const [currentCanvas, setCurrentCanvas] = useState<HTMLCanvasElement | null>(null)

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

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement) => {
    setCurrentCanvas(canvas)
  }, [])

  const getFillColor = (fill: FillConfig | undefined): string => {
    if (!fill) return "#000000"
    if (fill.type === "solid" && fill.solid) return fill.solid
    if (fill.type === "gradient" && fill.gradient) return fill.gradient.colors[0]
    if (fill.type === "pattern" && fill.pattern) return fill.pattern.color
    return "#000000"
  }

  const getBackgroundColor = (fill: FillConfig | undefined): string => {
    if (!fill) return "#ffffff"
    if (fill.type === "solid" && fill.solid) return fill.solid
    if (fill.type === "gradient" && fill.gradient) return fill.gradient.colors[1]
    if (fill.type === "pattern" && fill.pattern) return fill.pattern.backgroundColor
    return "#ffffff"
  }

  const handleDownload = async (format: string, size: number) => {
    if (!currentCanvas && format !== 'svg') {
      toast.error("QR code not ready. Please wait a moment.")
      return
    }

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
    <div className="min-h-screen bg-background text-foreground p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <QrCode size={40} weight="duotone" className="text-primary" />
            <h1 className="text-4xl font-bold tracking-tight">QR Code Generator</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Create customized QR codes for URLs, text, Wi-Fi, and contact information
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Input</CardTitle>
                <CardDescription>Choose a type and enter your data</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={dataType} onValueChange={(v) => setDataType(v as DataType)}>
                  <TabsList className="grid w-full grid-cols-4 mb-6">
                    <TabsTrigger value="url" className="gap-2">
                      <Link size={16} weight="bold" />
                      <span className="hidden sm:inline">URL</span>
                    </TabsTrigger>
                    <TabsTrigger value="text" className="gap-2">
                      <TextAa size={16} weight="bold" />
                      <span className="hidden sm:inline">Text</span>
                    </TabsTrigger>
                    <TabsTrigger value="wifi" className="gap-2">
                      <WifiHigh size={16} weight="bold" />
                      <span className="hidden sm:inline">Wi-Fi</span>
                    </TabsTrigger>
                    <TabsTrigger value="contact" className="gap-2">
                      <IdentificationCard size={16} weight="bold" />
                      <span className="hidden sm:inline">Contact</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="url">
                    <UrlInput
                      value={urlData || ""}
                      onChange={(v) => {
                        setUrlData(v)
                        if (v) validateUrl(v)
                      }}
                      error={urlError}
                    />
                  </TabsContent>

                  <TabsContent value="text">
                    <TextInput value={textData || ""} onChange={setTextData} />
                  </TabsContent>

                  <TabsContent value="wifi">
                    <WifiInput
                      ssid={wifiSsid || ""}
                      password={wifiPassword || ""}
                      encryption={wifiEncryption || "WPA"}
                      onSsidChange={setWifiSsid}
                      onPasswordChange={setWifiPassword}
                      onEncryptionChange={setWifiEncryption}
                    />
                  </TabsContent>

                  <TabsContent value="contact">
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
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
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
          </div>

          <div className="space-y-6">
            <Card>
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

            <Button
              size="lg"
              className="w-full gap-2"
              disabled={!canGenerate}
              onClick={() => setDownloadDialogOpen(true)}
            >
              <DownloadSimple size={20} weight="bold" />
              Download QR Code
            </Button>
          </div>
        </div>
      </div>

      <DownloadDialog
        open={downloadDialogOpen}
        onOpenChange={setDownloadDialogOpen}
        onDownload={handleDownload}
      />

      <footer className="mt-16 pb-8">
        <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
          <span>Made by</span>
          <a 
            href="https://ranjansharma.info.np/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:text-accent transition-colors inline-flex items-center gap-1 group"
          >
            <Globe size={16} weight="duotone" className="group-hover:scale-110 transition-transform" />
            Konsept
          </a>
          <span className="text-muted-foreground/50">•</span>
          <a 
            href="https://github.com/Konseptt" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-foreground/60 hover:text-primary transition-colors inline-flex items-center gap-1 group"
          >
            <GithubLogo size={16} weight="duotone" className="group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </footer>
    </div>
  )
}

export default App