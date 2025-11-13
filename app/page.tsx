'use client'

import { useEffect, useRef } from 'react'

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Set canvas to full viewport
    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Animation state
    let frame = 0
    let zoom = 1.0
    const zoomSpeed = 0.0002 // Very slow zoom

    // Rain particles
    const raindrops: Array<{ x: number; y: number; speed: number; length: number; opacity: number }> = []
    for (let i = 0; i < 200; i++) {
      raindrops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 2 + Math.random() * 3,
        length: 10 + Math.random() * 20,
        opacity: 0.1 + Math.random() * 0.3
      })
    }

    // Fog particles
    const fogParticles: Array<{ x: number; y: number; radius: number; speed: number; opacity: number }> = []
    for (let i = 0; i < 50; i++) {
      fogParticles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: 50 + Math.random() * 150,
        speed: 0.1 + Math.random() * 0.3,
        opacity: 0.02 + Math.random() * 0.05
      })
    }

    // Draw Eiffel Tower simplified silhouette
    const drawEiffelTower = (centerX: number, centerY: number, scale: number) => {
      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.scale(scale, scale)

      // Tower structure
      ctx.strokeStyle = 'rgba(255, 220, 150, 0.9)'
      ctx.lineWidth = 3 / scale
      ctx.lineCap = 'round'

      // Main tower body (simplified trapezoid)
      ctx.beginPath()
      ctx.moveTo(-40, 100) // Bottom left
      ctx.lineTo(-15, -120) // Top left
      ctx.lineTo(15, -120) // Top right
      ctx.lineTo(40, 100) // Bottom right
      ctx.stroke()

      // Cross beams
      for (let i = -100; i < 100; i += 25) {
        const width = 30 - (i + 100) * 0.15
        ctx.beginPath()
        ctx.moveTo(-width, i)
        ctx.lineTo(width, i)
        ctx.stroke()
      }

      // Vertical center supports
      ctx.beginPath()
      ctx.moveTo(0, -120)
      ctx.lineTo(0, 100)
      ctx.stroke()

      // Top antenna
      ctx.strokeStyle = 'rgba(255, 220, 150, 0.7)'
      ctx.lineWidth = 2 / scale
      ctx.beginPath()
      ctx.moveTo(0, -120)
      ctx.lineTo(0, -160)
      ctx.stroke()

      // Glow effect
      ctx.shadowBlur = 30
      ctx.shadowColor = 'rgba(255, 200, 100, 0.6)'
      ctx.strokeStyle = 'rgba(255, 220, 150, 0.4)'
      ctx.lineWidth = 8 / scale
      ctx.beginPath()
      ctx.moveTo(-40, 100)
      ctx.lineTo(-15, -120)
      ctx.lineTo(15, -120)
      ctx.lineTo(40, 100)
      ctx.stroke()

      ctx.restore()
    }

    // Animation loop
    const animate = () => {
      frame++
      zoom += zoomSpeed

      // Dark noir background with teal-orange grade
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#0a0e1a')
      gradient.addColorStop(0.5, '#0d1520')
      gradient.addColorStop(1, '#121820')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Apply zoom transform
      ctx.save()
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.scale(zoom, zoom)
      ctx.translate(-canvas.width / 2, -canvas.height / 2)

      // Draw fog layers (behind tower)
      fogParticles.forEach(fog => {
        fog.x += fog.speed
        if (fog.x > canvas.width + fog.radius) {
          fog.x = -fog.radius
          fog.y = Math.random() * canvas.height
        }

        const gradient = ctx.createRadialGradient(fog.x, fog.y, 0, fog.x, fog.y, fog.radius)
        gradient.addColorStop(0, `rgba(180, 200, 220, ${fog.opacity})`)
        gradient.addColorStop(1, 'rgba(180, 200, 220, 0)')
        ctx.fillStyle = gradient
        ctx.fillRect(fog.x - fog.radius, fog.y - fog.radius, fog.radius * 2, fog.radius * 2)
      })

      // Draw Eiffel Tower
      const towerScale = 1.8
      drawEiffelTower(canvas.width / 2, canvas.height * 0.65, towerScale)

      // Draw rain
      ctx.strokeStyle = 'rgba(200, 220, 240, 0.3)'
      ctx.lineWidth = 1
      raindrops.forEach(drop => {
        drop.y += drop.speed
        if (drop.y > canvas.height) {
          drop.y = -drop.length
          drop.x = Math.random() * canvas.width
        }

        ctx.globalAlpha = drop.opacity
        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x - 1, drop.y + drop.length)
        ctx.stroke()
        ctx.globalAlpha = 1
      })

      // More fog (in front of tower)
      ctx.globalAlpha = 0.15
      for (let i = 0; i < 3; i++) {
        const x = canvas.width / 2 + Math.sin(frame * 0.003 + i) * 200
        const y = canvas.height * 0.7 + i * 50
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 250)
        gradient.addColorStop(0, 'rgba(140, 160, 180, 0.1)')
        gradient.addColorStop(1, 'rgba(140, 160, 180, 0)')
        ctx.fillStyle = gradient
        ctx.fillRect(x - 250, y - 250, 500, 500)
      }
      ctx.globalAlpha = 1

      ctx.restore()

      // Film grain overlay
      ctx.globalAlpha = 0.03
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      for (let i = 0; i < imageData.data.length; i += 4) {
        if (Math.random() > 0.95) {
          const noise = Math.random() * 50
          imageData.data[i] += noise
          imageData.data[i + 1] += noise
          imageData.data[i + 2] += noise
        }
      }
      ctx.putImageData(imageData, 0, 0)
      ctx.globalAlpha = 1

      // Vignette effect
      const vignetteGradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.height * 0.3,
        canvas.width / 2,
        canvas.height / 2,
        canvas.height * 0.9
      )
      vignetteGradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
      vignetteGradient.addColorStop(1, 'rgba(0, 0, 0, 0.7)')
      ctx.fillStyle = vignetteGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <main style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#000' }}>
      <canvas ref={canvasRef} />
    </main>
  )
}
