/**
 * Adaptador HTTP - LocationHttpAdapter
 * Implementa la interfaz ILocationRepository usando HttpClient
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ILocationRepository } from '../../domain/ports/location.repository';
import { Location, LocationResponse } from '../../domain/entities/location';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class LocationHttpAdapter implements ILocationRepository {
  private readonly apiUrl = environment.apiUrl + 'location';

  constructor(private httpClient: HttpClient) {}

  getLocations(page: number = 1): Observable<LocationResponse> {
    return this.httpClient.get<LocationResponse>(`${this.apiUrl}?page=${page}`);
  }

  getLocationById(id: number): Observable<Location> {
    return this.httpClient.get<Location>(`${this.apiUrl}/${id}`);
  }

  searchLocationByName(name: string): Observable<LocationResponse> {
    return this.httpClient.get<LocationResponse>(`${this.apiUrl}?name=${name}`);
  }
}
