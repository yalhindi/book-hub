import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { CatalogService, PageResponse, LivreDto, CategorieDto } from '../../../../core/services/catalog.service';

type SortMode = 'RECENT' | 'TITLE_ASC' | 'TITLE_DESC' | 'AUTHOR_ASC' | 'AUTHOR_DESC';

export interface LivreVM {
  id: number;
  title: string;
  author: string;
  isbn: string;
  categoryId?: number | null;
  categoryName?: string | null;
  description?: string;
  coverUrl?: string;
  available: boolean;
  createdAt?: string;
}

@Component({
  selector: 'app-catalog',
  standalone: true,
  templateUrl: './catalog.component.html',
  styleUrls: ['./catalog.component.scss'],
  imports: [CommonModule, FormsModule, HeaderComponent],
})
export class CatalogComponent implements OnInit {
  // UI
  query = '';
  categoryId: number | 'ALL' = 'ALL';
  sort: SortMode = 'RECENT';

  loading = false;
  error: string | null = null;

  // Pagination
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;

  // Data
  books: LivreVM[] = [];
  filteredBooks: LivreVM[] = [];
  categories: CategorieDto[] = [];

  // ⭐ Avis / Note (UI uniquement)
  reviewOpen = false;
  reviewBook: LivreVM | null = null;
  reviewRating = 0;
  reviewComment = '';
  readonly stars = [1, 2, 3, 4, 5];

  constructor(private catalogService: CatalogService) {}

  ngOnInit(): void {
    // ✅ on charge categories + première page livres
    this.loadCategories();
    this.loadPage(0);
  }

  // --- UI helpers ---
  getCoverFallback(title?: string): string {
    const t = (title ?? '').trim();
    return t ? t.charAt(0).toUpperCase() : '📘';
  }

  trackById(_: number, item: LivreVM): number {
    return item.id;
  }

  trackByCategory(_: number, c: CategorieDto): number {
    return c.id;
  }

  // --- API ---
  loadCategories(): void {
    this.catalogService.getCategories().subscribe({
      next: (cats) => {
        this.categories = (cats ?? []).slice().sort((a, b) => a.nom.localeCompare(b.nom));
      },
      error: (err) => {
        console.error('Categories load error:', err);
      },
    });
  }

  loadPage(page: number): void {
    this.page = Math.max(0, page);
    this.loading = true;
    this.error = null;

    const q = this.query.trim();

    const request$ =
        this.categoryId !== 'ALL'
            ? this.catalogService.getBooksByCategory(this.categoryId, this.page, this.size)
            : q
                ? this.catalogService.searchBooks(q, this.page, this.size)
                : this.catalogService.getBooks(this.page, this.size);

    request$.subscribe({
      next: (res) => {
        const pageRes = this.normalizePageResponse<LivreDto>(res);

        this.books = (pageRes.content ?? []).map((b) => this.toLivreVM(b));
        this.totalElements = pageRes.totalElements ?? this.books.length;
        this.totalPages = pageRes.totalPages ?? 1;
        this.page = pageRes.number ?? this.page;
        this.size = pageRes.size ?? this.size;

        this.applyFiltersOnlyClientSide();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error =
            err?.error?.message ||
            err?.message ||
            'Impossible de charger le catalogue (backend / auth / CORS).';
        console.error('Catalog load error:', err);
      },
    });
  }

  // --- actions ---
  onSearchInput(): void {
    this.loadPage(0);
  }

  onCategoryChange(): void {
    this.loadPage(0);
  }

  onSortChange(): void {
    this.applyFiltersOnlyClientSide();
  }

  reset(): void {
    this.query = '';
    this.categoryId = 'ALL';
    this.sort = 'RECENT';
    this.loadPage(0);
  }

  prevPage(): void {
    if (this.page > 0) this.loadPage(this.page - 1);
  }

  nextPage(): void {
    if (this.page + 1 < this.totalPages) this.loadPage(this.page + 1);
  }

  onReserve(book: LivreVM): void {
    console.log('Réserver:', book);
  }

  // --- ⭐ Avis / Note ---
  openReview(book: LivreVM): void {
    this.reviewBook = book;
    this.reviewRating = 0;
    this.reviewComment = '';
    this.reviewOpen = true;
  }

  closeReview(): void {
    this.reviewOpen = false;
    this.reviewBook = null;
  }

  setRating(value: number): void {
    this.reviewRating = value;
  }

  submitReview(): void {
    if (!this.reviewBook) return;

    // TODO: brancher endpoint backend (POST /api/reviews) quand tu l'as
    console.log('Avis envoyé:', {
      bookId: this.reviewBook.id,
      rating: this.reviewRating,
      comment: this.reviewComment,
    });

    this.closeReview();
  }

  // --- local filters / sort ---
  applyFiltersOnlyClientSide(): void {
    let data = [...this.books];
    data.sort((a, b) => this.compare(a, b, this.sort));
    this.filteredBooks = data;
  }

  private compare(a: LivreVM, b: LivreVM, mode: SortMode): number {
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

  private toLivreVM(dto: LivreDto): LivreVM {
    const catObj = typeof dto.categorie === 'object' && dto.categorie !== null ? dto.categorie : null;

    return {
      id: dto.id,
      title: dto.titre,
      author: dto.auteur,
      isbn: dto.isbn,
      categoryId: catObj?.id ?? null,
      categoryName: catObj?.nom ?? (typeof dto.categorie === 'string' ? dto.categorie : null),
      coverUrl: dto.imageUrl,
      available: dto.disponible ?? true,
    };
  }
}
