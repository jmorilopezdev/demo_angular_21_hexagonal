import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Character, CharacterResponse } from '../../domain/entities/character';
import { GetCharactersUseCase } from '../../application/use-cases/get-characters.use-case';
import { GetCharacterByIdUseCase } from '../../application/use-cases/get-character-by-id.use-case';
import { SearchCharacterUseCase } from '../../application/use-cases/search-character.use-case';

@Component({
  selector: 'app-character-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatPaginatorModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatToolbarModule,
    MatChipsModule,
    MatTooltipModule,
  ],
  templateUrl: './character-list.component.html',
  styleUrl: './character-list.component.scss',
})
export class CharacterListComponent implements OnInit {
  characters = signal<Character[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  currentPage = signal(1);
  totalPages = signal(0);
  searchQuery = signal('');

  charactersDisplay = computed(() => {
    const query = this.searchQuery().toLowerCase();
    if (!query) {
      return this.characters();
    }
    return this.characters().filter((char) => char.name.toLowerCase().includes(query));
  });

  constructor(
    private getCharactersUseCase: GetCharactersUseCase,
    private getCharacterByIdUseCase: GetCharacterByIdUseCase,
    private searchCharacterUseCase: SearchCharacterUseCase
  ) {}

  ngOnInit(): void {
    this.loadCharacters();
  }

  loadCharacters(page: number = 1): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.getCharactersUseCase.execute(page).subscribe({
      next: (response: CharacterResponse) => {
        this.characters.set(response.results);
        this.totalPages.set(response.info.pages);
        this.currentPage.set(page);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar los personajes: ' + err.message);
        this.isLoading.set(false);
      },
    });
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.loadCharacters(this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.loadCharacters(this.currentPage() - 1);
    }
  }

  onPageChange(event: PageEvent): void {
    const newPage = event.pageIndex + 1;
    this.loadCharacters(newPage);
  }

  searchCharacter(): void {
    const query = this.searchQuery().trim();
    if (!query) {
      this.loadCharacters();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    this.searchCharacterUseCase.execute(query).subscribe({
      next: (response: CharacterResponse) => {
        this.characters.set(response.results);
        this.totalPages.set(response.info.pages);
        this.currentPage.set(1);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('No se encontraron personajes: ' + err.message);
        this.isLoading.set(false);
      },
    });
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.loadCharacters();
  }

  viewCharacterDetails(id: number): void {
    this.getCharacterByIdUseCase.execute(id).subscribe({
      next: (character: Character) => {
        alert(`Detalles del personaje:\n
          \n Nombre: ${character.name}
          \n Tipo: ${character.type || 'Unknown'}
          \n Estado: ${character.status}
          \n Especie: ${character.species}
          \n Género: ${character.gender}
          \n Origen: ${character.origin.name}`);
      },
      error: (err) => {
        this.error.set('Error al cargar los detalles del personaje: ' + err.message);
      },
    });
  }
}
