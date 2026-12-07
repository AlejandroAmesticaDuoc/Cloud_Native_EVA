import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

import { AuditApiService } from '../../core/services/audit-api.service';
import { environment } from '../../../environments/environment';
import { AuditRecord } from '../../core/models/audit.model';

@Component({
  selector: 'app-audit',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './audit.html',
  styleUrl: './audit.css'
})
export class Audit implements OnInit, OnDestroy {
  private readonly auditApi = inject(AuditApiService);
  private readonly http = inject(HttpClient);
  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  records = signal<AuditRecord[]>([]);
  nextAfterId = signal<number | null>(null);
  orderIdFilter = signal<string>('');
  loading = signal(true);
  loadingMore = signal(false);
  error = signal('');

  // Telemetría en tiempo real
  lastTelemetrySync = signal<Date | null>(null);
  mqAdminOnline = signal(false);
  kafkaAdminOnline = signal(false);
  rabbitQueues = signal<any[]>([]);
  rabbitDlqs = signal<any[]>([]);
  kafkaTopics = signal<any[]>([]);
  kafkaConsumerGroups = signal<any[]>([]);

  ngOnInit(): void {
    this.loadEvents(true);
    this.loadRealtimeTelemetry();
    this.refreshTimer = setInterval(() => {
      this.loadRealtimeTelemetry();
    }, 5000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
    }
  }

  loadRealtimeTelemetry(): void {
    forkJoin({
      queues: this.http.get<any>(`${environment.api.baseUrl}/mq-admin/queues`).pipe(catchError(() => of(null))),
      dlqs: this.http.get<any>(`${environment.api.baseUrl}/mq-admin/dead-letter-queues`).pipe(catchError(() => of(null))),
      topics: this.http.get<any>(`${environment.api.baseUrl}/kafka-admin/topics`).pipe(catchError(() => of(null))),
      groups: this.http.get<any>(`${environment.api.baseUrl}/kafka-admin/consumer-groups`).pipe(catchError(() => of(null)))
    }).subscribe(({ queues, dlqs, topics, groups }) => {
      this.mqAdminOnline.set(queues !== null || dlqs !== null);
      this.kafkaAdminOnline.set(topics !== null || groups !== null);

      this.rabbitQueues.set(this.toArray(queues));
      this.rabbitDlqs.set(this.toArray(dlqs));
      this.kafkaTopics.set(this.toArray(topics));
      this.kafkaConsumerGroups.set(this.toArray(groups));
      this.lastTelemetrySync.set(new Date());
    });
  }

  private toArray(payload: any): any[] {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.items)) return payload.items;
    if (Array.isArray(payload.queues)) return payload.queues;
    if (Array.isArray(payload.topics)) return payload.topics;
    if (Array.isArray(payload.groups)) return payload.groups;
    if (Array.isArray(payload.consumerGroups)) return payload.consumerGroups;
    return [];
  }

  refreshAll(): void {
    this.loadEvents(true);
    this.loadRealtimeTelemetry();
  }

  loadEvents(reset = true): void {
    if (reset) {
      this.loading.set(true);
      this.error.set('');
      this.records.set([]);
      this.nextAfterId.set(null);
    } else {
      this.loadingMore.set(true);
    }

    const afterId = reset ? 0 : (this.nextAfterId() ?? 0);
    const rawOrderId = this.orderIdFilter().trim();
    const parsedOrderId = rawOrderId ? Number(rawOrderId) : null;

    const request$ = parsedOrderId && parsedOrderId > 0
      ? this.auditApi.getOrderEvents(parsedOrderId, afterId, 50)
      : this.auditApi.getEvents(afterId, 50);

    request$.subscribe({
      next: (page) => {
        this.records.update((current) => reset ? page.items : [...current, ...page.items]);
        this.nextAfterId.set(page.nextAfterId);
        this.loading.set(false);
        this.loadingMore.set(false);
      },
      error: (err) => {
        console.error('Error cargando auditoría:', err);
        this.error.set(err?.error?.message || 'No fue posible consultar los eventos de auditoría.');
        this.loading.set(false);
        this.loadingMore.set(false);
      }
    });
  }

  clearFilter(): void {
    this.orderIdFilter.set('');
    this.loadEvents(true);
  }
}
