import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskService } from '../task';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
  selector: 'app-task-form',
  standalone: false,
  templateUrl: './task-form.html',
  styleUrl: './task-form.scss'
})
export class TaskFormComponent implements OnInit {
  taskForm!: FormGroup;
  isViewMode = false;
  isEditMode = false;
  taskId: string | null = null;
  isSubmitting = false;
  statusOptions = ['Pending', 'In Progress', 'Completed', 'Cancelled'];

  
  disabledStartDate = (current: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return current < today;
  };

  
  disabledEndDate = (current: Date): boolean => {
    const startDate = this.taskForm?.get('startDate')?.value;
    if (!startDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return current < today;
    }
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    return current < start;
  };

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private router: Router,
    private route: ActivatedRoute,
    private message: NzMessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.taskId = this.route.snapshot.paramMap.get('id');
    const mode = this.route.snapshot.queryParamMap.get('mode');
    this.isViewMode = mode === 'view';
    this.isEditMode = mode === 'edit';

    this.taskForm = this.fb.group({
      title:       ['', [Validators.required]],
      description: ['', [Validators.required]],
      startDate:   [null, [Validators.required]],
      endDate:     [null, [Validators.required]],
      status:      ['Pending', [Validators.required]]
    });

    if (this.taskId) {
      this.loadTask();
    }
    if (this.isViewMode) {
      this.taskForm.disable();
    }
    this.cdr.detectChanges();
  }

  loadTask() {
    this.taskService.getById(this.taskId!).subscribe({
      next: (res: any) => {
        const t = res.data;
        this.taskForm.patchValue({
          title: t.title,
          description: t.description,
          startDate: new Date(t.startDate),
          endDate: new Date(t.endDate),
          status: t.status
        });
        this.cdr.detectChanges();
      },
      error: () => {
        this.message.error('Failed to load task!');
      }
    });
  }

  submit() {
    if (this.taskForm.invalid) {
      Object.values(this.taskForm.controls).forEach(control => {
        control.markAsDirty();
        control.updateValueAndValidity();
      });
      this.cdr.detectChanges();
      return;
    }

    this.isSubmitting = true;
    this.cdr.detectChanges();
    const data = this.taskForm.value;

    if (this.isEditMode && this.taskId) {
      this.taskService.update(this.taskId, data).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.message.success('Task updated successfully!');
          this.router.navigate(['/task']);
        },
        error: () => {
          this.isSubmitting = false;
          this.cdr.detectChanges();
          this.message.error('Failed to update task!');
        }
      });
    } else {
      this.taskService.create(data).subscribe({
        next: () => {
          this.isSubmitting = false;
          this.message.success('Task created successfully!');
          this.router.navigate(['/task']);
        },
        error: () => {
          this.isSubmitting = false;
          this.cdr.detectChanges();
          this.message.error('Failed to create task!');
        }
      });
    }
  }

  cancel() {
    this.router.navigate(['/task']);
  }
}