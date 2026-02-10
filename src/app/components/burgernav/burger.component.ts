import {Component, Inject, Renderer2} from '@angular/core';
import {DOCUMENT} from "@angular/common";

@Component({
  selector: 'burger-component',
  imports: [],
  templateUrl: './burger.component.html',
  styleUrl: './burger.component.scss'
})
export class BurgerComponent {
isOpen = false;

    constructor(
        private renderer: Renderer2,
        @Inject(DOCUMENT) private document: Document
    ) {}


    toggleMenu() {
        this.isOpen = !this.isOpen;

        if (this.isOpen) {
            // Ajoute classe 'open' sur body
            this.renderer.addClass(this.document.body, 'menu-open');
        } else {
            // Supprime classe 'menu-open' sur body
            this.renderer.removeClass(this.document.body, 'menu-open');
        }
    }

}
