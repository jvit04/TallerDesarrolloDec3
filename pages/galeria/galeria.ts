import { Component, inject, OnInit, signal } from '@angular/core';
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
  protected cargando = signal(true);
  protected busqueda = signal('');

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.fotosService
      .listar({ q: this.busqueda(), limit: 12 })
      .subscribe((pagina) => {
        this.fotos.set(pagina.data);
        this.total.set(pagina.total);
        this.cargando.set(false);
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