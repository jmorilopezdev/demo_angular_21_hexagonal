/**
 * Caso de Uso: Obtener Locaciones
 * Implementa la lógica de negocio para obtener locaciones
 */
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { ILocationRepository, LOCATION_REPOSITORY_TOKEN } from '../../domain/ports/location.repository';
import { LocationResponse } from '../../domain/entities/location';

@Injectable({
  providedIn: 'root'
})
export class GetLocationsUseCase {
  constructor(
    @Inject(LOCATION_REPOSITORY_TOKEN)
    private locationRepository: ILocationRepository
  ) {}

  /**
   * Ejecuta el caso de uso para obtener locaciones
   * @param page Número de página (opcional)
   * @returns Observable con las locaciones
   */
  execute(page?: number): Observable<LocationResponse> {
    return this.locationRepository.getLocations(page);
  }
}
