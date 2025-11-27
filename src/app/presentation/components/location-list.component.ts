import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Location, LocationResponse } from '../../domain/entities/location';
import { GetLocationsUseCase } from '../../application/use-cases/get-locations.use-case';
import { GetLocationByIdUseCase } from '../../application/use-cases/get-location-by-id.use-case';
import { SearchLocationUseCase } from '../../application/use-cases/search-location.use-case';

@Component({
  selector: 'app-location-list',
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
    MatListModule,
    MatTooltipModule,
  ],
  templateUrl: './location-list.component.html',
  styleUrl: './location-list.component.scss',
  providers: [DatePipe],
})
export class LocationListComponent implements OnInit {
  locations = signal<Location[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  currentPage = signal(1);
  totalPages = signal(0);
  searchQuery = signal('');

  locationsDisplay = computed(() => {
    const query = this.searchQuery().toLowerCase();
    if (!query) {
      return this.locations();
    }
    return this.locations().filter((loc) => loc.name.toLowerCase().includes(query));
  });

  constructor(
    private getLocationsUseCase: GetLocationsUseCase,
    private getLocationByIdUseCase: GetLocationByIdUseCase,
    private searchLocationUseCase: SearchLocationUseCase,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.loadLocations();
  }

  loadLocations(page: number = 1): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.getLocationsUseCase.execute(page).subscribe({
      next: (response: LocationResponse) => {
        this.locations.set(response.results);
        this.totalPages.set(response.info.pages);
        this.currentPage.set(page);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar las locaciones: ' + err.message);
        this.isLoading.set(false);
      },
    });
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.loadLocations(this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.loadLocations(this.currentPage() - 1);
    }
  }

  onPageChange(event: PageEvent): void {
    const newPage = event.pageIndex + 1;
    this.loadLocations(newPage);
  }

  searchLocation(): void {
    const query = this.searchQuery().trim();
    if (!query) {
      this.loadLocations();
      return;
    }

    this.isLoading.set(true);
    this.error.set(null);

    this.searchLocationUseCase.execute(query).subscribe({
      next: (response: LocationResponse) => {
        this.locations.set(response.results);
        this.totalPages.set(response.info.pages);
        this.currentPage.set(1);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('No se encontraron locaciones: ' + err.message);
        this.isLoading.set(false);
      },
    });
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.loadLocations();
  }

  viewLocationDetails(id: number): void {
    this.getLocationByIdUseCase.execute(id).subscribe({
      next: (location: Location) => {
        alert(`Detalles del locación:\n
          \n Nombre: ${location.name}
          \n Tipo:  ${location.type}
          \n Dimensión: ${location.dimension || 'Unknown'}
          \n Número de residentes: ${location.residents.length}
          \n Creada:  ${this.datePipe.transform(location.created, 'mediumDate')}`);
      },
      error: (err) => {
        this.error.set('Error al cargar los detalles del personaje: ' + err.message);
      },
    });
  }
}
