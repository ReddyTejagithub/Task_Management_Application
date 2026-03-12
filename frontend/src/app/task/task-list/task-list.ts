import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { TaskService } from '../task';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-task-list',
  standalone: false,
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss'
})
export class TaskListComponent implements OnInit {
  tasks: any[] = [];
  filteredTasks: any[] = [];
  isLoading = false;

  searchText = '';
  selectedStatus = '';

  get totalTasks()      { return this.tasks.length; }
  get pendingTasks()    { return this.tasks.filter(t => t.status === 'Pending').length; }
  get inProgressTasks() { return this.tasks.filter(t => t.status === 'In Progress').length; }
  get completedTasks()  { return this.tasks.filter(t => t.status === 'Completed').length; }

  constructor(
    private taskService: TaskService,
    private router: Router,
    private message: NzMessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.isLoading = true;
    this.cdr.detectChanges();
    this.taskService.getAll().subscribe({
      next: (res: any) => {
        this.tasks = res.data;
        this.filteredTasks = res.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.message.error('Failed to load tasks!');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilter() {
    this.filteredTasks = this.tasks.filter(task => {
      const matchSearch = !this.searchText ||
        task.title.toLowerCase().includes(this.searchText.toLowerCase()) ||
        task.description.toLowerCase().includes(this.searchText.toLowerCase());
      const matchStatus = !this.selectedStatus ||
        task.status === this.selectedStatus;
      return matchSearch && matchStatus;
    });
    this.cdr.detectChanges();
  }

  onSearchChange(event: Event) {
    this.searchText = (event.target as HTMLInputElement).value;
    this.applyFilter();
  }

  onStatusChange(event: Event) {
    this.selectedStatus = (event.target as HTMLSelectElement).value;
    this.applyFilter();
  }

  resetFilter() {
    this.searchText = '';
    this.selectedStatus = '';
    this.filteredTasks = [...this.tasks];
    this.cdr.detectChanges();
  }

  view(id: string) {
    this.router.navigate(['/task/form', id], {
      queryParams: { mode: 'view' }
    });
  }

  edit(id: string) {
    this.router.navigate(['/task/form', id], {
      queryParams: { mode: 'edit' }
    });
  }

  delete(id: string) {
    this.tasks = this.tasks.filter(task => task._id !== id);
    this.filteredTasks = this.filteredTasks.filter(task => task._id !== id);
    this.cdr.detectChanges();
    this.taskService.delete(id).subscribe({
      next: () => {
        this.message.success('Task deleted successfully!');
      },
      error: () => {
        this.message.error('Failed to delete task!');
        this.loadTasks();
      }
    });
  }

  newTask() {
    this.router.navigate(['/task/form']);
  }
}
