/**
 * Configuración de Providers para la Infraestructura
 * Inyecta los adaptadores HTTP como implementación de los puertos
 */
import { Provider } from '@angular/core';
import { CHARACTER_REPOSITORY_TOKEN } from '../../domain/ports/character.repository';
import { LOCATION_REPOSITORY_TOKEN } from '../../domain/ports/location.repository';
import { CharacterHttpAdapter } from '../adapters/character-http.adapter';
import { LocationHttpAdapter } from '../adapters/location-http.adapter';

export const infrastructureProviders: Provider[] = [
  {
    provide: CHARACTER_REPOSITORY_TOKEN,
    useClass: CharacterHttpAdapter
  },
  {
    provide: LOCATION_REPOSITORY_TOKEN,
    useClass: LocationHttpAdapter
  }
];
