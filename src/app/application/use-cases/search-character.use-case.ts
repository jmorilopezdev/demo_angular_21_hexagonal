/**
 * Caso de Uso: Buscar Personaje por Nombre
 */
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { ICharacterRepository, CHARACTER_REPOSITORY_TOKEN } from '../../domain/ports/character.repository';
import { CharacterResponse } from '../../domain/entities/character';

@Injectable({
  providedIn: 'root'
})
export class SearchCharacterUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}

  execute(name: string): Observable<CharacterResponse> {
    return this.characterRepository.searchCharacterByName(name);
  }
}
