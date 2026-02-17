import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LivreService } from '../../../core/services/livre.service';
import { Livre } from '../../../core/models/livre.model';
import {CategorieService} from "../../../core/services/categorie.service";
import {Categorie} from "../../../core/models/categorie.model";

@Component({
    selector: 'app-librarian-dashboard',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './librarian-dashboard.component.html',
    styleUrl: './librarian-dashboard.component.scss'
})
export class LibrarianDashboardComponent implements OnInit {

    // --- VARIABLES LIVRES ---
    livres: Livre[] = [];
    selectedLivre: Livre | null = null;
    isLoadingLivres: boolean = false;
    isEditModeLivre: boolean = false;
    isCreatingLivre: boolean = false;
    livreForm!: FormGroup;
    errorLivre: string | null = null;

    // --- VARIABLES CATÉGORIES ---
    categories: Categorie[] = [];
    selectedCat: Categorie | null = null;
    isLoadingCat: boolean = false;
    isEditModeCat: boolean = false;
    isCreatingCat: boolean = false;
    catForm!: FormGroup;
    errorCat: string | null = null;

    constructor(
        private livreService: LivreService,
        private categorieService: CategorieService,
        private fb: FormBuilder
    ) {}

    ngOnInit(): void {
        this.initForms();
        this.chargerCategories(); // On charge les catégories en premier (utile pour les livres)
        this.chargerCatalogue();
    }

    // Initialisation du formulaire vide
    initForms(): void {
        // Formulaire Livre
        this.livreForm = this.fb.group({
            titre: ['', Validators.required],
            auteur: ['', Validators.required],
            isbn: ['', Validators.required],
            description: ['', Validators.required],
            urlCouverture: [''],
            exemplairesTotal: [1, [Validators.required, Validators.min(1)]],
            categorieId: [null, Validators.required], // Sera géré par un <select>
            actif: [true]
        });

        // Formulaire Catégorie
        this.catForm = this.fb.group({
            nom: ['', Validators.required],
            code: ['', Validators.required]
        });
    }


    // ==========================================
    // LOGIQUE LIVRES (CRUD)
    // ==========================================

    chargerCatalogue(): void {
        this.isLoadingLivres = true;
        // On demande la première page avec une grande taille (ex: 100) pour remplir le select
        this.livreService.getAll(0, 100).subscribe({
            next: (page) => {
                this.livres = page.content;
                this.isLoadingLivres = false;
            },
            error: (err) => {
                console.error('Erreur lors du chargement des livres', err);
                this.isLoadingLivres = false;
            }
        });
    }

    getCategorieNom(id: number | undefined): string {
        if (!id) return 'Non spécifiée';
        const cat = this.categories.find(c => c.id === id);
        return cat ? cat.nom : `Inconnue`;
    }

    // Déclenchée quand on change la valeur dans le <select>
    onLivreSelect(event: Event): void {
        const selectElement = event.target as HTMLSelectElement;
        const livreId = Number(selectElement.value);

        // On réinitialise
        this.isEditModeLivre = false;
        this.isCreatingLivre = false;
        this.errorLivre = null;

        if (livreId) {
            // On cherche le livre correspondant dans notre tableau chargé
            this.selectedLivre = this.livres.find(l => l.id === livreId) || null;
        } else {
            this.selectedLivre = null;
        }
    }

    // Prépare le formulaire vide pour une création d'un livre
    preparerCreationLivre(): void {
        this.selectedLivre = null; // On désélectionne le livre actuel
        this.isCreatingLivre = true;
        this.isEditModeLivre = true; // On affiche le formulaire
        this.errorLivre = null;

        // On vide le formulaire, mais on met des valeurs par défaut intelligentes
        this.livreForm.reset({
            exemplairesTotal: 1,
            actif: true
        });
    }


    // --- ACTIONS CRUD ---

    activerModeEditionLivre(): void {
        if (this.selectedLivre) {
            this.isEditModeLivre = true;
            this.isCreatingLivre = false;
            this.errorLivre = null;

            // On pré-remplit le formulaire avec les données du livre
            this.livreForm.patchValue(this.selectedLivre);
        }
    }

    annulerEditionLivre(): void {
        this.isEditModeLivre = false;
        this.isCreatingLivre = false;
        this.errorLivre = null;
    }


