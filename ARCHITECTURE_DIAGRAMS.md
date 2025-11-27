# Diagrama Visual - Arquitectura Hexagonal

## 1. Capas de la Arquitectura

```
╔════════════════════════════════════════════════════════════════════════════╗
║                          🎨 PRESENTATION LAYER                            ║
║                      (Interfaz de Usuario)                                ║
║                                                                            ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  CharacterListComponent                                          │    ║
║  │  - Maneja eventos del usuario                                   │    ║
║  │  - Actualiza estado con Signals                                 │    ║
║  │  - Renderiza templates                                          │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║                                   ↓                                        ║
║                         Inyecta GetCharactersUseCase                      ║
╚════════════════════════════════════════════════════════════════════════════╝
                                   ↓
╔════════════════════════════════════════════════════════════════════════════╗
║                          📊 APPLICATION LAYER                             ║
║                       (Lógica de Negocio)                                ║
║                                                                            ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  GetCharactersUseCase                                            │    ║
║  │  - Orquesta la lógica de obtener personajes                      │    ║
║  │  - Inyecta ICharacterRepository                                  │    ║
║  │  - Ejecuta métodos del repositorio                              │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  GetCharacterByIdUseCase                                         │    ║
║  │  - Obtiene un personaje específico                              │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  SearchCharacterUseCase                                          │    ║
║  │  - Busca personajes por nombre                                   │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║                                   ↓                                        ║
║                    Utiliza ICharacterRepository                           ║
╚════════════════════════════════════════════════════════════════════════════╝
                                   ↓
╔════════════════════════════════════════════════════════════════════════════╗
║                            🎯 DOMAIN LAYER                                ║
║                       (Lógica Pura del Negocio)                          ║
║                                                                            ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  ENTITIES                                                        │    ║
║  │  - Character                                                     │    ║
║  │  - Location                                                      │    ║
║  │  - CharacterResponse                                             │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  PORTS (Interfaces/Contratos)                                   │    ║
║  │                                                                  │    ║
║  │  interface ICharacterRepository {                               │    ║
║  │    getCharacters(page?: number): Observable<CharacterResponse> │    ║
║  │    getCharacterById(id: number): Observable<Character>         │    ║
║  │    searchCharacterByName(name: string): Observable<...>        │    ║
║  │  }                                                               │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║                                   ↓                                        ║
║                 Implementada por CharacterHttpAdapter                     ║
╚════════════════════════════════════════════════════════════════════════════╝
                                   ↓
╔════════════════════════════════════════════════════════════════════════════╗
║                         🔌 INFRASTRUCTURE LAYER                           ║
║                      (Detalles Técnicos)                                 ║
║                                                                            ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  ADAPTERS                                                        │    ║
║  │  ┌────────────────────────────────────────────────────────────┐ │    ║
║  │  │  CharacterHttpAdapter implements ICharacterRepository      │ │    ║
║  │  │                                                             │ │    ║
║  │  │  getCharacters() {                                          │ │    ║
║  │  │    return this.httpClient.get(apiUrl + '?page=...')       │ │    ║
║  │  │  }                                                          │ │    ║
║  │  │                                                             │ │    ║
║  │  │  searchCharacterByName(name) {                             │ │    ║
║  │  │    return this.httpClient.get(apiUrl + '?name=...')       │ │    ║
║  │  │  }                                                          │ │    ║
║  │  └────────────────────────────────────────────────────────────┘ │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║  ┌──────────────────────────────────────────────────────────────────┐    ║
║  │  CONFIG                                                          │    ║
║  │  providers = [                                                   │    ║
║  │    {                                                             │    ║
║  │      provide: CHARACTER_REPOSITORY_TOKEN,                       │    ║
║  │      useClass: CharacterHttpAdapter                             │    ║
║  │    }                                                             │    ║
║  │  ]                                                               │    ║
║  └──────────────────────────────────────────────────────────────────┘    ║
║                                   ↓                                        ║
║              Realiza llamadas HTTP a APIs externas                        ║
╚════════════════════════════════════════════════════════════════════════════╝
                                   ↓
╔════════════════════════════════════════════════════════════════════════════╗
║                     🌐 EXTERNAL API / DATABASE                            ║
║                                                                            ║
║  https://rickandmortyapi.com/api/character                                ║
║                                                                            ║
║  GET /character?page=1                                                    ║
║  GET /character/{id}                                                      ║
║  GET /character?name=Rick                                                 ║
╚════════════════════════════════════════════════════════════════════════════╝
```

