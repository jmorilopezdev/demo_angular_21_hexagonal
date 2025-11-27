# Demo Angular 21 - Arquitectura Hexagonal con Rick and Morty API

## 🎯 Descripción del Proyecto

Este es un proyecto de demostración que implementa una **Arquitectura Hexagonal** (Puertos y Adaptadores) en Angular 21 para consumir la API de Rick and Morty.

## 📋 Características Implementadas

✅ **Arquitectura Hexagonal Completa**
- Domain Layer (Entidades y Puertos)
- Application Layer (Casos de Uso)
- Infrastructure Layer (Adaptadores)
- Presentation Layer (Componentes)

✅ **Funcionalidades**
- Listar personajes con paginación
- Buscar personajes por nombre
- Navegación entre páginas
- Visualización de detalles del personaje
- Estados de carga y manejo de errores

✅ **Características Técnicas**
- Angular 21 (Standalone Components)
- Inyección de Dependencias avanzada
- Angular Signals para reactividad
- SCSS con diseño responsivo
- Separación clara de capas

## 🚀 Instalación y Uso

### Requisitos Previos
- Node.js v18+ 
- npm v11.5.1+
- Angular CLI 21+

### Pasos de Instalación

```bash
# 1. Clonar o descargar el proyecto
cd d:\DESA_CURSOS\ANGULAR\demo-angular-21

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm start
# o
ng serve

# 4. Abrir en el navegador
# http://localhost:4200
```

### Compilar para Producción

```bash
ng build --configuration production
```

### Ejecutar Pruebas

```bash
npm test
# o
ng test
```

## 📁 Estructura del Proyecto

```
src/app/
├── domain/                          # 🎯 NÚCLEO DEL NEGOCIO
│   ├── entities/
│   │   ├── character.ts             # Modelos de datos
│   │   └── index.ts
│   ├── ports/
│   │   ├── character.repository.ts  # Interfaz/Contrato
│   │   └── index.ts
│   └── index.ts
│
├── application/                     # 📊 LÓGICA DE NEGOCIO
│   ├── use-cases/
│   │   ├── get-characters.use-case.ts
│   │   ├── get-character-by-id.use-case.ts
│   │   ├── search-character.use-case.ts
│   │   └── index.ts
│   └── index.ts
│
├── infrastructure/                  # 🔌 ADAPTADORES EXTERNOS
│   ├── adapters/
│   │   ├── character-http.adapter.ts # Implementación HTTP
│   │   └── index.ts
│   └── config/
│       └── providers.ts             # Inyección de dependencias
│
├── presentation/                    # 🎨 INTERFAZ DE USUARIO
│   └── components/
│       ├── character-list.component.ts
│       ├── character-list.component.html
│       └── character-list.component.scss
│
├── app.config.ts                   # Configuración global
├── app.routes.ts                   # Rutas
└── app.ts                          # Componente raíz
```

## 🏗️ Arquitectura Hexagonal Explicada

### Domain Layer (Dominio)
Contiene la **lógica de negocio pura**, independiente de cualquier framework.

```typescript
// Interfaz que define el contrato
export interface ICharacterRepository {
  getCharacters(page?: number): Observable<CharacterResponse>;
  searchCharacterByName(name: string): Observable<CharacterResponse>;
}
```

### Application Layer (Aplicación)
Contiene los **casos de uso** que orquestan la lógica de negocio.

```typescript
@Injectable({ providedIn: 'root' })
export class GetCharactersUseCase {
  constructor(@Inject(CHARACTER_REPOSITORY_TOKEN) private repo: ICharacterRepository) {}
  execute(page?: number) { return this.repo.getCharacters(page); }
}
```

### Infrastructure Layer (Infraestructura)
Contiene las **implementaciones** concretas (HTTP, base de datos, etc.).

```typescript
@Injectable({ providedIn: 'root' })
export class CharacterHttpAdapter implements ICharacterRepository {
  constructor(private httpClient: HttpClient) {}
  
  getCharacters(page: number = 1): Observable<CharacterResponse> {
    return this.httpClient.get<CharacterResponse>(`${this.apiUrl}?page=${page}`);
  }
}
```

### Presentation Layer (Presentación)
Contiene los **componentes** que interactúan con el usuario.

```typescript
@Component(...)
export class CharacterListComponent implements OnInit {
  constructor(private getCharactersUseCase: GetCharactersUseCase) {}
  
  loadCharacters() {
    this.getCharactersUseCase.execute().subscribe(response => {
      this.characters.set(response.results);
    });
  }
}
```

## 📊 Flujo de Datos

