import { useEffect, useRef, useState } from "react"
import { Html5Qrcode } from "html5-qrcode"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Camera,
  Keyboard,
  ScanLine,
  RotateCcw,
  User,
  Mail,
  CalendarDays,
} from "lucide-react"
import { apiService } from "@/services/api"
import type { UserEventResDto } from "@/api/models/UserEventResDto"
import { cn } from "@/lib/utils"

type QrScannerSheetProps = Readonly<{
  open: boolean
  onOpenChange: (open: boolean) => void
  eventTitle: string
}>

type ScanState = "idle" | "scanning" | "loading" | "success" | "error"
type Mode = "camera" | "manual"

const SCANNER_ID = "qr-scanner-container"

export function QrScannerSheet({
  open,
  onOpenChange,
  eventTitle,
}: QrScannerSheetProps) {
  const [mode, setMode] = useState<Mode>("camera")
  const [scanState, setScanState] = useState<ScanState>("idle")
  const [result, setResult] = useState<UserEventResDto | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [manualCode, setManualCode] = useState("")
  const [cameraError, setCameraError] = useState(false)

  const scannerRef = useRef<Html5Qrcode | null>(null)
  const hasScannedRef = useRef(false)

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop()
        }
        scannerRef.current.clear()
      } catch {
        // ignore cleanup errors
      }
      scannerRef.current = null
    }
  }

  const startScanner = async () => {
    hasScannedRef.current = false
    setCameraError(false)
    setScanState("scanning")
    try {
      const scanner = new Html5Qrcode(SCANNER_ID)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 }, aspectRatio: 1.0 },
        async decodedText => {
          if (hasScannedRef.current) return
          hasScannedRef.current = true
          await stopScanner()
          await validateQr(decodedText)
        },
        () => {}
      )
    } catch {
      setCameraError(true)
      setMode("manual")
      setScanState("idle")
    }
  }

  const validateQr = async (qrcode: string) => {
    setScanState("loading")
    try {
      const data =
        await apiService.userEvents.userEventControllerValidateQrCodeV1({
          requestBody: { qrcode },
        })
      setResult(data)
      setScanState("success")
    } catch (err: unknown) {
      const apiErr = err as { status?: number; body?: { message?: string } }
      let msg = "QR code invalide ou introuvable"
      if (apiErr?.status === 400) msg = "Ce billet a déjà été utilisé"
      else if (apiErr?.status === 404) msg = "Billet introuvable"
      else if (apiErr?.body?.message) msg = apiErr.body.message
      setErrorMessage(msg)
      setScanState("error")
    }
  }

  const reset = async () => {
    setResult(null)
    setErrorMessage("")
    setManualCode("")
    if (mode === "camera") await startScanner()
    else setScanState("idle")
  }

  const handleClose = async (v: boolean) => {
    if (!v) {
      await stopScanner()
      setScanState("idle")
      setResult(null)
      setErrorMessage("")
      setManualCode("")
      setCameraError(false)
    }
    onOpenChange(v)
  }

  const switchToCamera = async () => {
    setMode("camera")
    setScanState("idle")
    setTimeout(() => startScanner(), 100)
  }

  const switchToManual = async () => {
    await stopScanner()
    setMode("manual")
    setScanState("idle")
    setManualCode("")
  }

  useEffect(() => {
    if (open && mode === "camera" && scanState === "idle") {
      const timer = setTimeout(() => startScanner(), 500)
      return () => clearTimeout(timer)
    }
    if (!open) stopScanner()
  }, [open])

  useEffect(() => {
    return () => {
      stopScanner()
    }
  }, [])

  const isResultState = scanState === "success" || scanState === "error"

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="bottom"
        className="max-h-[92dvh] overflow-y-auto rounded-t-3xl px-5 pb-12"
      >
        {/* Handle bar */}
        <div className="mx-auto mt-2 mb-5 h-1.5 w-12 rounded-full bg-muted-foreground/20" />

        <SheetHeader className="mb-6 text-left px-0">
          <SheetTitle className="flex items-center gap-2.5 text-xl">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ScanLine className="h-5 w-5" />
            </div>
            Scanner un billet
          </SheetTitle>
          <p className="text-sm text-muted-foreground truncate mt-1 ml-0.5">
            {eventTitle}
          </p>
        </SheetHeader>

        {/* ─── Mode tab switcher ─── */}
        {!isResultState && scanState !== "loading" && (
          <div className="flex bg-muted rounded-xl p-1 mb-5">
            <button
              onClick={switchToCamera}
              disabled={cameraError}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all",
                mode === "camera"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground disabled:opacity-40"
              )}
            >
              <Camera className="h-4 w-4" />
              Caméra
            </button>
            <button
              onClick={switchToManual}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all",
                mode === "manual"
                  ? "bg-background shadow-sm text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Keyboard className="h-4 w-4" />
              Manuel
            </button>
          </div>
        )}

        {/* ─── Camera mode ─── */}
        {mode === "camera" && !isResultState && scanState !== "loading" && (
          <div className="space-y-3">
            <div
              id={SCANNER_ID}
              className="w-full overflow-hidden rounded-2xl bg-black"
            />
            {scanState === "scanning" && (
              <p className="text-center text-sm text-muted-foreground py-1">
                Pointez la caméra vers le QR code du billet
              </p>
            )}
          </div>
        )}

        {/* ─── Manual mode ─── */}
        {mode === "manual" && scanState === "idle" && (
          <div className="space-y-4">
            {cameraError && (
              <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-700">
                <Camera className="h-4 w-4 mt-0.5 shrink-0" />
                Caméra non disponible sur cet appareil.
              </div>
            )}
            <Input
              id="qr-manual"
              placeholder="Collez ou tapez le code QR..."
              value={manualCode}
              onChange={e => setManualCode(e.target.value)}
              onKeyDown={e =>
                e.key === "Enter" &&
                manualCode.trim() &&
                validateQr(manualCode.trim())
              }
              className="h-12 text-base"
              autoFocus
            />
            <Button
              size="lg"
              className="w-full h-12 text-base font-semibold"
              onClick={() => validateQr(manualCode.trim())}
              disabled={!manualCode.trim()}
            >
              Valider le billet
            </Button>
          </div>
        )}

        {/* ─── Loading ─── */}
        {scanState === "loading" && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
            <p className="text-base font-medium text-muted-foreground">
              Validation en cours...
            </p>
          </div>
        )}

        {/* ─── Success ─── */}
        {scanState === "success" && result && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                <CheckCircle2 className="h-14 w-14 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  Billet validé !
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Entrée accordée — première utilisation
                </p>
              </div>
            </div>

            <div className="rounded-2xl border bg-card divide-y overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Participant</p>
                  <p className="font-semibold truncate">
                    {result.user?.username ?? "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium text-sm truncate">
                    {result.user?.email ?? "—"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Événement</p>
                  <p className="font-semibold truncate">
                    {result.event?.title ?? "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <Button
                variant="outline"
                size="lg"
                className="flex-1 gap-2"
                onClick={reset}
              >
                <RotateCcw className="h-4 w-4" />
                Scanner un autre
              </Button>
              <Button
                size="lg"
                className="flex-1"
                onClick={() => handleClose(false)}
              >
                Fermer
              </Button>
            </div>
          </div>
        )}

        {/* ─── Error ─── */}
        {scanState === "error" && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-destructive/10">
                <XCircle className="h-14 w-14 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">
                  Billet refusé
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {errorMessage}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                size="lg"
                className="flex-1 gap-2"
                onClick={reset}
              >
                <RotateCcw className="h-4 w-4" />
                Réessayer
              </Button>
              <Button
                size="lg"
                className="flex-1"
                onClick={() => handleClose(false)}
              >
                Fermer
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