## 2. Flujo de una Solicitud (Request/Response)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│  1. USUARIO INTERACTÚA                                                 │
│     ↓                                                                   │
│  2. EVENTO EN COMPONENTE                                               │
│     this.searchCharacter()                                             │
│     ↓                                                                   │
│  3. EJECUTA CASO DE USO                                                │
│     this.searchCharacterUseCase.execute("Rick")                       │
│     ↓                                                                   │
│  4. CASO DE USO LLAMA REPOSITORIO                                      │
│     this.characterRepository.searchCharacterByName("Rick")             │
│     ↓                                                                   │
│  5. ADAPTADOR REALIZA HTTP                                             │
│     this.httpClient.get("...?name=Rick")                              │
│     ↓                                                                   │
│  6. SOLICITUD HTTP A API                                               │
│     GET https://rickandmortyapi.com/api/character?name=Rick           │
│     ↓                                                                   │
│  ═════════════════════════════════════════════════════════════════    │
│     INTERNET / API EXTERNA                                             │
│  ═════════════════════════════════════════════════════════════════    │
│     ↓                                                                   │
│  7. RESPUESTA JSON                                                      │
│     {                                                                  │
│       "info": { "count": 5, "pages": 1, ... },                         │
│       "results": [                                                      │
│         { "id": 1, "name": "Rick", ... },                              │
│         ...                                                             │
│       ]                                                                │
│     }                                                                  │
│     ↓                                                                   │
│  8. ADAPTADOR RETORNA Observable<CharacterResponse>                    │
│     ↓                                                                   │
│  9. CASO DE USO PASA LA RESPUESTA                                       │
│     ↓                                                                   │
│  10. COMPONENTE RECIBE EN SUBSCRIBE                                     │
│      response => {                                                      │
│        this.characters.set(response.results)                           │
│        this.isLoading.set(false)                                      │
│      }                                                                 │
│      ↓                                                                  │
│  11. ESTADO SE ACTUALIZA (Signals)                                      │
│      ↓                                                                  │
│  12. TEMPLATE SE RE-RENDERIZA                                           │
│      ↓                                                                  │
│  13. USUARIO VE LOS RESULTADOS                                          │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

## 3. Matriz de Dependencias

```
                  PRESENTATION   APPLICATION   DOMAIN   INFRASTRUCTURE
                  ─────────────   ────────────   ──────   ──────────────

PRESENTATION           X              →            →            (NO!)
APPLICATION                           X            →             →
DOMAIN                                             X             (NO!)
INFRASTRUCTURE                                                    X

Regla: Las flechas solo pueden apuntar HACIA ADENTRO →

✓ Presentation puede usar Application
✓ Application puede usar Domain
✓ Infrastructure implementa Domain
✗ Domain NO puede usar Infrastructure
✗ Presentation NO puede usar Infrastructure directamente
```

## 4. Cambio de Adaptador (Switching Adapters)

```
SIN ARQUITECTURA HEXAGONAL:
┌────────────────────────────────────────────────┐
│  Component                                     │
│  ├─ HTTP Logic                                │
│  ├─ Error Handling                            │
│  └─ Business Logic                            │
└────────────────────────────────────────────────┘
        ↓ Si quiero cambiar a GraphQL...
    TENGO QUE REESCRIBIR EL COMPONENTE 😞


CON ARQUITECTURA HEXAGONAL:
┌────────────────────────────────────────────────┐
│  Component  → UseCase  → ICharacterRepository  │
└────────────────────────────────────────────────┘
                            ↓
                    ┌───────┴────────┐
                    ↓                ↓
            CharacterHttpAdapter   CharacterGraphQLAdapter
            (REST)                 (GraphQL)

        Solo cambio este proveedor:
        
        ANTES:
        { provide: CHARACTER_REPOSITORY_TOKEN,
          useClass: CharacterHttpAdapter }
        
        DESPUÉS:
        { provide: CHARACTER_REPOSITORY_TOKEN,
          useClass: CharacterGraphQLAdapter }
        
        El Component Y UseCase NO CAMBIAN ✓ 😊
```

## 5. Testing - Inyección de Mocks

```
FLUJO DE TESTING:

Component
  ↓ (inyecta)
GetCharactersUseCase
  ↓ (inyecta)
ICharacterRepository ← 🔗 EN TESTING, INYECTAMOS UN MOCK
  ↓
En Prod: CharacterHttpAdapter
En Test: MockCharacterRepository

describe('CharacterListComponent', () => {
  let component: CharacterListComponent;
  let mockRepo: jasmine.SpyObj<ICharacterRepository>;
  let useCase: GetCharactersUseCase;

  beforeEach(() => {
    // Crear el mock
    mockRepo = jasmine.createSpyObj('ICharacterRepository', 
      ['getCharacters', 'searchCharacterByName']
    );
    
    // Configurar comportamiento esperado
    mockRepo.getCharacters.and.returnValue(of({
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [{ id: 1, name: 'Rick', status: 'Alive', ... }]
    }));
    
    // Inyectar el mock
    TestBed.configureTestingModule({
      providers: [
        GetCharactersUseCase,
        { provide: CHARACTER_REPOSITORY_TOKEN, useValue: mockRepo }
      ]
    });
  });

  it('should load characters', () => {
    component.loadCharacters();
    
    expect(mockRepo.getCharacters).toHaveBeenCalledWith(1);
    expect(component.characters().length).toBe(1);
  });
});

✓ Sin necesidad de hacer HTTP real
✓ Tests rápidos y predecibles
✓ Aislamiento de la lógica
```

