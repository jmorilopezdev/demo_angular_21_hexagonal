/**
 * Caso de Uso: Buscar Locación por Nombre
 */
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { ILocationRepository, LOCATION_REPOSITORY_TOKEN } from '../../domain/ports/location.repository';
import { LocationResponse } from '../../domain/entities/location';

@Injectable({
  providedIn: 'root'
})
export class SearchLocationUseCase {
  constructor(
    @Inject(LOCATION_REPOSITORY_TOKEN)
    private locationRepository: ILocationRepository
  ) {}

  execute(name: string): Observable<LocationResponse> {
    return this.locationRepository.searchLocationByName(name);
  }
}
