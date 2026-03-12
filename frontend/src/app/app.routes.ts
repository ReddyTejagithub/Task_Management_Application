import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/task', pathMatch: 'full' },
  {
    path: 'task',
    loadChildren: () => import('./task/task-module').then(m => m.TaskModule)
  }
];