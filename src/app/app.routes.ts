import { Routes } from '@angular/router';
import { Home } from './home';
import { Admin } from './admin';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'admin', component: Admin },
  { path: '**', redirectTo: '' },
];
