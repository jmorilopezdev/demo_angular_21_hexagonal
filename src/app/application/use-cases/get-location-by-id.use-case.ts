/**
 * Caso de Uso: Obtener Locación por ID
 */
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { ILocationRepository, LOCATION_REPOSITORY_TOKEN } from '../../domain/ports/location.repository';
import { Location } from '../../domain/entities/location';

@Injectable({
  providedIn: 'root'
})
export class GetLocationByIdUseCase {
  constructor(
    @Inject(LOCATION_REPOSITORY_TOKEN)
    private locationRepository: ILocationRepository
  ) {}

  execute(id: number): Observable<Location> {
    return this.locationRepository.getLocationById(id);
  }
}
