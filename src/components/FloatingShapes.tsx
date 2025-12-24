import { motion } from "framer-motion"

export function FloatingShapes() {
  const shapes = [
    { size: 100, left: "10%", top: "20%", delay: 0, duration: 20 },
    { size: 150, left: "80%", top: "10%", delay: 2, duration: 25 },
    { size: 80, left: "15%", top: "70%", delay: 1, duration: 18 },
    { size: 120, left: "75%", top: "60%", delay: 3, duration: 22 },
    { size: 90, left: "50%", top: "85%", delay: 1.5, duration: 19 },
    { size: 110, left: "90%", top: "40%", delay: 2.5, duration: 24 },
  ]

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      
      {shapes.map((shape, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full hidden sm:block"
          style={{
            width: shape.size,
            height: shape.size,
            left: shape.left,
            top: shape.top,
            background: `radial-gradient(circle, ${
              i % 2 === 0 
                ? "rgba(91, 197, 197, 0.1)" 
                : "rgba(117, 216, 216, 0.08)"
            }, transparent)`,
            filter: "blur(40px)",
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 20, 0],
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: shape.duration,
            delay: shape.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(91,197,197,0.05),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(117,216,216,0.08),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(75,184,184,0.06),transparent_40%)]" />
    </div>
  )
}
