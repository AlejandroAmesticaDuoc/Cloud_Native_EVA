import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;padding:1.5rem;">
      <section style="max-width:460px;width:100%;background:#1e293b;border:1px solid #334155;border-radius:1rem;padding:2.5rem 2rem;text-align:center;box-shadow:0 20px 25px -5px rgba(0,0,0,.35);">
        <span style="display:inline-block;font-size:3.5rem;font-weight:800;line-height:1;color:#38bdf8;margin-bottom:.75rem;">404</span>
        <h1 style="margin:0 0 .5rem;font-size:1.5rem;font-weight:700;">Página no encontrada</h1>
        <p style="margin:0 0 1.75rem;color:#94a3b8;line-height:1.5;">
          La dirección que intentas visitar no existe o fue movida.
        </p>
        <a routerLink="/dashboard" style="display:inline-block;padding:.7rem 1.4rem;background:#2563eb;color:#fff;border-radius:.5rem;text-decoration:none;font-weight:600;">
          Volver al panel principal
        </a>
      </section>
    </main>
  `
})
export class NotFound {}
