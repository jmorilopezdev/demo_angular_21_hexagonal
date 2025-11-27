/**
 * Caso de Uso: Obtener Personaje por ID
 */
import { Observable } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { ICharacterRepository, CHARACTER_REPOSITORY_TOKEN } from '../../domain/ports/character.repository';
import { Character } from '../../domain/entities/character';

@Injectable({
  providedIn: 'root'
})
export class GetCharacterByIdUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}

  execute(id: number): Observable<Character> {
    return this.characterRepository.getCharacterById(id);
  }
}
