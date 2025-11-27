# Mejores Prácticas - Arquitectura Hexagonal en Angular

## 1. Estructura de Importaciones

### ❌ MALO - Importaciones cruzadas entre capas
```typescript
// En presentation/component.ts
import { CharacterHttpAdapter } from '../../infrastructure/adapters/character-http.adapter';

export class MyComponent {
  constructor(private adapter: CharacterHttpAdapter) {}
}
```

### ✅ BUENO - Importar a través de puertos y casos de uso
```typescript
// En presentation/component.ts
import { GetCharactersUseCase } from '../../application/use-cases/get-characters.use-case';

export class MyComponent {
  constructor(private useCase: GetCharactersUseCase) {}
}
```

**Razón**: Los componentes no deben conocer los detalles de infraestructura.

---

## 2. Inyección de Dependencias

### ❌ MALO - Crear instancias directamente
```typescript
export class GetCharactersUseCase {
  private repo = new CharacterHttpAdapter(new HttpClient());
}
```

### ✅ BUENO - Inyectar las dependencias
```typescript
@Injectable({ providedIn: 'root' })
export class GetCharactersUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}
}
```

**Razón**: Facilita testing y cambio de implementaciones.

---

## 3. Interfaces vs Clases

### ❌ MALO - Retornar clases concretas
```typescript
export class CharacterService {
  getCharacters(): CharacterHttpAdapter {
    return new CharacterHttpAdapter();
  }
}
```

### ✅ BUENO - Retornar interfaces
```typescript
export class GetCharactersUseCase {
  constructor(
    @Inject(CHARACTER_REPOSITORY_TOKEN)
    private characterRepository: ICharacterRepository
  ) {}
  
  execute(): Observable<CharacterResponse> {
    return this.characterRepository.getCharacters();
  }
}
```

**Razón**: El cliente solo necesita saber qué métodos están disponibles, no cómo se implementan.

---

## 4. Separación de Responsabilidades

### ❌ MALO - Componente haciendo HTTP directo
```typescript
export class CharacterListComponent {
  constructor(private http: HttpClient) {}
  
  loadCharacters() {
    this.http.get('/api/character').subscribe(data => {
      this.characters = data;
    });
  }
}
```

### ✅ BUENO - Usar casos de uso
```typescript
export class CharacterListComponent {
  constructor(private getCharactersUseCase: GetCharactersUseCase) {}
  
  loadCharacters() {
    this.getCharactersUseCase.execute().subscribe(response => {
      this.characters.set(response.results);
    });
  }
}
```

**Razón**: El componente se enfoca en la UI, el caso de uso en la lógica.

---

## 5. Naming Conventions

### ❌ MALO - Nombres genéricos o ambiguos
```typescript
// service.ts
export class Service {
  get(): Observable<any> { ... }
}

// character.ts
export interface Character { ... }
export interface CharacterResponse { ... }
```

### ✅ BUENO - Nombres claros y específicos
```typescript
// get-characters.use-case.ts
@Injectable({ providedIn: 'root' })
export class GetCharactersUseCase {
  execute(page?: number): Observable<CharacterResponse> { ... }
}

// character.repository.ts
export interface ICharacterRepository {
  getCharacters(page?: number): Observable<CharacterResponse>;
}
```

**Razón**: El código es más legible y autoexplicativo.

---

## 6. Error Handling

### ❌ MALO - Ignorar errores
```typescript
this.getCharactersUseCase.execute().subscribe(
  response => this.characters.set(response.results)
);
```

### ✅ BUENO - Manejar errores adecuadamente
```typescript
this.getCharactersUseCase.execute().subscribe({
  next: (response) => {
    this.characters.set(response.results);
    this.isLoading.set(false);
  },
  error: (error) => {
    this.error.set(`Error al cargar: ${error.message}`);
    this.isLoading.set(false);
  },
  complete: () => {
    console.log('Carga completada');
  }
});
```

**Razón**: Mejor experiencia de usuario y debugging.

---

## 7. Observable vs Promise

### ❌ MALO - Convertir observable a promise innecesariamente
```typescript
async loadCharacters() {
  const response = await this.http.get('/api/character').toPromise();
}
```

### ✅ BUENO - Mantener observables todo el tiempo
```typescript
this.getCharactersUseCase.execute().subscribe(response => {
  this.characters.set(response.results);
});

// O con async pipe en el template
characters$ = this.getCharactersUseCase.execute();
```

**Razón**: Los observables son más poderosos y flexibles en Angular.

---

## 8. Testabilidad

