import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TaskListComponent } from './task-list/task-list';
import { TaskFormComponent } from './task-form/task-form';

const routes: Routes = [
  { path: '',        component: TaskListComponent },
  { path: 'form',    component: TaskFormComponent },
  { path: 'form/:id', component: TaskFormComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TaskRoutingModule { }