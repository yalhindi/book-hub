import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Livre } from '../models/livre.model';
import { Page } from '../models/page.model';

@Injectable({
    providedIn: 'root'
})
export class LivreService {
    private apiUrl = '/api/books';

    constructor(private http: HttpClient) {}

    /**
     * GET /api/books
     */
    getAll(page: number = 0, size: number = 20): Observable<Page<Livre>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<Page<Livre>>(this.apiUrl, { params });
    }

    /**
     * GET /api/books/{id}
     */
    getById(id: number): Observable<Livre> {
        return this.http.get<Livre>(`${this.apiUrl}/${id}`);
    }

    /**
     * GET /api/books/search?motCle=...
     */
    search(motCle: string, page: number = 0, size: number = 20): Observable<Page<Livre>> {
        const params = new HttpParams()
            .set('motCle', motCle)
            .set('page', page.toString())
            .set('size', size.toString());
        return this.http.get<Page<Livre>>(`${this.apiUrl}/search`, { params });
    }

    /**
     * POST /api/books
     */
    create(livre: Livre): Observable<Livre> {
        return this.http.post<Livre>(this.apiUrl, livre);
    }

    /**
     * PUT /api/books/{id}
     */
    update(id: number, livre: Livre): Observable<Livre> {
        return this.http.put<Livre>(`${this.apiUrl}/${id}`, livre);
    }

    /**
     * DELETE /api/books/{id}
     */
    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }
}