### ❌ MALO - Difícil de testear
```typescript
@Injectable({ providedIn: 'root' })
export class CharacterService {
  constructor(private http: HttpClient) {}
  
  getCharacters() {
    return this.http.get<Character[]>('/api/character');
  }
}
```

### ✅ BUENO - Fácil de mockear y testear
```typescript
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

// Test
describe('GetCharactersUseCase', () => {
  let useCase: GetCharactersUseCase;
  let mockRepo: jasmine.SpyObj<ICharacterRepository>;

  beforeEach(() => {
    mockRepo = jasmine.createSpyObj('ICharacterRepository', ['getCharacters']);
    TestBed.configureTestingModule({
      providers: [
        { provide: CHARACTER_REPOSITORY_TOKEN, useValue: mockRepo }
      ]
    });
    useCase = TestBed.inject(GetCharactersUseCase);
  });

  it('should call repository.getCharacters', () => {
    mockRepo.getCharacters.and.returnValue(of({ results: [] }));
    useCase.execute();
    expect(mockRepo.getCharacters).toHaveBeenCalled();
  });
});
```

**Razón**: Fácil crear mocks e inyectar dependencias en tests.

---

## 9. State Management

### ❌ MALO - Estado imperativo
```typescript
characters: Character[] = [];

loadCharacters() {
  this.http.get('/api/character').subscribe(data => {
    this.characters = data; // Mutation
  });
}
```

### ✅ BUENO - Estado reactivo con Signals
```typescript
characters = signal<Character[]>([]);
isLoading = signal(false);
error = signal<string | null>(null);

loadCharacters() {
  this.isLoading.set(true);
  this.getCharactersUseCase.execute().subscribe({
    next: (response) => {
      this.characters.set(response.results);
      this.isLoading.set(false);
    },
    error: (err) => {
      this.error.set(err.message);
      this.isLoading.set(false);
    }
  });
}
```

**Razón**: Los Signals ofrecen mejor reactividad y son más eficientes.

---

## 10. Organización de Archivos

### ❌ MALO - Todo en un archivo
```typescript
// character.ts (1000+ líneas)
export interface Character { ... }
export interface CharacterResponse { ... }
export interface ICharacterRepository { ... }
export class GetCharactersUseCase { ... }
export class CharacterHttpAdapter { ... }
```

### ✅ BUENO - Archivos separados por responsabilidad
```typescript
domain/entities/character.ts              (entidades)
domain/ports/character.repository.ts      (interfaces)
application/use-cases/get-characters.use-case.ts (casos de uso)
infrastructure/adapters/character-http.adapter.ts (adaptadores)
presentation/components/character-list.component.ts (componentes)
```

**Razón**: Código más mantenible y fácil de encontrar.

---

## 11. Tipos y Type Safety

### ❌ MALO - Usar `any`
```typescript
loadCharacters() {
  this.useCase.execute().subscribe((data: any) => {
    this.characters = data;
  });
}
```

### ✅ BUENO - Tipado fuerte
```typescript
loadCharacters() {
  this.useCase.execute().subscribe((response: CharacterResponse) => {
    this.characters.set(response.results);
  });
}
```

**Razón**: El compilador detecta errores y el IDE proporciona autocompletado.

---

## 12. Principios SOLID

### Single Responsibility
- `GetCharactersUseCase` solo obtiene personajes
- `CharacterHttpAdapter` solo maneja HTTP
- `CharacterListComponent` solo maneja la UI

### Open/Closed
- Abierto a extensión: agregar nuevos casos de uso
- Cerrado a modificación: no tocar código existente

### Liskov Substitution
- `CharacterHttpAdapter` puede ser reemplazado por `CharacterGraphQLAdapter`
- Ambos implementan `ICharacterRepository`

### Interface Segregation
- Las interfaces son específicas: `ICharacterRepository` solo tiene métodos de Character

### Dependency Inversion
- Depender de abstracciones (`ICharacterRepository`), no de implementaciones (`CharacterHttpAdapter`)

---

## Checklist de Calidad

- [ ] Cada capa tiene una responsabilidad clara
- [ ] No hay importaciones cruzadas (solo hacia adentro)
- [ ] Las interfaces definen contratos
- [ ] Las dependencias se inyectan
- [ ] El componente solo conoce casos de uso
- [ ] El caso de uso solo conoce puertos
- [ ] El adaptador implementa el puerto
- [ ] Los tests usan mocks
- [ ] No hay `any` en el código
- [ ] El estado es reactivo (Signals)
- [ ] Los errores se manejan correctamente
- [ ] Los nombres son claros y específicos

---

## Recursos Útiles

- [Angular Style Guide](https://angular.io/guide/styleguide)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)