## 6. Relaciones entre Capas

```
PRESENTATION LAYER
├─ Inyecta: GetCharactersUseCase, SearchCharacterUseCase, ...
├─ Conoce: Application Layer (casos de uso)
├─ Desconoce: Infrastructure, detalles de HTTP
└─ Responsabilidad: Mostrar UI y capturar eventos

APPLICATION LAYER
├─ Inyecta: @Inject(CHARACTER_REPOSITORY_TOKEN)
├─ Conoce: Domain (interfaces y tipos)
├─ Desconoce: HTTP, implementaciones específicas
└─ Responsabilidad: Orquestar lógica de negocio

DOMAIN LAYER
├─ Define: Entidades e interfaces (puertos)
├─ NO CONOCE: Angular, HTTP, ningún framework
├─ Desconoce: Cómo se implementan las cosas
└─ Responsabilidad: Reglas de negocio puras

INFRASTRUCTURE LAYER
├─ Implementa: Las interfaces del Domain
├─ Conoce: HttpClient, APIs externas, bases de datos
├─ Desconoce: Lógica de negocio, componentes UI
└─ Responsabilidad: Detalles técnicos (cómo conectarse a APIs)
```

## 7. Ciclo de Vida de una Solicitud en Detalle

```
PASO 1: Usuario hace clic en "Buscar Rick"
╔════════════════════════════════════════════╗
║  character-list.component.html             ║
║  <button (click)="searchCharacter()">      ║
║  <input [(ngModel)]="searchQuery" />       ║
╚════════════════════════════════════════════╝
              ↓
PASO 2: Componente ejecuta método
╔════════════════════════════════════════════╗
║  character-list.component.ts               ║
║  searchCharacter() {                       ║
║    const name = this.searchQuery();        ║
║    this.useCase.execute(name)              ║
║  }                                         ║
╚════════════════════════════════════════════╝
              ↓
PASO 3: Ejecuta caso de uso
╔════════════════════════════════════════════╗
║  search-character.use-case.ts              ║
║  execute(name: string) {                   ║
║    return this.repo.searchCharacterByName  ║
║  }                                         ║
╚════════════════════════════════════════════╝
              ↓
PASO 4: Puerto define el contrato
╔════════════════════════════════════════════╗
║  character.repository.ts                   ║
║  interface ICharacterRepository {          ║
║    searchCharacterByName(name): Observable ║
║  }                                         ║
╚════════════════════════════════════════════╝
              ↓
PASO 5: Adaptador lo implementa
╔════════════════════════════════════════════╗
║  character-http.adapter.ts                 ║
║  searchCharacterByName(name) {             ║
║    return this.http.get(url + '?name=' +   ║
║      name)                                 ║
║  }                                         ║
╚════════════════════════════════════════════╝
              ↓
PASO 6: HTTP Request (observable)
╔════════════════════════════════════════════╗
║  HttpClient                                ║
║  GET https://rickandmortyapi.com/...?     ║
║  name=Rick                                 ║
║                                            ║
║  Estados: pending → response → complete   ║
╚════════════════════════════════════════════╝
              ↓
PASO 7: Respuesta vuelve (Observable)
╔════════════════════════════════════════════╗
║  CharacterResponse {                       ║
║    info: { count: 3, ... },                ║
║    results: [Character, ...]               ║
║  }                                         ║
╚════════════════════════════════════════════╝
              ↓
PASO 8: Subscribe en componente
╔════════════════════════════════════════════╗
║  this.useCase.execute(name).subscribe({   ║
║    next: (response) => {                   ║
║      this.characters.set(response.results)║
║      this.isLoading.set(false)            ║
║    },                                      ║
║    error: (err) => {                       ║
║      this.error.set(err.message)          ║
║    }                                       ║
║  })                                        ║
╚════════════════════════════════════════════╝
              ↓
PASO 9: Actualizar estado (Signals)
╔════════════════════════════════════════════╗
║  characters = signal([Rick, ...])          ║
║  isLoading = signal(false)                 ║
╚════════════════════════════════════════════╝
              ↓
PASO 10: Template se renderiza
╔════════════════════════════════════════════╗
║  @for (char of characters()) {             ║
║    <div class="card">{{ char.name }}</div> ║
║  }                                         ║
╚════════════════════════════════════════════╝
              ↓
RESULTADO: Usuario ve "Rick" en la pantalla 👀
```

---

¡La arquitectura hexagonal es un viaje redondo que garantiza separación, testabilidad y mantenibilidad!
