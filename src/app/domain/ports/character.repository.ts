/**
 * Puerto (Interface) - CharacterRepository
 * Define el contrato que deben cumplir los adaptadores
 */
import { Observable } from 'rxjs';
import { Character, CharacterResponse } from '../entities/character';

export interface ICharacterRepository {
  /**
   * Obtiene personajes con paginación opcional
   * @param page Número de página (por defecto 1)
   * @returns Observable con la respuesta de personajes
   */
  getCharacters(page?: number): Observable<CharacterResponse>;

  /**
   * Obtiene un personaje específico por su ID
   * @param id ID del personaje
   * @returns Observable con el personaje
   */
  getCharacterById(id: number): Observable<Character>;

  /**
   * Busca personajes por nombre
   * @param name Nombre del personaje a buscar
   * @returns Observable con personajes que coinciden
   */
  searchCharacterByName(name: string): Observable<CharacterResponse>;
}

/**
 * Token para inyección de dependencias
 */
export const CHARACTER_REPOSITORY_TOKEN = 'ICharacterRepository';
