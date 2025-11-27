/**
 * Caso de Uso: Obtener Personajes
 * Implementa la lógica de negocio para obtener personajes
 */
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { ICharacterRepository, CHARACTER_REPOSITORY_TOKEN } from '../../domain/ports/character.repository';
import { CharacterResponse } from '../../domain/entities/character';

@Injectable({
  providedIn: 'root'
})
export class GetCharactersUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}

  /**
   * Ejecuta el caso de uso para obtener personajes
   * @param page Número de página (opcional)
   * @returns Observable con los personajes
   */
  execute(page?: number): Observable<CharacterResponse> {
    return this.characterRepository.getCharacters(page);
  }
}
