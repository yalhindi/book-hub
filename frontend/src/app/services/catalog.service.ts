import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CategorieDto {
  id: number;
  nom: string;
  code: string;
}

export interface LivreDto {
  id: number;
  titre: string;
  auteur: string;
  isbn: string;
  categorie?: { id: number; nom: string; code?: string } | string;
  imageUrl?: string;
  disponible?: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly booksUrl = 'http://localhost:8080/api/books';
  private readonly categoriesUrl = 'http://localhost:8080/api/categories';

  constructor(private http: HttpClient) {}

  // --- Books ---
  getBooks(page = 0, size = 10): Observable<PageResponse<LivreDto>> {
    const params = new HttpParams().set('page', String(page)).set('size', String(size));
    // on va chercher tous les livres actifs
    return this.http.get<PageResponse<LivreDto>>(`${this.booksUrl}/active`, { params });
  }

  searchBooks(motCle: string, page = 0, size = 10): Observable<PageResponse<LivreDto>> {
    let params = new HttpParams().set('page', String(page)).set('size', String(size));
    const q = motCle?.trim();
    if (q) params = params.set('motCle', q);
    return this.http.get<PageResponse<LivreDto>>(`${this.booksUrl}/search`, { params });
  }

  getBooksByCategory(categoryId: number, page = 0, size = 10): Observable<PageResponse<LivreDto>> {
    let params = new HttpParams().set('page', String(page)).set('size', String(size));
    return this.http.get<PageResponse<LivreDto>>(`${this.booksUrl}/categories/${categoryId}`, { params });
  }

  // --- Categories ---
  getCategories(): Observable<CategorieDto[]> {
    return this.http.get<CategorieDto[]>(this.categoriesUrl);
  }
}