```
┌──────────────────────────────────────────────────────────────┐
│               PRESENTATION - Componentes                      │
│         character-list.component.ts                          │
└───────────────────────┬────────────────────────────────────┬─┘
                        │                                    │
                        ▼                                    ▼
        ┌──────────────────────────┐            ┌──────────────────────┐
        │  APPLICATION - Use Cases │            │ Estado Reactivo      │
        │  - GetCharactersUseCase  │            │ (Angular Signals)    │
        └───────────────┬──────────┘            └──────────────────────┘
                        │
                        ▼
        ┌──────────────────────────────────────┐
        │    DOMAIN - Interfaces/Puertos       │
        │    ICharacterRepository              │
        └───────────────┬──────────────────────┘
                        │
                        ▼
        ┌──────────────────────────────────────┐
        │  INFRASTRUCTURE - Adaptadores        │
        │  CharacterHttpAdapter                │
        │  (Implementa ICharacterRepository)   │
        └───────────────┬──────────────────────┘
                        │
                        ▼
        ┌──────────────────────────────────────┐
        │      HTTP / API Externa              │
        │  rickandmortyapi.com/api/character   │
        └──────────────────────────────────────┘
```

## 🔄 Flujo de una Solicitud

1. **Usuario** hace clic en "Buscar Personajes"
2. **Componente** ejecuta `searchCharacterUseCase.execute("Rick")`
3. **Caso de Uso** llama `characterRepository.searchCharacterByName("Rick")`
4. **Adaptador HTTP** realiza una llamada HTTP a la API
5. **Respuesta** vuelve a través de cada capa
6. **Componente** actualiza el estado con los datos recibidos
7. **Template** se actualiza automáticamente

## 🎨 UI/UX

- **Responsive Design**: Funciona perfectamente en móviles, tablets y desktops
- **Búsqueda en Tiempo Real**: Filtra personajes mientras escribes
- **Paginación**: Navega entre las páginas de personajes
- **Estados de Carga**: Indicador visual mientras se cargan los datos
- **Manejo de Errores**: Mensajes amigables en caso de fallos

## 🧪 Testing

La arquitectura hexagonal facilita el testing:

```typescript
describe('GetCharactersUseCase', () => {
  it('should call the repository', () => {
    const mockRepo = jasmine.createSpyObj('ICharacterRepository', ['getCharacters']);
    const useCase = new GetCharactersUseCase(mockRepo);
    
    useCase.execute();
    
    expect(mockRepo.getCharacters).toHaveBeenCalled();
  });
});
```

## 🔐 Ventajas de esta Arquitectura

| Ventaja | Descripción |
|---------|-------------|
| **Separación de Responsabilidades** | Cada capa tiene un propósito claro y bien definido |
| **Testabilidad** | Fácil crear mocks y tests unitarios |
| **Mantenibilidad** | Cambios aislados sin afectar otras capas |
| **Escalabilidad** | Fácil agregar nuevas funcionalidades |
| **Flexibilidad** | Cambiar adaptadores (HTTP → GraphQL) sin tocar lógica |
| **Reutilización** | Casos de uso usables en múltiples componentes |
| **Independencia** | Dominio agnóstico de Angular |

## 📚 Documentación Adicional

- `HEXAGONAL_ARCHITECTURE.md` - Explicación detallada de la arquitectura
- `HEXAGONAL_USAGE.md` - Ejemplos de uso y flujos
- `HEXAGONAL_EXAMPLE.ts` - Código de ejemplo comentado

## 🔗 API Reference

### Rick and Morty API
- **Base URL**: https://rickandmortyapi.com/api
- **Endpoints**:
  - `GET /character` - Listar personajes (con paginación)
  - `GET /character/:id` - Obtener personaje específico
  - `GET /character?name=nombre` - Buscar por nombre
  - `GET /character?page=n` - Obtener página específica

## 🛠️ Tecnologías Usadas

- **Angular 21** - Framework principal
- **TypeScript 5.9** - Lenguaje tipado
- **RxJS 7.8** - Programación reactiva
- **Angular Signals** - Reactividad fina
- **SCSS** - Estilos avanzados
- **HttpClient** - Comunicación HTTP

## 📝 Notas Importantes

- La aplicación no requiere autenticación (API pública)
- Las solicitudes HTTP pueden tener límites de rate limiting
- El diseño es responsive y mobile-friendly
- Se utilizan Angular Signals para reactividad eficiente

## 🚀 Próximas Mejoras

- [ ] Implementar tests unitarios e integración
- [ ] Agregar caché con RxJS
- [ ] Filtros avanzados (especie, género, estado)
- [ ] Detalles de episodios
- [ ] Paginación infinita
- [ ] Lazy loading de imágenes
- [ ] Dark mode
- [ ] Persistencia local (localStorage)

## 📄 Licencia

Este proyecto es de demostración educativa.

## 👨‍💻 Autor

Proyecto desarrollado como ejemplo de arquitectura hexagonal en Angular.

---

**¿Preguntas o mejoras?** Consulta la documentación o revisa el código fuente.
