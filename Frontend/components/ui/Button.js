export default function Button({ children, variant = 'primary', onClick }) {
  // Aggiungiamo 'transform' e 'duration' per rendere l'animazione fluida
  const baseStyle = "px-6 py-3 rounded-md font-medium transition-all duration-300 transform hover:scale-105 border-2"
  
  const variants = {
    // Sfondo bianco -> Hover: bordo bianco, sfondo nero
    // Seguendo la tua richiesta: colore opposto
    primary: "bg-black text-white border-gray-700 hover:bg-white hover:text-black hover:border-white",
    // Sfondo nero/outline -> Hover: bordo bianco, sfondo bianco
    outline: "bg-black text-white border-gray-700 hover:bg-white hover:text-black hover:border-white"
  }

  return (
    <button 
      className={`${baseStyle} ${variants[variant]}`} 
      onClick={onClick}
    >
      {children}
    </button>
  )
}