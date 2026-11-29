const ANIO = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="ly-footer">
      <p>
        <strong>UDfy</strong> · Plataforma de streaming musical
      </p>
      <p>Desarrollado por: Daniel Gomez, Nicolas Acevedo, Andres Bernal y Daniela Murillo</p>
      <p>© {ANIO} Universidad Distrital</p>
    </footer>
  )
}