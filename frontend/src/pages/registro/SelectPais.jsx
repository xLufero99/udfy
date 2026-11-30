import { Select } from '../../components/ui'
import { OTROS_PAISES, PAISES_COMUNES, TODOS_LOS_PAISES } from '../../utils/paises.js'

/**
 * Lista desplegable de países. Se usa igual que <Select>:
 * <SelectPais label="País" name="pais" value={pais} onChange={...} error={...} />
 *
 * Si `value` trae un país que no está en la lista (por ejemplo, uno guardado antes
 * como texto libre), se agrega como primera opción para no perderlo.
 */
export default function SelectPais({ value, ...props }) {
  const desconocido = value && !TODOS_LOS_PAISES.includes(value)

  return (
    <Select value={value} {...props}>
      <option value="">Elige un país</option>
      {desconocido && <option value={value}>{value}</option>}
      <optgroup label="Más comunes">
        {PAISES_COMUNES.map((pais) => (
          <option key={pais} value={pais}>
            {pais}
          </option>
        ))}
      </optgroup>
      <optgroup label="Todos los países">
        {OTROS_PAISES.map((pais) => (
          <option key={pais} value={pais}>
            {pais}
          </option>
        ))}
      </optgroup>
    </Select>
  )
}