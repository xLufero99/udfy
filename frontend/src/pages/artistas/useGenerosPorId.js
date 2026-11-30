import { useConsulta } from '../../hooks/useConsulta.js'
import { listarGeneros } from '../../services/generos.js'

/**
 * ArtistaResponse solo trae idGenero: aquí se obtiene el nombre de cada género.
 * Si esta consulta falla, las pantallas siguen funcionando sin mostrar el género.
 */
export function useGenerosPorId() {
  const { datos } = useConsulta(listarGeneros, 'generos-artistas')
  const generos = Array.isArray(datos) ? datos : []
  return new Map(generos.map((genero) => [genero.idGenero, genero.nombre]))
}