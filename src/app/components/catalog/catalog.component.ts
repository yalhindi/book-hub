import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../services/catalog.service';

type SortMode = 'RECENT' | 'TITLE_ASC' | 'TITLE_DESC' | 'AUTHOR_ASC' | 'AUTHOR_DESC';

export interface Livre {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category: string;
  description?: string;
  coverUrl?: string;
  available: boolean;
  createdAt?: string;
}

interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // page courante (0-based)
  size: number;
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.scss'],
  imports: [CommonModule, FormsModule],
})
export class CatalogComponent implements OnInit {
  // UI
  query = '';
  category: string | 'ALL' = 'ALL';
  sort: SortMode = 'RECENT';

  loading = false;
  error: string | null = null;

  // Pagination
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;

  // Data
  books: Livre[] = [];
  filteredBooks: Livre[] = [];
  categories: string[] = [];

  constructor(private catalogService: CatalogService) {}

  ngOnInit(): void {
    this.loadPage(0);
  }

  // ✅ utilisé dans le HTML (fallback couverture)
  getCoverFallback(title?: string): string {
    const t = (title ?? '').trim();
    return t ? t.charAt(0).toUpperCase() : '📘';
  }

  // ✅ Appel API uniquement via le service
  loadPage(page: number): void {
    this.page = Math.max(0, page);
    this.loading = true;
    this.error = null;

    const motCle = this.query.trim();

    const request$ = motCle
        ? this.catalogService.searchLivres(motCle, this.page, this.size)
        : this.catalogService.getLivres(this.page, this.size);

    request$.subscribe({
      next: (res) => {
        const pageRes = this.normalizePageResponse<Livre>(res);

        this.books = pageRes.content ?? [];
        this.totalElements = pageRes.totalElements ?? this.books.length;
        this.totalPages = pageRes.totalPages ?? 1;
        this.page = pageRes.number ?? this.page;
        this.size = pageRes.size ?? this.size;

        this.categories = Array.from(
            new Set(this.books.map((b) => (b.category || '').trim()).filter(Boolean))
        ).sort((a, b) => a.localeCompare(b));

        this.applyFiltersOnlyClientSide();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error =
            err?.error?.message ||
            err?.message ||
            'Impossible de charger le catalogue (backend/CORS).';
        console.error('Catalog load error:', err);
      },
    });
  }

  // ✅ recherche côté serveur (/search) => on revient page 0
  onSearchInput(): void {
    this.loadPage(0);
  }

  // ✅ filtres locaux (catégorie + tri)
  applyFiltersOnlyClientSide(): void {
    let data = [...this.books];

    if (this.category !== 'ALL') {
      data = data.filter((b) => (b.category || '') === this.category);
    }

    data.sort((a, b) => this.compare(a, b, this.sort));
    this.filteredBooks = data;
  }

  onCategoryChange(): void {
    this.applyFiltersOnlyClientSide();
  }

  onSortChange(): void {
    this.applyFiltersOnlyClientSide();
  }

  reset(): void {
    this.query = '';
    this.category = 'ALL';
    this.sort = 'RECENT';
    this.loadPage(0);
  }

  prevPage(): void {
    if (this.page > 0) this.loadPage(this.page - 1);
  }

  nextPage(): void {
    if (this.page + 1 < this.totalPages) this.loadPage(this.page + 1);
  }

  trackById(_: number, item: Livre): number {
    return item.id;
  }

  // Stub réservation (pas d'API ici, tu brancheras plus tard)
  onReserve(book: Livre): void {
    console.log('Réserver:', book);
  }

  private compare(a: Livre, b: Livre, mode: SortMode): number {
    switch (mode) {
      case 'TITLE_ASC':
        return (a.title || '').localeCompare(b.title || '');
      case 'TITLE_DESC':
        return (b.title || '').localeCompare(a.title || '');
      case 'AUTHOR_ASC':
        return (a.author || '').localeCompare(b.author || '');
      case 'AUTHOR_DESC':
        return (b.author || '').localeCompare(a.author || '');
      case 'RECENT':
      default: {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      }
    }
  }

  private normalizePageResponse<T>(res: any): PageResponse<T> {
    if (Array.isArray(res)) {
      return {
        content: res as T[],
        totalElements: (res as T[]).length,
        totalPages: 1,
        number: this.page,
        size: this.size,
      };
    }

    return {
      content: res?.content ?? [],
      totalElements: res?.totalElements ?? 0,
      totalPages: res?.totalPages ?? 0,
      number: res?.number ?? this.page,
      size: res?.size ?? this.size,
    };
  }
}
