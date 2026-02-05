import { Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormControl} from '@angular/forms';
import { CommonModule } from '@angular/common';
import {RouterLink} from "@angular/router";

@Component({
    selector: 'login',
    standalone: true,
    imports: [ReactiveFormsModule, CommonModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss']
})
export class LoginComponent {
    submitted = false;

    title = 'Connexion';
    loginForm = new FormGroup(
        {
            email: new FormControl('', [Validators.required, Validators.email]),
            password: new FormControl('', [Validators.required, Validators.minLength(10)]),
        }
    )


    onSubmit() {
        this.submitted = true;
        if (this.loginForm.valid) {
            console.log('formulaire valide', this.loginForm.value.email);
        } else {
            console.log('formulaire invalide');
        }
    }
}







