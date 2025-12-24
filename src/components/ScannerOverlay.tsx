import { motion } from "framer-motion"
import { Check } from "@phosphor-icons/react"

interface ScannerOverlayProps {
  isActive: boolean
  onScanComplete?: () => void
}

export function ScannerOverlay({ isActive, onScanComplete }: ScannerOverlayProps) {
  if (!isActive) return null

  return (
    <motion.div
      className="absolute inset-0 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute top-4 left-4 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
      <div className="absolute top-4 right-4 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />

      <motion.div
        className="absolute left-4 right-4 h-1 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_10px_rgba(91,197,197,0.8)]"
        initial={{ top: "1rem" }}
        animate={{ top: "calc(100% - 1rem)" }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
          repeatType: "reverse"
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent to-transparent blur-sm" />
      </motion.div>

      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 2, duration: 0.3 }}
        onAnimationComplete={onScanComplete}
      >
        <motion.div
          className="bg-primary/20 backdrop-blur-sm rounded-full p-3 border-2 border-primary"
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.5, repeat: 2 }}
        >
          <Check size={32} weight="bold" className="text-primary" />
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute inset-0 bg-primary/5"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.div>
  )
}
