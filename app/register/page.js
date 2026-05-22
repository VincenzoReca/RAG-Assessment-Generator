import RegisterForm from '../../Frontend/components/auth/RegisterForm'
import ParticlesBackground from '../../Frontend/components/ui/ParticlesBackgroud'

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center bg-black">
      <ParticlesBackground density={60} maxDistance={100} opacityMultiplier={0.4}/>
      
      <main className="relative z-10 w-full flex justify-center px-4">
        <RegisterForm />
      </main>
    </div>
  )
}