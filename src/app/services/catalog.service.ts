import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LivreDto {
  id: number;
  titre: string;
  auteur: string;
  isbn: string;
  categorie?: { id: number; nom: string } | string;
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
  private readonly baseUrl = 'http://localhost:8080/api/books';

  constructor(private http: HttpClient) {}

  getLivres(page = 0, size = 10, sort?: string): Observable<PageResponse<LivreDto>> {
    let params = new HttpParams()
        .set('page', String(page))
        .set('size', String(size));

    if (sort?.trim()) {
      // Exemple Spring: sort=titre,asc
      params = params.set('sort', sort.trim());
    }

    // on va chercher tous les livres actifs
    return this.http.get<PageResponse<LivreDto>>(`${this.baseUrl}/active`, { params });
  }

  searchLivres(motCle: string, page = 0, size = 10, sort?: string): Observable<PageResponse<LivreDto>> {
    let params = new HttpParams()
        .set('page', String(page))
        .set('size', String(size));

    const q = motCle?.trim();
    if (q) params = params.set('motCle', q);

    if (sort?.trim()) params = params.set('sort', sort.trim());

    return this.http.get<PageResponse<LivreDto>>(`${this.baseUrl}/search`, { params });
  }

  getByCategorie(categorieId: number, page = 0, size = 10, sort?: string): Observable<PageResponse<LivreDto>> {
    let params = new HttpParams()
        .set('page', String(page))
        .set('size', String(size));

    if (sort?.trim()) params = params.set('sort', sort.trim());

    return this.http.get<PageResponse<LivreDto>>(`${this.baseUrl}/categories/${categorieId}`, { params });
  }
}
