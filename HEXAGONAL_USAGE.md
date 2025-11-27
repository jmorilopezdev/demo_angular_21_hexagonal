# Ejemplo de Arquitectura Hexagonal en Angular

## Flujo Completo de una Solicitud

### 1. El usuario hace clic en "Buscar"

```html
<input [(ngModel)]="searchQuery" (keyup.enter)="searchCharacter()" />
```

### 2. El componente ejecuta el caso de uso

```typescript
// character-list.component.ts
searchCharacter(): void {
  const query = this.searchQuery().trim();
  this.searchCharacterUseCase.execute(query).subscribe({
    next: (response) => {
      this.characters.set(response.results);
    },
    error: (err) => {
      this.error.set('Error: ' + err.message);
    }
  });
}
```

### 3. El caso de uso llama al repositorio

```typescript
// search-character.use-case.ts
@Injectable({ providedIn: 'root' })
export class SearchCharacterUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}

  execute(name: string): Observable<CharacterResponse> {
    return this.characterRepository.searchCharacterByName(name);
  }
}
```

### 4. El adaptador implementa la interfaz y realiza la llamada HTTP

```typescript
// character-http.adapter.ts
@Injectable({ providedIn: 'root' })
export class CharacterHttpAdapter implements ICharacterRepository {
  private readonly apiUrl = 'https://rickandmortyapi.com/api/character';

  constructor(private httpClient: HttpClient) {}

  searchCharacterByName(name: string): Observable<CharacterResponse> {
    return this.httpClient.get<CharacterResponse>(`${this.apiUrl}?name=${name}`);
  }
}
```

### 5. La respuesta vuelve al componente

```
Usuario → Componente → Caso de Uso → Repositorio → HTTP → API
                                                      ↓
                                              {"info": {...}, "results": [...]}
                                                      ↑
Usuario ← Componente ← Caso de Uso ← Repositorio ← HTTP ← API
```

## Ventaja: Cambiar Adaptadores sin Tocar el Resto

Si en el futuro queremos cambiar de HTTP a GraphQL o a una base de datos local:

```typescript
// infrastructure/config/providers.ts

// OPCIÓN 1: Usar HTTP
export const infrastructureProviders: Provider[] = [
  { provide: CHARACTER_REPOSITORY_TOKEN, useClass: CharacterHttpAdapter }
];

// OPCIÓN 2: Usar GraphQL (solo cambiar esta línea)
export const infrastructureProviders: Provider[] = [
  { provide: CHARACTER_REPOSITORY_TOKEN, useClass: CharacterGraphQLAdapter }
];

// OPCIÓN 3: Usar Base de Datos Local
export const infrastructureProviders: Provider[] = [
  { provide: CHARACTER_REPOSITORY_TOKEN, useClass: CharacterDatabaseAdapter }
];
```

El componente y los casos de uso **NO NECESITAN CAMBIAR**.

## Ventaja: Testing

```typescript
describe('CharacterListComponent', () => {
  let component: CharacterListComponent;
  let mockUseCase: jasmine.SpyObj<SearchCharacterUseCase>;

  beforeEach(async () => {
    mockUseCase = jasmine.createSpyObj('SearchCharacterUseCase', ['execute']);
    
    await TestBed.configureTestingModule({
      imports: [CharacterListComponent],
      providers: [
        { provide: SearchCharacterUseCase, useValue: mockUseCase }
      ]
    }).compileComponents();

    component = TestBed.createComponent(CharacterListComponent).componentInstance;
  });

  it('should load characters when search is executed', () => {
    const mockResponse = {
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [{ id: 1, name: 'Rick', status: 'Alive', ... }]
    };
    
    mockUseCase.execute.and.returnValue(of(mockResponse));
    
    component.searchQuery.set('Rick');
    component.searchCharacter();
    
    expect(component.characters()).toEqual(mockResponse.results);
  });
});
```

## Estructura de Directorios Final

```
src/app/
├── domain/
│   ├── entities/
│   │   ├── character.ts
│   │   └── index.ts
│   ├── ports/
│   │   ├── character.repository.ts
│   │   └── index.ts
│   └── index.ts
├── application/
│   ├── use-cases/
│   │   ├── get-characters.use-case.ts
│   │   ├── get-character-by-id.use-case.ts
│   │   ├── search-character.use-case.ts
│   │   └── index.ts
│   └── index.ts
├── infrastructure/
│   ├── adapters/
│   │   ├── character-http.adapter.ts
│   │   └── index.ts
│   └── config/
│       └── providers.ts
├── presentation/
│   └── components/
│       ├── character-list.component.ts
│       ├── character-list.component.html
│       └── character-list.component.scss
├── app.config.ts
├── app.routes.ts
├── app.ts
└── app.html
```

## Documentación Adicional

Ver `HEXAGONAL_ARCHITECTURE.md` para una explicación detallada de cada capa.
