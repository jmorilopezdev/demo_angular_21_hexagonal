/**
 * Adaptador HTTP - CharacterHttpAdapter
 * Implementa la interfaz ICharacterRepository usando HttpClient
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ICharacterRepository } from '../../domain/ports/character.repository';
import { Character, CharacterResponse } from '../../domain/entities/character';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class CharacterHttpAdapter implements ICharacterRepository {
  private readonly apiUrl = environment.apiUrl + 'character';

  constructor(private httpClient: HttpClient) {}

  getCharacters(page: number = 1): Observable<CharacterResponse> {
    return this.httpClient.get<CharacterResponse>(`${this.apiUrl}?page=${page}`);
  }

  getCharacterById(id: number): Observable<Character> {
    return this.httpClient.get<Character>(`${this.apiUrl}/${id}`);
  }

  searchCharacterByName(name: string): Observable<CharacterResponse> {
    return this.httpClient.get<CharacterResponse>(`${this.apiUrl}?name=${name}`);
  }
}
