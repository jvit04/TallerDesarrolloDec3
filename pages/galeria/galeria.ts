import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Foto } from '../../core/models/foto';
import { AuthService } from '../../core/services/auth-service';
import { FotosService } from '../../core/services/fotos-service';

@Component({
  selector: 'app-galeria',
  imports: [FormsModule],
  templateUrl: './galeria.html',
})
export class Galeria implements OnInit {
  private fotosService = inject(FotosService);
  protected auth = inject(AuthService);

  protected fotos = signal<Foto[]>([]);
  protected total = signal(0);
  protected page = signal(1);
  protected readonly limit = 12;
  protected totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.limit)),
  );
  protected cargando = signal(true);
  protected busqueda = signal('');

  ngOnInit() {
    this.cargar();
  }

  buscar() {
    this.page.set(1);
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService
      .listar({ q: this.busqueda(), page: this.page(), limit: this.limit })
      .subscribe((pagina) => {
        this.fotos.set(pagina.data);
        this.total.set(pagina.total);
        this.cargando.set(false);
      });
  }

  cambiarPagina(nuevaPagina: number) {
    if (nuevaPagina < 1 || nuevaPagina > this.totalPaginas()) return;
    this.page.set(nuevaPagina);
    this.cargar();
  }

  editarCalificacion(foto: Foto, valor: string) {
    const calificacion = Number(valor);
    if (Number.isNaN(calificacion) || calificacion < 0 || calificacion > 5) return;

    this.fotosService.actualizar(foto.id, { calificacion }).subscribe({
      next: (actualizada) =>
        this.fotos.update((lista) =>
          lista.map((f) => (f.id === foto.id ? actualizada : f)),
        ),
      error: (e) =>
        alert(
          e.status === 403
            ? 'Solo el autor o un admin puede editar esta foto'
            : 'Error al actualizar calificación',
        ),
    });
  }

  eliminar(foto: Foto) {
    this.fotosService.eliminar(foto.id).subscribe({
      next: () =>
        this.fotos.update((lista) => lista.filter((f) => f.id !== foto.id)),
      error: (e) =>
        alert(e.status === 403 ? 'Solo un admin puede eliminar' : 'Error'),
    });
  }
}