import LoginForm from '../../Frontend/components/auth/LoginForm'
import ParticlesBackground from '../../Frontend/components/ui/ParticlesBackgroud'

export default function LoginPage() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-black">
      <ParticlesBackground density={60} maxDistance={100} opacityMultiplier={0.4}/>
      
      <main className="relative z-10 w-full flex justify-center px-4">
        <LoginForm />
      </main>
    </div>
  )
}