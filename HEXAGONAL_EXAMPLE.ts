// EJEMPLO: Cómo usar la Arquitectura Hexagonal

// ============================================================================
// 1. ENTIDADES (DOMAIN)
// ============================================================================

// src/app/domain/entities/character.ts
export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  gender: string;
  image: string;
  // ... más propiedades
}

export interface CharacterResponse {
  info: { count: number; pages: number; next: string | null; prev: string | null };
  results: Character[];
}


// ============================================================================
// 2. PUERTOS / INTERFACES (DOMAIN)
// ============================================================================

// src/app/domain/ports/character.repository.ts
import { Observable } from 'rxjs';

export interface ICharacterRepository {
  getCharacters(page?: number): Observable<CharacterResponse>;
  getCharacterById(id: number): Observable<Character>;
  searchCharacterByName(name: string): Observable<CharacterResponse>;
}

export const CHARACTER_REPOSITORY_TOKEN = 'ICharacterRepository';


// ============================================================================
// 3. CASOS DE USO (APPLICATION)
// ============================================================================

// src/app/application/use-cases/get-characters.use-case.ts
import { Inject, Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GetCharactersUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}

  execute(page?: number): Observable<CharacterResponse> {
    return this.characterRepository.getCharacters(page);
  }
}


// ============================================================================
// 4. ADAPTADORES (INFRASTRUCTURE)
// ============================================================================

// src/app/infrastructure/adapters/character-http.adapter.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class CharacterHttpAdapter implements ICharacterRepository {
  private readonly apiUrl = 'https://rickandmortyapi.com/api/character';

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


// ============================================================================
// 5. CONFIGURACIÓN (INFRASTRUCTURE)
// ============================================================================

// src/app/infrastructure/config/providers.ts
import { Provider } from '@angular/core';

export const infrastructureProviders: Provider[] = [
  {
    provide: CHARACTER_REPOSITORY_TOKEN,
    useClass: CharacterHttpAdapter
  }
];


// ============================================================================
// 6. COMPONENTE (PRESENTATION)
// ============================================================================

// src/app/presentation/components/character-list.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GetCharactersUseCase } from '../../application/use-cases/get-characters.use-case';

@Component({
  selector: 'app-character-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-list.component.html',
  styleUrl: './character-list.component.scss'
})
export class CharacterListComponent implements OnInit {
  characters = signal<Character[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  currentPage = signal(1);

  constructor(private getCharactersUseCase: GetCharactersUseCase) {}

  ngOnInit(): void {
    this.loadCharacters();
  }

  loadCharacters(page: number = 1): void {
    this.isLoading.set(true);
    this.error.set(null);

    // El componente no sabe cómo se obtienen los datos
    // Solo ejecuta el caso de uso
    this.getCharactersUseCase.execute(page).subscribe({
      next: (response) => {
        this.characters.set(response.results);
        this.currentPage.set(page);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Error: ' + err.message);
        this.isLoading.set(false);
      }
    });
  }
}


// ============================================================================
// 7. APLICACIÓN PRINCIPAL (APP)
// ============================================================================

// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { infrastructureProviders } from './infrastructure/config/providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    ...infrastructureProviders  // Inyectar los adaptadores
  ]
};


// ============================================================================
// VENTAJAS DEMOSTRADAS EN ESTE EJEMPLO
// ============================================================================

/*

1. SEPARACIÓN DE RESPONSABILIDADES
   - Domain: Define QUÉ hacer
   - Application: Define CÓMO hacer (casos de uso)
   - Infrastructure: Implementa LOS DETALLES TÉCNICOS
   - Presentation: MUESTRA los datos al usuario

2. TESTABILIDAD
   Para testear el componente, creamos un mock del caso de uso:

   describe('CharacterListComponent', () => {
     let mockUseCase: jasmine.SpyObj<GetCharactersUseCase>;

     beforeEach(() => {
       mockUseCase = jasmine.createSpyObj('GetCharactersUseCase', ['execute']);
       TestBed.configureTestingModule({
         providers: [
           { provide: GetCharactersUseCase, useValue: mockUseCase }
         ]
       });
     });

     it('should load characters on init', () => {
       mockUseCase.execute.and.returnValue(of({ results: [...] }));
       // Test...
     });
   });

3. CAMBIAR IMPLEMENTACIONES SIN AFECTAR EL RESTO

   // Para testing, usar un mock:
   providers: [
     { provide: CHARACTER_REPOSITORY_TOKEN, useClass: MockCharacterAdapter }
   ]

   // Para producción, usar HTTP:
   providers: [
     { provide: CHARACTER_REPOSITORY_TOKEN, useClass: CharacterHttpAdapter }
   ]

   // En el futuro, usar GraphQL:
   providers: [
     { provide: CHARACTER_REPOSITORY_TOKEN, useClass: CharacterGraphQLAdapter }
   ]

4. REUTILIZACIÓN DE CÓDIGO
   - GetCharactersUseCase puede usarse en:
     - CharacterListComponent
     - CharacterCarouselComponent
     - Cualquier otro componente que necesite personajes

   - El adaptador puede reemplazarse sin cambiar los casos de uso

5. INDEPENDENCIA DEL FRAMEWORK
   - El dominio no depende de Angular
   - Los casos de uso podrían usarse en una aplicación desktop, mobile, etc.

*/
