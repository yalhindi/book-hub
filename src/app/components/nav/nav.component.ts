import { Component } from '@angular/core';
import {RouterLink} from "@angular/router";

@Component({
  selector: 'nav-component',
    imports: [
        RouterLink
    ],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss'
})
export class NavComponent {

}
