import { Routes } from '@angular/router';
import { CharacterListComponent } from './presentation/components/character-list.component';
import { LocationListComponent } from './presentation/components/location-list.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'characters',
    pathMatch: 'full'
  },
  {
    path: 'characters',
    component: CharacterListComponent
  },
  {
    path: 'locations',
    component: LocationListComponent
  }
];
