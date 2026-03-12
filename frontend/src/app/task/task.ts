import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Task {
  _id?: string;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  status: string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private apiUrl = 'http://localhost:3000/api/tasks';

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get(this.apiUrl);
  }
  getById(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`);
  }
  create(task: Task): Observable<any> {
    return this.http.post(this.apiUrl, task);
  }
  update(id: string, task: Task): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, task);
  }
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}