    // Création ou Modification d'un livre
    sauvegarderLivre(): void {
        if (this.livreForm.invalid) return;

        // Les données du form
        // Le "+" convertit la valeur texte du <select> en nombre !
        const formData = { ...this.livreForm.value, categorieId: +this.livreForm.value.categorieId };

        // CAS 1 : CRÉATION
        if (this.isCreatingLivre) {
            this.livreService.create(formData).subscribe({
                next: (livre) => {
                    this.livres.unshift(livre); // Ajoute le livre en haut de la liste
                    this.selectedLivre = livre; // Le sélectionne automatiquement
                    this.annulerEditionLivre();
                },
                error: (err) => this.errorLivre = err.error?.message || "Erreur création livre."
            });
        }
        // CAS 2 : MODIFICATION
        else if (this.selectedLivre?.id) {
            const updatedData: Livre = {
                // On fusionne l'ID existant avec les nouvelles données du formulaire
                ...this.selectedLivre,
                ...this.livreForm.value
            };

            this.livreService.update(this.selectedLivre.id, updatedData).subscribe({
                next: (livreMisAJour) => {
                    this.selectedLivre = livreMisAJour; // Met à jour l'affichage

                    // Met à jour le livre dans la liste déroulante
                    const index = this.livres.findIndex(l => l.id === livreMisAJour.id);
                    if (index !== -1) this.livres[index] = livreMisAJour;
                    this.annulerEditionLivre();
                },
                error: (err) => {
                    // Intercepte l'erreur du backend (ex: ISBN en doublon, ou stock < empruntés)
                    this.errorLivre = err.error?.message || "Erreur lors de la modification.";
                }
            });
        }
    }


    archiverLivre(): void {
        if (!this.selectedLivre?.id) return;

        const newStatus = !this.selectedLivre.actif;
        const action = newStatus ? "Remettre au catalogue" : "Retirer du catalogue";

        if (confirm(`Voulez-vous vraiment ${action.toLowerCase()} ce livre ?`)) {
            const updatedData: Livre = { ...this.selectedLivre, actif: newStatus };

            this.livreService.update(this.selectedLivre.id, updatedData).subscribe({
                next: (livreMisAJour) => {
                    this.selectedLivre = livreMisAJour;
                    const index = this.livres.findIndex(l => l.id === livreMisAJour.id);
                    if (index !== -1) this.livres[index] = livreMisAJour;
                }
            });
        }
    }

    supprimerLivre(): void {
        if (!this.selectedLivre?.id) return;

        if (confirm("⚠️ ATTENTION : Voulez-vous vraiment supprimer DÉFINITIVEMENT ce livre ?")) {
            this.livreService.delete(this.selectedLivre.id).subscribe({
                next: () => {
                    // Retire le livre de la liste
                    this.livres = this.livres.filter(l => l.id !== this.selectedLivre!.id);
                    this.selectedLivre = null; // On vide l'affichage
                    this.errorLivre = null;
                },
                error: (err) => {
                    // ICI qu'on intercepte l'exception du backend si le livre est emprunté !
                    if (err.status === 409) {
                        this.errorLivre = "Impossible de supprimer ce livre : des exemplaires sont actuellement empruntés.";
                    } else {
                        this.errorLivre = "Une erreur est survenue lors de la suppression.";
                    }
                }
            });
        }
    }

    // ==========================================
    // LOGIQUE CATÉGORIES (CRUD)
    // ==========================================
    chargerCategories(): void {
        this.isLoadingCat = true;
        this.categorieService.getAll().subscribe({
            next: (data) => {
                this.categories = data;
                this.isLoadingCat = false;
            },
            error: () => this.isLoadingCat = false
        });
    }

    onCatSelect(event: Event): void {
        const catId = Number((event.target as HTMLSelectElement).value);
        this.isEditModeCat = false;
        this.isCreatingCat = false;
        this.errorCat = null;
        this.selectedCat = catId ? this.categories.find(c => c.id === catId) || null : null;
    }

    preparerCreationCat(): void {
        this.selectedCat = null;
        this.isCreatingCat = true;
        this.isEditModeCat = true;
        this.errorCat = null;
        this.catForm.reset();
    }

    activerModeEditionCat(): void {
        if (this.selectedCat) {
            this.isEditModeCat = true;
            this.isCreatingCat = false;
            this.errorCat = null;
            this.catForm.patchValue(this.selectedCat);
        }
    }

    annulerEditionCat(): void {
        this.isEditModeCat = false;
        this.isCreatingCat = false;
        this.errorCat = null;
    }

    sauvegarderCat(): void {
        if (this.catForm.invalid) return;

        if (this.isCreatingCat) {
            this.categorieService.create(this.catForm.value).subscribe({
                next: (cat) => {
                    this.categories.push(cat);
                    this.selectedCat = cat;
                    this.annulerEditionCat();
                },
                error: () => this.errorCat = "Erreur création catégorie."
            });
        } else if (this.selectedCat?.id) {
            this.categorieService.update(this.selectedCat.id, this.catForm.value).subscribe({
                next: (cat) => {
                    this.selectedCat = cat;
                    const idx = this.categories.findIndex(c => c.id === cat.id);
                    if (idx !== -1) this.categories[idx] = cat;
                    this.annulerEditionCat();
                },
                error: () => this.errorCat = "Erreur modification catégorie."
            });
        }
    }

    supprimerCat(): void {
        if (this.selectedCat?.id && confirm("Supprimer définitivement cette catégorie ?")) {
            this.categorieService.delete(this.selectedCat.id).subscribe({
                next: () => {
                    this.categories = this.categories.filter(c => c.id !== this.selectedCat!.id);
                    this.selectedCat = null;
                },
                error: (err) => {
                    if (err.status === 400 || err.status === 409) this.errorCat = "Des livres sont liés à cette catégorie !";
                    else this.errorCat = "Erreur de suppression.";
                }
            });
        }
    }
}