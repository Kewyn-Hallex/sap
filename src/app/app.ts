import { Component, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgFor, NgIf, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [NgFor, NgIf, FormsModule, CurrencyPipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly http = inject(HttpClient);

  protected readonly title = signal('Catálogo de Tênis');

  protected readonly sapatos = signal<Sapato[]>([]);
  protected readonly carregando = signal<boolean>(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly termoBusca = signal<string>('');
  protected readonly tamanhoSelecionado = signal<number | null>(null);
  protected readonly precoMaximo = signal<number | null>(null);

  protected readonly filteredSapatos = computed(() => {
    const termo = this.termoBusca().toLowerCase().trim();
    const tamanho = this.tamanhoSelecionado();
    const precoMax = this.precoMaximo();

    return this.sapatos().filter((s) => {
      const matchNome = !termo || s.nome.toLowerCase().includes(termo);
      const matchTamanho = !tamanho || s.tamanho === tamanho;
      const matchPreco = !precoMax || s.preco <= precoMax;
      return matchNome && matchTamanho && matchPreco;
    });
  });

  protected readonly tamanhosDisponiveis = computed(() => {
    const tamanhosUnicos = new Set<number>();

    for (const sapato of this.sapatos()) {
      tamanhosUnicos.add(sapato.tamanho);
    }

    return Array.from(tamanhosUnicos).sort((a, b) => a - b);
  });

  protected readonly destaque = computed(() => this.sapatos()[0] ?? null);

  constructor() {
    this.carregarSapatos();
  }

  private carregarSapatos(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.http.get<Sapato[]>('http://localhost:3000/sapatos').subscribe({
      next: (dados) => {
        this.sapatos.set(dados);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os sapatos. Verifique se a FakeApi está rodando.');
        this.carregando.set(false);
      }
    });
  }

  protected limparFiltros(): void {
    this.termoBusca.set('');
    this.tamanhoSelecionado.set(null);
    this.precoMaximo.set(null);
  }
}

interface Sapato {
  id: number;
  nome: string;
  tamanho: number;
  preco: number;
}
