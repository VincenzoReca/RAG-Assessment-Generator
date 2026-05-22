'use client'
import { useEffect, useRef } from 'react'

export default function ParticlesBackground({ density = 45, maxDistance = 100, opacityMultiplier = 0.6 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    let particles = []
    let animationFrameId

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      init() 
    }

    class Particle {
      constructor() {
        this.reset()
      }

      reset() {
        this.x = Math.random() * window.innerWidth
        this.y = Math.random() * window.innerHeight
        this.vx = (Math.random() - 0.5) * 0.55
        this.vy = (Math.random() - 0.5) * 0.55
        this.radius = 1.5
        this.alpha = 0
        this.fadePhase = 'in'
        this.holdTime = Math.random() * 200 + 100
        this.currentHold = 0
        this.fadeSpeed = Math.random() * 0.005 + 0.002
      }

      update() {
        this.x += this.vx
        this.y += this.vy
        
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1

        if (this.fadePhase === 'in') {
          this.alpha += this.fadeSpeed
          if (this.alpha >= 1) {
            this.alpha = 1
            this.fadePhase = 'hold'
          }
        } else if (this.fadePhase === 'hold') {
          this.currentHold++
          if (this.currentHold >= this.holdTime) {
            this.fadePhase = 'out'
          }
        } else if (this.fadePhase === 'out') {
          this.alpha -= this.fadeSpeed
          if (this.alpha <= 0) {
            this.reset()
          }
        }
      }

      draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${this.alpha * opacityMultiplier})`
        ctx.fill()
      }
    }

    const init = () => {
      particles = Array.from({ length: density }, () => new Particle())
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      particles.forEach((p, i) => {
        p.update()
        p.draw()
        
        for (let j = i + 1; j < particles.length; j++) {
          const dx = p.x - particles[j].x
          const dy = p.y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          
          if (dist < maxDistance) {
            const fadeRatio = 1 - (dist / (maxDistance * 2.5))
            const lineAlpha = Math.min(p.alpha, particles[j].alpha) * opacityMultiplier * fadeRatio
            
            if (lineAlpha > 0) {
              ctx.beginPath()
              ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha})`
              ctx.lineWidth = 0.8
              ctx.moveTo(p.x, p.y)
              ctx.lineTo(particles[j].x, particles[j].y)
              ctx.stroke()
            }
          }
        }
      })
      animationFrameId = requestAnimationFrame(animate)
    }

    window.addEventListener('resize', resize)
    resize() 
    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [density, maxDistance, opacityMultiplier])

  return (
    <canvas
      ref={canvasRef}
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        width: '100vw', 
        height: '100vh', 
        zIndex: 10, 
        pointerEvents: 'none',
        background: 'transparent'
      }}
    />
  )
}