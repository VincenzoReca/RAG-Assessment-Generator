import Hero from '../Frontend/components/landing/Hero'
import ParticlesBackgroud from '../Frontend/components/ui/ParticlesBackgroud'

export default function Home() {
  return (
    <>
      <ParticlesBackgroud density={60} maxDistance={100} opacityMultiplier={0.4}/>
      <main className="relative min-h-screen">
        <Hero />
      </main>
    </>
  )
}