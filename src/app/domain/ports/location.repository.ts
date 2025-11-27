/**
 * Puerto (Interface) - LocationRepository
 * Define el contrato que deben cumplir los adaptadores
 */
import { Observable } from 'rxjs';
import { Location, LocationResponse } from '../entities/location';

export interface ILocationRepository {
  /**
   * Obtiene locaciones con paginación opcional
   * @param page Número de página (por defecto 1)
   * @returns Observable con la respuesta de locaciones
   */
  getLocations(page?: number): Observable<LocationResponse>;

  /**
   * Obtiene una locación específica por su ID
   * @param id ID de la locación
   * @returns Observable con la locación
   */
  getLocationById(id: number): Observable<Location>;

  /**
   * Busca locaciones por nombre
   * @param name Nombre de la locación a buscar
   * @returns Observable con locaciones que coinciden
   */
  searchLocationByName(name: string): Observable<LocationResponse>;
}

/**
 * Token para inyección de dependencias
 */
export const LOCATION_REPOSITORY_TOKEN = 'ILocationRepository';
