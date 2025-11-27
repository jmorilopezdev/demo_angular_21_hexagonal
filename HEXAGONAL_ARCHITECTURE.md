# Arquitectura Hexagonal - Rick and Morty API

## Descripción General

Este proyecto implementa una **Arquitectura Hexagonal** (también conocida como Puertos y Adaptadores) en Angular para consumir la API de Rick and Morty: https://rickandmortyapi.com/api/character

## Estructura del Proyecto

```
src/app/
├── domain/                          # NÚCLEO DEL NEGOCIO
│   ├── entities/
│   │   └── character.ts            # Modelos de datos (Character, Location, CharacterResponse)
│   ├── ports/
│   │   └── character.repository.ts # Interfaz/Contrato (ICharacterRepository)
│   └── index.ts
├── application/                     # LÓGICA DE NEGOCIO
│   ├── use-cases/
│   │   ├── get-characters.use-case.ts           # Obtener listado de personajes
│   │   ├── get-character-by-id.use-case.ts      # Obtener personaje específico
│   │   └── search-character.use-case.ts         # Buscar personaje por nombre
│   └── index.ts
├── infrastructure/                  # ADAPTADORES EXTERNOS
│   ├── adapters/
│   │   ├── character-http.adapter.ts            # Implementación HTTP de ICharacterRepository
│   │   └── index.ts
│   └── config/
│       └── providers.ts             # Configuración de inyección de dependencias
├── presentation/                    # INTERFAZ DE USUARIO
│   └── components/
│       ├── character-list.component.ts          # Componente principal
│       ├── character-list.component.html        # Template
│       └── character-list.component.scss        # Estilos
├── app.config.ts                   # Configuración global
├── app.routes.ts                   # Rutas de la aplicación
└── app.ts                          # Componente raíz
```

## Capas de la Arquitectura Hexagonal

### 1. **Domain Layer (Dominio)**
Contiene la lógica de negocio pura, independiente de cualquier framework o librería externa.

**Archivos:**
- `domain/entities/character.ts` - Define las interfaces de datos
- `domain/ports/character.repository.ts` - Define el contrato que deben cumplir los adaptadores

**Características:**
- No tiene dependencias externas
- Define qué datos se necesitan y qué operaciones se pueden hacer
- Independiente de Angular, HTTP, etc.

### 2. **Application Layer (Aplicación)**
Contiene los casos de uso (use cases) que orquestan la lógica de negocio.

**Archivos:**
- `application/use-cases/get-characters.use-case.ts` - Caso de uso para obtener personajes
- `application/use-cases/get-character-by-id.use-case.ts` - Caso de uso para obtener un personaje por ID
- `application/use-cases/search-character.use-case.ts` - Caso de uso para buscar personajes

**Características:**
- Define cómo se ejecutan las operaciones de negocio
- Usa inyección de dependencias para recibir el repositorio
- Conoce el dominio pero es agnóstico a cómo se implementan los detalles

### 3. **Infrastructure Layer (Infraestructura)**
Contiene las implementaciones de los puertos (adaptadores) que interactúan con sistemas externos.

**Archivos:**
- `infrastructure/adapters/character-http.adapter.ts` - Implementación HTTP del repositorio
- `infrastructure/config/providers.ts` - Configuración de inyección de dependencias

**Características:**
- Implementa las interfaces definidas en el dominio
- Maneja la comunicación con APIs externas (HTTP)
- Puede tener múltiples adaptadores para la misma interfaz

### 4. **Presentation Layer (Presentación)**
Contiene los componentes Angular que interactúan con el usuario.

**Archivos:**
- `presentation/components/character-list.component.ts` - Lógica del componente
- `presentation/components/character-list.component.html` - Template
- `presentation/components/character-list.component.scss` - Estilos

**Características:**
- Inyecta los casos de uso para ejecutar operaciones
- Maneja el estado de la UI con señales de Angular
- No accede directamente al repositorio, usa los casos de uso

## Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION (UI)                            │
│  CharacterListComponent                                         │
│  - getCharactersUseCase.execute()                              │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                   APPLICATION (Use Cases)                       │
│  GetCharactersUseCase                                          │
│  - this.characterRepository.getCharacters()                    │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                   DOMAIN (Interfaces)                           │
│  ICharacterRepository                                          │
│  - getCharacters(): Observable<CharacterResponse>             │
└───────────────────────┬─────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│              INFRASTRUCTURE (Implementation)                    │
│  CharacterHttpAdapter implements ICharacterRepository          │
│  - HTTP Call: https://rickandmortyapi.com/api/character        │
└─────────────────────────────────────────────────────────────────┘
```

## Inyección de Dependencias

La configuración de proveedores se realiza en `infrastructure/config/providers.ts`:

```typescript
export const infrastructureProviders: Provider[] = [
  {
    provide: CHARACTER_REPOSITORY_TOKEN,
    useClass: CharacterHttpAdapter
  }
];
```

Esto permite cambiar la implementación sin tocar el resto del código:
- Para pruebas: usar `MockCharacterAdapter`
- Para producción: usar `CharacterHttpAdapter`
- En el futuro: usar otra API o base de datos

## Ventajas de esta Arquitectura

✅ **Separación de Responsabilidades**: Cada capa tiene un propósito claro
✅ **Testabilidad**: Fácil crear mocks para testing
✅ **Mantenibilidad**: Cambios aislados sin afectar otras capas
✅ **Escalabilidad**: Fácil agregar nuevas funcionalidades
✅ **Independencia de Frameworks**: El dominio es agnóstico a Angular
✅ **Cambio de Adaptadores**: Cambiar de HTTP a GraphQL, etc., sin afectar la lógica
✅ **Reutilización de Código**: Los casos de uso pueden usarse en diferentes UIs

## Ejemplo de Uso

### Agregar un nuevo caso de uso

1. **Crear la interfaz en el dominio** (si es necesario):
   ```typescript
   // domain/ports/character.repository.ts
   getCharactersBySpecies(species: string): Observable<CharacterResponse>;
   ```

2. **Crear el caso de uso**:
   ```typescript
   // application/use-cases/get-characters-by-species.use-case.ts
   @Injectable({ providedIn: 'root' })
   export class GetCharactersBySpeciesUseCase {
     constructor(@Inject(CHARACTER_REPOSITORY_TOKEN) private repo: ICharacterRepository) {}
     execute(species: string) { return this.repo.getCharactersBySpecies(species); }
   }
   ```

3. **Implementar en el adaptador**:
   ```typescript
   // infrastructure/adapters/character-http.adapter.ts
   getCharactersBySpecies(species: string): Observable<CharacterResponse> {
     return this.httpClient.get<CharacterResponse>(`${this.apiUrl}?species=${species}`);
   }
   ```

4. **Usar en el componente**:
   ```typescript
   constructor(private getCharactersBySpeciesUseCase: GetCharactersBySpeciesUseCase) {}
   loadBySpecies(species: string) {
     this.getCharactersBySpeciesUseCase.execute(species).subscribe(...);
   }
   ```

## Funcionalidades Implementadas

- ✅ Listar personajes con paginación
- ✅ Buscar personajes por nombre
- ✅ Navegar entre páginas
- ✅ Mostrar detalles del personaje
- ✅ UI responsiva con SCSS
- ✅ Estados de carga y error
- ✅ Búsqueda en tiempo real

## Próximas Mejoras Posibles

- Agregar caché con RxJS
- Implementar filtros avanzados (especie, género, estado)
- Agregar detalles de episodios
- Implementar paginación infinita
- Agregar pruebas unitarias e integración
- Implementar Angular signals para reactividad mejorada
- Agregar animaciones
- Implementar lazy loading de imágenes

## Referencias

- [Angular Hexagonal Architecture](https://medium.com/angular-material-blog/angular-hexagonal-architecture-bf90b888c01d)
- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)
- [Puertos y Adaptadores Pattern](https://alistair.cockburn.us/hexagonal-architecture/)
- [Rick and Morty API](https://rickandmortyapi.com/)
