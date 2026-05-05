/**
 * DTO para la entidad Institución.
 * Refleja exactamente la estructura de es.jlrn.microservices.core_microservice.dto.Institutions.InstitutionDTO
 */
export interface InstitutionDTO {
  id?: number;              // Long en Java -> number en TS (opcional para el POST)
  name: string;             // @NotBlank
  address: string;          // @NotBlank
  email: string;            // @Email
  website?: string;         // Opcional
  description?: string;     // Opcional
  activo?: boolean;         // Boolean en Java -> boolean en TS

  /** * Campos de auditoría (Solo lectura)
   * En Angular, LocalDateTime se recibe usualmente como string (formato ISO 8601) 
   * o se puede manejar como objeto Date.
   */
  createdAt?: string | Date;
  updatedAt?: string | Date;
}