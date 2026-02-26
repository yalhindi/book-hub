import { Component } from '@angular/core';
import {FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators} from "@angular/forms";
import {Livre} from "../../../../core/models/livre.model";
import {LivreService} from "../../../../core/services/livre.service";
import {CategorieService} from "../../../../core/services/categorie.service";
import {Categorie} from "../../../../core/models/categorie.model";

@Component({
  selector: 'app-book-manager',
    imports: [
        FormsModule,
        ReactiveFormsModule
    ],
  templateUrl: './book-manager.component.html',
  styleUrl: './book-manager.component.scss'
})
export class BookManagerComponent {


    // --- VARIABLES LIVRES ---
    livres: Livre[] = [];
    categories: Categorie[] = []; // Pour l'affichage
    selectedLivre: Livre | null = null;
    isLoadingLivres: boolean = false;
    isEditModeLivre: boolean = false;
    isCreatingLivre: boolean = false;
    livreForm!: FormGroup;
    errorLivre: string | null = null;


    constructor(
        private livreService: LivreService,
        private categorieService: CategorieService,
        private fb: FormBuilder
    ) {}

    ngOnInit(): void {
        this.initForms();
        this.chargerCategories(); // Nécessaire pour le dropdown du formulaire Livre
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
    }


    // --- CHARGEMENT DES DONNÉES ---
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

    chargerCategories(): void {
        // On charge juste la liste pour le <select>
        this.categorieService.getAll().subscribe({
            next: (data) => this.categories = data,
            error: () => console.error("Erreur chargement catégories")
        });
    }

    getCategorieNom(id: number | undefined): string {
        if (!id) return 'Non spécifiée';
        const cat = this.categories.find(c => c.id === id);
        return cat ? cat.nom : `Inconnue`;
    }



    // ==========================================
    // LOGIQUE LIVRES (CRUD)
    // ==========================================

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

}
