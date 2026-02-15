export interface Livre {
    id?: number;
    titre: string;
    auteur: string;
    isbn: string;
    description?: string;
    urlCouverture?: string;
    exemplairesTotal: number;
    exemplairesDispo: number;
    actif: boolean;
    categorieId: number;
    categorieNom?: string;
}